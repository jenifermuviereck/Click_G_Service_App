import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  PanResponder,
  GestureResponderEvent,
  PanResponderGestureState,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from '../../components/Icon';
import BottomNavBar from '../../components/BottomNavBar';
import showNotification from '../../common/utils/notification';

interface Point {
  x: number;
  y: number;
}

const CustomerSignatureScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const orderId = route.params?.orderId || '#DG2048';

  const [points, setPoints] = useState<Point[]>([]);
  const [hasSigned, setHasSigned] = useState(false);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt: GestureResponderEvent) => {
        const { locationX, locationY } = evt.nativeEvent;
        setPoints(prev => [...prev, { x: locationX, y: locationY }]);
        setHasSigned(true);
      },
      onPanResponderMove: (evt: GestureResponderEvent, _gestureState: PanResponderGestureState) => {
        const { locationX, locationY } = evt.nativeEvent;
        setPoints(prev => [...prev, { x: locationX, y: locationY }]);
        setHasSigned(true);
      },
      onPanResponderRelease: () => {},
    })
  ).current;

  const handleClear = () => {
    setPoints([]);
    setHasSigned(false);
  };

  const handleSaveSignature = () => {
    if (!hasSigned && points.length === 0) {
      showNotification('Please provide a signature before saving', 'warning');
      return;
    }
    showNotification('Customer signature saved successfully', 'success');
    navigation.navigate('DeliveryConfirmation', {
      signatureCaptured: true,
      orderId,
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
      {/* Top Header matching Figma: "< Customer signature" with "#DG2048" and right "⋮" */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-100 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="p-1 -ml-1 mr-2"
            activeOpacity={0.7}>
            <Icon name="chevron-left" size={26} color="#1E293B" />
          </TouchableOpacity>
          <View>
            <Text className="text-base font-bold text-slate-900">Customer signature</Text>
            <Text className="text-[11px] font-medium text-slate-500">{orderId}</Text>
          </View>
        </View>

        <TouchableOpacity
          className="p-2 rounded-full"
          activeOpacity={0.7}
          onPress={() => showNotification('Signature details', 'info')}>
          <Icon name="dots-vertical" size={20} color="#1E293B" />
        </TouchableOpacity>
      </View>

      {/* Main Signature Content Area */}
      <View className="flex-1 bg-slate-50 p-4 justify-between">
        {/* Canvas Card Container */}
        <View className="flex-1 bg-white rounded-3xl p-4 shadow-sm border border-slate-200/80 items-center justify-center">
          {/* Top Notch Tab decoration matching Figma */}
          <View className="absolute top-0 self-center -mt-0.5 w-32 h-4 bg-slate-100/90 rounded-b-2xl border-b border-x border-dashed border-slate-300" />

          {/* Touch Area */}
          <View
            {...panResponder.panHandlers}
            style={styles.canvasContainer}
            className="w-full flex-1 rounded-2xl border-2 border-dashed border-slate-300 items-center justify-center relative overflow-hidden bg-white">
            {/* Background Hint Icon & Label when not signed */}
            {!hasSigned && points.length === 0 && (
              <View className="items-center justify-center pointer-events-none">
                <View className="w-14 h-14 rounded-2xl bg-slate-100 items-center justify-center mb-3">
                  <Icon name="lead-pencil" size={28} color="#94A3B8" />
                </View>
                <Text className="text-sm font-semibold text-slate-400 tracking-wide">
                  Put Your Sign Here
                </Text>
                <Text className="text-[11px] text-slate-400 mt-1">
                  Use finger or stylus to sign inside the box
                </Text>
              </View>
            )}

            {/* Rendered touch stroke points */}
            {points.map((p, idx) => (
              <View
                key={idx}
                style={[
                  styles.strokePoint,
                  {
                    left: p.x - 2.5,
                    top: p.y - 2.5,
                  },
                ]}
              />
            ))}
          </View>

          {/* Action Row below Canvas */}
          <View className="w-full flex-row items-center justify-between mt-3 px-1">
            <TouchableOpacity
              onPress={handleClear}
              activeOpacity={0.7}
              className="flex-row items-center py-2 px-3 rounded-lg border border-slate-200 bg-slate-50">
              <Icon name="eraser" size={16} color="#64748B" />
              <Text className="text-xs font-semibold text-slate-600 ml-1.5">Clear Sign</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => {
                // Quick simulated signature for testing
                setHasSigned(true);
                showNotification('Sample signature applied', 'info');
              }}
              activeOpacity={0.7}
              className="flex-row items-center py-2 px-3 rounded-lg border border-slate-200 bg-slate-50">
              <Icon name="draw" size={16} color="#07522C" />
              <Text className="text-xs font-semibold text-[#07522C] ml-1.5">Auto Sign</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Bottom CTA to Save and Return */}
        <View className="pt-4">
          <TouchableOpacity
            onPress={handleSaveSignature}
            activeOpacity={0.85}
            className="w-full bg-[#07522C] py-4 rounded-2xl items-center justify-center shadow-md">
            <Text className="text-base font-black text-white">Save & Confirm Signature</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Persistent Bottom Bar with Deliveries Tab Active */}
      <BottomNavBar currentTab="Jobs" />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  canvasContainer: {
    minHeight: 280,
  },
  strokePoint: {
    position: 'absolute',
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#07522C',
  },
});

export default CustomerSignatureScreen;

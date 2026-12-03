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
      {/* Top Header matching Figma: "< Customer signature" with "#CG2048" and right "⋮" */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="p-1 -ml-1 mr-2"
            activeOpacity={0.7}>
            <Icon name="chevron-left" size={26} color="#1E293B" />
          </TouchableOpacity>
          <View>
            <Text className="text-base font-bold text-slate-900">Customer signature</Text>
            <Text className="text-[11px] font-medium text-slate-500">
              {String(orderId).replace('#DG', '#CG')}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          className="p-1.5 rounded-full"
          activeOpacity={0.7}
          onPress={() => showNotification('Signature details', 'info')}>
          <Icon name="dots-vertical" size={22} color="#07522C" />
        </TouchableOpacity>
      </View>

      {/* Main Signature Content Area */}
      <View className="flex-1 bg-[#F8FAFC] p-4 justify-between">
        {/* Large Dashed Signature Canvas matching Figma */}
        <View
          {...panResponder.panHandlers}
          style={styles.canvasContainer}
          className="w-full flex-1 rounded-3xl border-2 border-dashed border-slate-300 items-center justify-center relative overflow-hidden bg-slate-50/70">
          {/* Background Hint Icon & Label when not signed */}
          {!hasSigned && points.length === 0 && (
            <View className="items-center justify-center pointer-events-none">
              <Icon name="draw-pen" size={38} color="#CBD5E1" />
              <Text className="text-xs font-medium text-slate-400 mt-2">
                Put Your Sign Here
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

        {/* Compact Action Row + Save CTA */}
        <View className="pt-3 flex-row items-center gap-2.5">
          <TouchableOpacity
            onPress={handleClear}
            activeOpacity={0.7}
            className="px-4 py-3.5 rounded-xl border border-slate-200 bg-white items-center justify-center">
            <Text className="text-xs font-bold text-slate-600">Clear</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleSaveSignature}
            activeOpacity={0.85}
            className="flex-1 bg-[#07522C] py-3.5 rounded-xl items-center justify-center shadow-sm">
            <Text className="text-sm font-bold text-white">Save Signature</Text>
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

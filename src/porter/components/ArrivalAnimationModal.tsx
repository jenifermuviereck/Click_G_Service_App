import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  Modal,
  Animated,
  TouchableOpacity,
  Easing,
  StyleSheet,
} from 'react-native';
import Icon from '../../components/Icon';

interface ArrivalAnimationModalProps {
  visible: boolean;
  onDismiss: () => void;
  destinationAddress?: string;
  customerName?: string;
  orderId?: string;
}

export const ArrivalAnimationModal: React.FC<ArrivalAnimationModalProps> = ({
  visible,
  onDismiss,
  destinationAddress = '21, 2nd Avenue, Anna Nagar, Chennai',
  customerName = 'Customer D (S. Ramesh)',
  orderId = '#DG2048',
}) => {
  const scaleAnim = useRef(new Animated.Value(0.3)).current;
  const pulse1 = useRef(new Animated.Value(1)).current;
  const pulse2 = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      // Entrance
      Animated.parallel([
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          friction: 6,
          tension: 40,
          useNativeDriver: true,
        }),
      ]).start();

      // Pulsing rings
      const pulseLoop = Animated.loop(
        Animated.stagger(400, [
          Animated.sequence([
            Animated.timing(pulse1, {
              toValue: 1.8,
              duration: 1200,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulse1, {
              toValue: 1,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
          Animated.sequence([
            Animated.timing(pulse2, {
              toValue: 1.8,
              duration: 1200,
              easing: Easing.out(Easing.ease),
              useNativeDriver: true,
            }),
            Animated.timing(pulse2, {
              toValue: 1,
              duration: 0,
              useNativeDriver: true,
            }),
          ]),
        ])
      );
      pulseLoop.start();

      // Automatically advance after 1.8 seconds if user doesn't tap
      const timer = setTimeout(() => {
        onDismiss();
      }, 2200);

      return () => {
        pulseLoop.stop();
        clearTimeout(timer);
      };
    } else {
      scaleAnim.setValue(0.3);
      opacityAnim.setValue(0);
      pulse1.setValue(1);
      pulse2.setValue(1);
    }
  }, [visible]);

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.backdrop}>
        <Animated.View
          style={[
            styles.card,
            {
              opacity: opacityAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}>
          {/* Animated Arrival Beacon */}
          <View className="items-center justify-center my-6 relative h-28 w-28">
            <Animated.View
              style={[
                styles.pulseRing,
                {
                  transform: [{ scale: pulse1 }],
                  opacity: pulse1.interpolate({
                    inputRange: [1, 1.8],
                    outputRange: [0.6, 0],
                  }),
                },
              ]}
            />
            <Animated.View
              style={[
                styles.pulseRing,
                {
                  transform: [{ scale: pulse2 }],
                  opacity: pulse2.interpolate({
                    inputRange: [1, 1.8],
                    outputRange: [0.6, 0],
                  }),
                },
              ]}
            />
            <View className="w-20 h-20 rounded-full bg-emerald-600 items-center justify-center shadow-lg border-4 border-white">
              <Icon name="map-marker-check" size={38} color="#FFFFFF" />
            </View>
          </View>

          {/* Heading */}
          <Text className="text-xl font-black text-slate-900 text-center tracking-tight mb-1">
            Arrived at Destination!
          </Text>
          <Text className="text-xs font-semibold text-emerald-800 text-center mb-4">
            {orderId} · Ready for Delivery Handover
          </Text>

          {/* Destination pill */}
          <View className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 mb-6">
            <View className="flex-row items-center mb-1">
              <Icon name="account" size={15} color="#07522C" />
              <Text className="text-xs font-bold text-slate-800 ml-1.5">{customerName}</Text>
            </View>
            <View className="flex-row items-start">
              <Icon name="map-marker-outline" size={15} color="#64748B" />
              <Text className="text-[11px] text-slate-600 ml-1.5 flex-1 leading-4">
                {destinationAddress}
              </Text>
            </View>
          </View>

          {/* CTA */}
          <TouchableOpacity
            onPress={onDismiss}
            activeOpacity={0.85}
            className="w-full bg-[#07522C] py-3.5 rounded-xl items-center justify-center shadow-md">
            <Text className="text-sm font-bold text-white">Proceed to Handover</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  pulseRing: {
    position: 'absolute',
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#10B981',
  },
});

export default ArrivalAnimationModal;

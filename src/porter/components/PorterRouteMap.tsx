import React from 'react';
import { View, Text } from 'react-native';
import Icon from '../../components/Icon';

interface PorterRouteMapProps {
  height?: number;
  activeStopLabel?: string;
}

/**
 * Clean, lightweight stylized route map matching the Figma design.
 * Features coastal bay, park patches, grid roads, and the multi-stop route with pins.
 */
const PorterRouteMap: React.FC<PorterRouteMapProps> = ({
  height = 180,
  activeStopLabel = 'Shop A',
}) => {
  return (
    <View
      style={{ height }}
      className="w-full bg-[#EEF2F6] rounded-2xl overflow-hidden relative border border-slate-200">
      {/* Coastal Water Bay (East Coast) */}
      <View
        className="absolute top-0 bottom-0 right-0 w-20 bg-[#BFDBFE]"
        style={{
          borderTopLeftRadius: 40,
          borderBottomLeftRadius: 60,
        }}
      />

      {/* Park / Green Area 1 (Top Left) */}
      <View
        className="absolute top-4 left-6 w-20 h-14 bg-[#DCFCE7] rounded-2xl opacity-80"
      />

      {/* Park / Green Area 2 (Bottom Middle) */}
      <View
        className="absolute bottom-4 left-24 w-16 h-10 bg-[#DCFCE7] rounded-xl opacity-70"
      />

      {/* Road Grid Network */}
      {/* Horizontal Avenues */}
      <View className="absolute top-8 left-0 right-16 h-[2px] bg-white opacity-90" />
      <View className="absolute top-20 left-0 right-20 h-[3px] bg-white opacity-90" />
      <View className="absolute top-32 left-0 right-14 h-[2px] bg-white opacity-90" />
      <View className="absolute top-44 left-0 right-24 h-[2px] bg-white opacity-90" />

      {/* Vertical Streets */}
      <View className="absolute top-0 bottom-0 left-12 w-[2px] bg-white opacity-90" />
      <View className="absolute top-0 bottom-0 left-28 w-[3px] bg-white opacity-90" />
      <View className="absolute top-0 bottom-0 left-48 w-[2px] bg-white opacity-90" />
      <View className="absolute top-0 bottom-0 right-28 w-[2px] bg-white opacity-90" />

      {/* Route Path (Connecting Pickup Stops to Customer Destination) */}
      {/* Segment 1: Bottom-left upwards */}
      <View
        style={{
          position: 'absolute',
          bottom: 25,
          left: 45,
          width: 6,
          height: 60,
          backgroundColor: '#15803D',
          borderRadius: 3,
        }}
      />

      {/* Segment 2: Angled right */}
      <View
        style={{
          position: 'absolute',
          bottom: 75,
          left: 55,
          width: 60,
          height: 5,
          backgroundColor: '#15803D',
          transform: [{ rotate: '-35deg' }],
          borderRadius: 3,
        }}
      />

      {/* Segment 3: Upwards to Anna Nagar */}
      <View
        style={{
          position: 'absolute',
          top: 35,
          left: 105,
          width: 5,
          height: 55,
          backgroundColor: '#15803D',
          borderRadius: 3,
        }}
      />

      {/* Segment 4: Curved towards Destination */}
      <View
        style={{
          position: 'absolute',
          top: 25,
          left: 110,
          width: 75,
          height: 5,
          backgroundColor: '#15803D',
          transform: [{ rotate: '-20deg' }],
          borderRadius: 3,
        }}
      />

      {/* Route Stop Pin 1: Origin / Shop A */}
      <View
        style={{ position: 'absolute', bottom: 15, left: 36 }}
        className="items-center z-10">
        <View className="w-6 h-6 rounded-full bg-[#07522C] border-2 border-white items-center justify-center shadow-md">
          <Icon name="storefront-outline" size={12} color="#FFFFFF" />
        </View>
        <View className="bg-white/90 px-1.5 py-0.5 rounded shadow-xs mt-0.5">
          <Text className="text-[9px] font-bold text-slate-800">{activeStopLabel}</Text>
        </View>
      </View>

      {/* Route Stop Pin 2: Shop B */}
      <View
        style={{ position: 'absolute', bottom: 82, left: 78 }}
        className="w-4 h-4 rounded-full bg-[#07522C] border-2 border-white shadow-sm z-10 items-center justify-center">
        <View className="w-1.5 h-1.5 rounded-full bg-white" />
      </View>

      {/* Route Stop Pin 3: Shop C */}
      <View
        style={{ position: 'absolute', top: 30, left: 102 }}
        className="w-4 h-4 rounded-full bg-[#07522C] border-2 border-white shadow-sm z-10 items-center justify-center">
        <View className="w-1.5 h-1.5 rounded-full bg-white" />
      </View>

      {/* Final Destination Pin (Customer D) */}
      <View
        style={{ position: 'absolute', top: 10, right: 36 }}
        className="items-center z-10">
        <View className="w-7 h-7 rounded-full bg-[#07522C] border-2 border-white items-center justify-center shadow-lg">
          <Icon name="map-marker" size={16} color="#FFFFFF" />
        </View>
        <View className="bg-white px-2 py-0.5 rounded-full shadow-sm mt-0.5 border border-slate-200">
          <Text className="text-[9px] font-bold text-emerald-900">Customer D</Text>
        </View>
      </View>
    </View>
  );
};

export default PorterRouteMap;

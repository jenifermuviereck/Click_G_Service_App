import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../../components/Icon';
import showNotification from '../../common/utils/notification';
import BottomNavBar from '../../components/BottomNavBar';

/**
 * Screen 1 (of 4-Screen Porter Journey) - Trip Request & Details
 * Shows:
 *  - Estimated earnings & distance card (₹650, 18.6 km)
 *  - Full route breakdown with exact street addresses
 *  - Vehicle type (Tata Ace) & package count (17 packages)
 *  - Direct Decline & Accept Trip CTAs
 */
const TripRequestDetailsScreen: React.FC = () => {
  const navigation = useNavigation<any>();

  const detailedStops = [
    {
      num: '1',
      title: 'Shop A',
      address: '12, Ritchie Street, Mount Road,\nChennai 600002',
      items: 'Electronics · 5 packages',
      isDrop: false,
    },
    {
      num: '2',
      title: 'Shop B',
      address: '48, Royapettah High Road,\nChennai 600014',
      items: 'Furniture · 2 packages',
      isDrop: false,
    },
    {
      num: '3',
      title: 'Warehouse C',
      address: '6, SIDCO Industrial Estate, Guindy,\nChennai 600032',
      items: 'Hardware · 10 boxes',
      isDrop: false,
    },
    {
      num: '4',
      title: 'Customer D',
      address: '24, South Usman Road, T. Nagar,\nChennai 600017',
      items: 'Final drop · All 17 packages',
      isDrop: true,
    },
  ];

  const handleAccept = () => {
    showNotification('Trip PT1025 accepted! Proceeding to pickup.', 'success');
    navigation.navigate('ActiveTripOverview');
  };

  const handleDecline = () => {
    showNotification('Trip request declined', 'info');
    navigation.goBack();
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-slate-100">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="p-1 -ml-1 mr-2"
          activeOpacity={0.7}>
          <Icon name="chevron-left" size={28} color="#1E293B" />
        </TouchableOpacity>
        <Text className="text-base font-semibold text-slate-800">Trip Request Details</Text>
      </View>

      <ScrollView className="flex-1 bg-slate-50 px-4 pt-4" showsVerticalScrollIndicator={false}>
        <Text className="text-2xl font-extrabold text-slate-900 leading-tight">
          A new trip, ready for you
        </Text>
        <Text className="text-xs font-medium text-slate-500 mt-1">
          Booking PT1025 · Tata Ace · 17 packages
        </Text>

        {/* Estimated Earnings Card */}
        <View className="mt-4 bg-[#07522C] rounded-2xl p-4 flex-row items-center justify-between shadow-sm">
          <View>
            <Text className="text-xs font-medium text-emerald-200">Estimated earnings</Text>
            <Text className="text-3xl font-extrabold text-white mt-0.5">₹650</Text>
          </View>
          <View className="items-end">
            <View className="bg-emerald-900/70 px-3 py-1.5 rounded-full border border-emerald-700/50">
              <Text className="text-xs font-semibold text-emerald-100">18.6 km total</Text>
            </View>
            <Text className="text-[11px] text-emerald-200 mt-1.5 font-medium">3 pickups · 1 drop</Text>
          </View>
        </View>

        {/* Route Card with Full Addresses */}
        <View className="mt-4 bg-white rounded-2xl p-4 border border-slate-100 shadow-sm">
          <Text className="text-sm font-bold text-slate-800 mb-3.5">Assigned Stops</Text>
          <View className="relative">
            {detailedStops.map((stop, idx) => (
              <View key={stop.num} className="flex-row items-start mb-5 relative">
                {/* Connecting Line */}
                {idx < detailedStops.length - 1 && (
                  <View className="absolute left-3.5 top-7 w-[2px] h-16 bg-emerald-200" />
                )}

                {/* Badge Number */}
                <View
                  className={`w-7 h-7 rounded-full items-center justify-center mr-3 z-10 ${
                    stop.isDrop ? 'bg-slate-900' : 'bg-emerald-50 border border-emerald-300'
                  }`}>
                  <Text
                    className={`text-xs font-bold ${
                      stop.isDrop ? 'text-white' : 'text-emerald-800'
                    }`}>
                    {stop.num}
                  </Text>
                </View>

                {/* Content */}
                <View className="flex-1">
                  <Text className="text-sm font-bold text-slate-900">{stop.title}</Text>
                  <Text className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                    {stop.address}
                  </Text>
                  <Text
                    className={`text-xs font-semibold mt-1 ${
                      stop.isDrop ? 'text-emerald-700 font-bold' : 'text-emerald-800'
                    }`}>
                    {stop.items}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Notice text */}
        <Text className="text-xs text-slate-400 text-center mt-3 mb-6">
          Pickups are completed in the assigned sequence.
        </Text>
      </ScrollView>

      {/* Sticky Bottom Actions: Decline / Accept */}
      <View className="px-4 py-3 bg-white border-t border-slate-100 shadow-lg">
        <View className="flex-row gap-3">
          <TouchableOpacity
            className="flex-1 border border-red-200 bg-red-50/70 py-3.5 rounded-xl items-center justify-center"
            activeOpacity={0.75}
            onPress={handleDecline}>
            <Text className="text-sm font-bold text-red-600">Decline</Text>
          </TouchableOpacity>

          <TouchableOpacity
            className="flex-2 flex-[2] bg-[#07522C] py-3.5 rounded-xl items-center justify-center shadow-sm"
            activeOpacity={0.85}
            onPress={handleAccept}>
            <Text className="text-base font-bold text-white tracking-wide">Accept trip</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Persistent Bottom Nav Bar */}
      <BottomNavBar currentTab="Jobs" />
    </SafeAreaView>
  );
};

export default TripRequestDetailsScreen;

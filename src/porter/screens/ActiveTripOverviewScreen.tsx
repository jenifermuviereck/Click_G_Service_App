import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Linking } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../../components/Icon';
import showNotification from '../../common/utils/notification';
import BottomNavBar from '../../components/BottomNavBar';

/**
 * Screen 2 (of 4-Screen Porter Journey) - Pickup Journey & Loading
 * Shows:
 *  - Route overview (Shop A completed, Shop B current, Warehouse C pending)
 *  - Current Pickup Location (Shop B, Royapettah) with Call & Navigate in Google Maps
 *  - Cargo verification & loading checklist
 *  - Proceed to Drop-off CTA
 */
const ActiveTripOverviewScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [goodsVerified, setGoodsVerified] = useState(true);
  const [goodsLoaded, setGoodsLoaded] = useState(true);

  const handleCall = () => {
    Linking.openURL('tel:+919841034567').catch(() => {});
  };

  const handleNavigateGoogleMaps = () => {
    Linking.openURL('https://maps.google.com/?q=48,Royapettah+High+Road,Chennai').catch(() => {});
  };

  const handleProceedToCustomer = () => {
    if (!goodsLoaded) {
      showNotification('Please confirm goods are loaded before departing', 'warning');
      return;
    }
    showNotification('Pickups completed! Navigating to customer destination.', 'success');
    navigation.navigate('NavigateToCustomer');
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-slate-100">
        <TouchableOpacity
          onPress={() => navigation.navigate('Home')}
          className="p-1 -ml-1 mr-2"
          activeOpacity={0.7}>
          <Icon name="chevron-left" size={28} color="#1E293B" />
        </TouchableOpacity>
        <Text className="text-base font-semibold text-slate-800">Active Trip · Pickups</Text>
      </View>

      <ScrollView className="flex-1 bg-slate-50 px-4 pt-4" showsVerticalScrollIndicator={false}>
        <Text className="text-2xl font-black text-slate-900 leading-tight">
          One route. Three pickups.
        </Text>

        {/* Progress Bar */}
        <View className="mt-3">
          <Text className="text-xs font-semibold text-emerald-800 mb-1.5">
            2 of 3 pickups loaded
          </Text>
          <View className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
            <View className="w-2/3 h-full bg-[#07522C] rounded-full" />
          </View>
        </View>

        {/* Current Pickup Card */}
        <View className="mt-4 bg-white rounded-2xl p-4 border border-emerald-200 shadow-sm">
          <View className="flex-row items-center justify-between">
            <Text className="text-[10px] font-extrabold tracking-wider text-emerald-800 uppercase">
              CURRENT PICKUP · STOP 2 OF 3
            </Text>
            <View className="bg-emerald-100 px-2 py-0.5 rounded-full">
              <Text className="text-[10px] font-bold text-emerald-800">Active Stop</Text>
            </View>
          </View>

          <Text className="text-lg font-bold text-slate-900 mt-1.5">Shop B</Text>
          <Text className="text-xs text-slate-500 mt-0.5 leading-relaxed">
            48, Royapettah High Road, Chennai 600014
          </Text>

          {/* Contact Person & Actions */}
          <View className="flex-row items-center justify-between mt-3 pt-3 border-t border-slate-100">
            <View>
              <Text className="text-xs font-bold text-slate-800">Priya S.</Text>
              <Text className="text-[11px] text-slate-400">Loading Bay 2</Text>
            </View>

            <View className="flex-row gap-2">
              <TouchableOpacity
                className="flex-row items-center bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl"
                activeOpacity={0.7}
                onPress={handleCall}>
                <Icon name="phone" size={15} color="#07522C" />
                <Text className="text-xs font-bold text-emerald-900 ml-1.5">Call</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-row items-center bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl"
                activeOpacity={0.7}
                onPress={handleNavigateGoogleMaps}>
                <Icon name="navigation-variant" size={15} color="#07522C" />
                <Text className="text-xs font-bold text-emerald-900 ml-1.5">Maps</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Verification Checklist */}
          <View className="mt-3.5 pt-3 border-t border-slate-100">
            <Text className="text-xs font-bold text-slate-800 mb-2">Loading Checklist</Text>
            
            <TouchableOpacity
              className="flex-row items-center py-1.5"
              activeOpacity={0.8}
              onPress={() => setGoodsVerified(!goodsVerified)}>
              <View
                className={`w-5 h-5 rounded-md items-center justify-center mr-2.5 ${
                  goodsVerified ? 'bg-[#07522C]' : 'border border-slate-300 bg-white'
                }`}>
                {goodsVerified && <Icon name="check" size={14} color="#FFFFFF" />}
              </View>
              <Text className="text-xs font-medium text-slate-700">
                Goods verified (Furniture · 2 packages)
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="flex-row items-center py-1.5"
              activeOpacity={0.8}
              onPress={() => setGoodsLoaded(!goodsLoaded)}>
              <View
                className={`w-5 h-5 rounded-md items-center justify-center mr-2.5 ${
                  goodsLoaded ? 'bg-[#07522C]' : 'border border-slate-300 bg-white'
                }`}>
                {goodsLoaded && <Icon name="check" size={14} color="#FFFFFF" />}
              </View>
              <Text className="text-xs font-medium text-slate-700">
                Packages secured in vehicle
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Stops Status List Card */}
        <View className="mt-4 bg-white rounded-2xl p-4 border border-slate-100 shadow-sm mb-6">
          <Text className="text-xs font-bold text-slate-800 mb-2">All Assigned Stops</Text>

          {/* Stop 1 */}
          <View className="flex-row items-center justify-between py-2.5 border-b border-slate-100">
            <View className="flex-row items-center flex-1 pr-2">
              <View className="w-6 h-6 rounded-full bg-emerald-100 items-center justify-center mr-2.5">
                <Icon name="check" size={14} color="#07522C" />
              </View>
              <Text className="text-xs font-bold text-slate-700">Shop A · 5 packages</Text>
            </View>
            <Text className="text-[11px] font-semibold text-emerald-700">Picked up</Text>
          </View>

          {/* Stop 2 */}
          <View className="flex-row items-center justify-between py-2.5 border-b border-slate-100">
            <View className="flex-row items-center flex-1 pr-2">
              <View className="w-6 h-6 rounded-full bg-emerald-700 items-center justify-center mr-2.5">
                <Text className="text-[10px] font-bold text-white">2</Text>
              </View>
              <Text className="text-xs font-bold text-emerald-950">Shop B · 2 packages</Text>
            </View>
            <Text className="text-[11px] font-bold text-emerald-700">Loaded</Text>
          </View>

          {/* Stop 3 */}
          <View className="flex-row items-center justify-between py-2.5 border-b border-slate-100">
            <View className="flex-row items-center flex-1 pr-2">
              <View className="w-6 h-6 rounded-full bg-emerald-100 items-center justify-center mr-2.5">
                <Icon name="check" size={14} color="#07522C" />
              </View>
              <Text className="text-xs font-bold text-slate-700">Warehouse C · 10 boxes</Text>
            </View>
            <Text className="text-[11px] font-semibold text-emerald-700">Picked up</Text>
          </View>

          {/* Stop 4 */}
          <View className="flex-row items-center justify-between py-2.5">
            <View className="flex-row items-center flex-1 pr-2">
              <View className="w-6 h-6 rounded-full bg-slate-800 items-center justify-center mr-2.5">
                <Text className="text-[10px] font-bold text-white">4</Text>
              </View>
              <Text className="text-xs font-bold text-slate-700">Customer D · Final destination</Text>
            </View>
            <Text className="text-[11px] font-semibold text-slate-400">Next stage</Text>
          </View>
        </View>
      </ScrollView>

      {/* Sticky Bottom Action */}
      <View className="px-4 py-3 bg-white border-t border-slate-100 shadow-lg">
        <Text className="text-[11px] font-medium text-slate-400 text-center mb-2">
          All 17 packages secured · Ready for delivery
        </Text>
        <TouchableOpacity
          className="w-full bg-[#07522C] py-3.5 rounded-xl items-center justify-center shadow-sm"
          activeOpacity={0.85}
          onPress={handleProceedToCustomer}>
          <Text className="text-base font-bold text-white tracking-wide">
            Proceed to Customer Delivery
          </Text>
        </TouchableOpacity>
      </View>

      {/* Persistent Bottom Nav Bar */}
      <BottomNavBar currentTab="Jobs" />
    </SafeAreaView>
  );
};

export default ActiveTripOverviewScreen;

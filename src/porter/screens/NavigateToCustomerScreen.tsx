import React, { useState } from 'react';
import { View, Text, TouchableOpacity, Linking, TextInput } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../../components/Icon';
import showNotification from '../../common/utils/notification';
import BottomNavBar from '../../components/BottomNavBar';

/**
 * Screen 3 (of 4-Screen Porter Journey) - Customer Delivery & Handover
 * Shows:
 *  - Floating navigation pill: 4.8 km · 14 min away
 *  - Styled Vector Map to Usman Road, T. Nagar
 *  - Bottom floating final destination card (Dinesh Kumar, Navigate & Call)
 *  - Handover verification (Receiver OTP / Signature check)
 *  - Direct Complete Delivery CTA (leads to TripCompletedScreen)
 */
const NavigateToCustomerScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [receiverOtp, setReceiverOtp] = useState('8335');
  const [signatureChecked, setSignatureChecked] = useState(true);

  const openGoogleMaps = () => {
    Linking.openURL('https://maps.google.com/?q=24,South+Usman+Road,T.+Nagar,Chennai').catch(() => {});
  };

  const handleCall = () => {
    Linking.openURL('tel:+919841067234').catch(() => {});
  };

  const handleCompleteDelivery = () => {
    if (!receiverOtp) {
      showNotification('Please enter delivery confirmation OTP', 'warning');
      return;
    }
    showNotification('Delivery confirmed! Processing trip settlement.', 'success');
    navigation.navigate('TripCompleted');
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
      {/* Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-slate-100 bg-white z-20">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="p-1 -ml-1 mr-2"
          activeOpacity={0.7}>
          <Icon name="chevron-left" size={28} color="#1E293B" />
        </TouchableOpacity>
        <Text className="text-base font-semibold text-slate-800">Navigate to Customer</Text>
      </View>

      <View className="flex-1 bg-slate-100 relative overflow-hidden">
        {/* Styled Vector Map Canvas */}
        <View className="absolute inset-0 bg-[#E8ECE9]">
          {/* Street blocks */}
          <View className="absolute top-8 left-5 w-28 h-32 bg-[#DDE3DE] rounded-lg" />
          <View className="absolute top-8 left-38 w-36 h-32 bg-[#DDE3DE] rounded-lg" />
          <View className="absolute top-8 right-4 w-16 h-32 bg-[#DDE3DE] rounded-lg" />

          <View className="absolute top-48 left-5 w-28 h-36 bg-[#DDE3DE] rounded-lg" />
          <View className="absolute top-48 left-38 w-36 h-36 bg-[#DDE3DE] rounded-lg" />
          <View className="absolute top-48 right-4 w-16 h-36 bg-[#DDE3DE] rounded-lg" />

          {/* Road labels */}
          <Text className="absolute top-44 left-8 text-[10px] font-bold text-slate-400 tracking-wider">
            Usman Road
          </Text>
          <Text className="absolute top-44 left-44 text-[11px] font-black text-slate-500 tracking-widest">
            T. NAGAR
          </Text>

          {/* Route Polyline (Green line to customer) */}
          <View className="absolute top-[320px] left-[50px] w-4 h-4 rounded-full bg-[#07522C] border-2 border-white shadow-md z-10" />
          <View className="absolute top-[230px] left-[64px] w-36 h-1 bg-[#07522C] -rotate-45" />
          <View className="absolute top-[170px] left-[135px] w-32 h-1 bg-[#07522C]" />
          <View className="absolute top-[110px] left-[260px] w-1 h-16 bg-[#07522C]" />

          {/* Destination Pin */}
          <View className="absolute top-[100px] left-[253px] w-5 h-5 rounded-full bg-[#07522C] border-2 border-white items-center justify-center shadow-lg z-10">
            <View className="w-1.5 h-1.5 rounded-full bg-white" />
          </View>
        </View>

        {/* Top Floating Pill */}
        <View className="absolute top-4 left-4 right-4 z-20">
          <View className="bg-white rounded-2xl p-3.5 shadow-md border border-slate-100 flex-row items-center justify-between">
            <View className="flex-row items-center">
              <View className="w-8 h-8 rounded-full bg-emerald-50 items-center justify-center mr-2.5">
                <Icon name="navigation" size={18} color="#07522C" />
              </View>
              <View>
                <Text className="text-sm font-black text-slate-900">4.8 km</Text>
                <Text className="text-[11px] font-medium text-slate-400">14 min away</Text>
              </View>
            </View>
            <View className="bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
              <Text className="text-xs font-bold text-emerald-900">Live Route</Text>
            </View>
          </View>
        </View>

        {/* Bottom Floating Delivery & Handover Card */}
        <View className="absolute bottom-4 left-4 right-4 z-20">
          <View className="bg-white rounded-2xl p-4 shadow-xl border border-slate-100">
            <View className="flex-row items-center justify-between">
              <Text className="text-[10px] font-extrabold tracking-wider text-emerald-800 uppercase">
                FINAL DESTINATION · 17 PACKAGES
              </Text>
              <View className="bg-emerald-50 px-2 py-0.5 rounded-full">
                <Text className="text-[10px] font-bold text-emerald-800">Ready for Handover</Text>
              </View>
            </View>

            <Text className="text-base font-black text-slate-900 mt-1">
              Customer D · Dinesh Kumar
            </Text>
            <Text className="text-xs text-slate-500 mt-0.5 leading-relaxed">
              24, South Usman Road, T. Nagar, Chennai 600017
            </Text>

            {/* Quick Actions */}
            <View className="flex-row gap-2 mt-3 pt-2.5 border-t border-slate-100">
              <TouchableOpacity
                className="flex-1 flex-row items-center justify-center py-2 rounded-xl bg-emerald-50 border border-emerald-200"
                activeOpacity={0.7}
                onPress={openGoogleMaps}>
                <Icon name="navigation-variant" size={15} color="#07522C" />
                <Text className="text-xs font-bold text-emerald-900 ml-1.5">Open Maps</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-1 flex-row items-center justify-center py-2 rounded-xl bg-emerald-50 border border-emerald-200"
                activeOpacity={0.7}
                onPress={handleCall}>
                <Icon name="phone" size={15} color="#07522C" />
                <Text className="text-xs font-bold text-emerald-900 ml-1.5">Call Customer</Text>
              </TouchableOpacity>
            </View>

            {/* Verification OTP Box */}
            <View className="mt-3 pt-3 border-t border-slate-100 flex-row items-center justify-between">
              <View className="flex-1 mr-2">
                <Text className="text-[11px] font-bold text-slate-700">Delivery OTP</Text>
                <Text className="text-[10px] text-slate-400">Ask customer for 4-digit code</Text>
              </View>

              <View className="w-28 h-9 border border-slate-300 rounded-lg px-2 bg-slate-50 justify-center">
                <TextInput
                  value={receiverOtp}
                  onChangeText={setReceiverOtp}
                  placeholder="OTP"
                  keyboardType="numeric"
                  maxLength={4}
                  className="text-sm font-bold text-slate-900 text-center p-0"
                />
              </View>
            </View>
          </View>
        </View>
      </View>

      {/* Sticky Bottom Actions */}
      <View className="px-4 py-3 bg-white border-t border-slate-100 shadow-lg">
        <Text className="text-[11px] font-medium text-slate-400 text-center mb-2">
          PT1025 · Handover 17 packages to Dinesh Kumar
        </Text>
        <TouchableOpacity
          className="w-full bg-[#07522C] py-3.5 rounded-xl items-center justify-center shadow-sm"
          activeOpacity={0.85}
          onPress={handleCompleteDelivery}>
          <Text className="text-base font-bold text-white tracking-wide">
            Complete Delivery & Settle Trip
          </Text>
        </TouchableOpacity>
      </View>

      {/* Persistent Bottom Nav Bar */}
      <BottomNavBar currentTab="Jobs" />
    </SafeAreaView>
  );
};

export default NavigateToCustomerScreen;

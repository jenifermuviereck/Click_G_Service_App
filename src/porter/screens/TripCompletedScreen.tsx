import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../../components/Icon';
import BottomNavBar from '../../components/BottomNavBar';
import { useAuth } from '../../services/auth/AuthContext';
import porterApi, { TripCompletedSummary } from '../../common/api/porterApi';

const TripCompletedScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { user } = useAuth();
  const [summary, setSummary] = useState<TripCompletedSummary>({
    bookingId: 'Booking PT1025',
    totalPickups: 3,
    deliveredPackages: 15,
    finalDestination: 'Customer D',
    tripDistance: '8.5 km',
    completedAt: '3:42 PM · 17 Nov 2026',
    partnerName: user?.name || 'Kumar',
  });

  useEffect(() => {
    const fetchSummary = async () => {
      const res = await porterApi.getTripCompletedSummary();
      if (res.data) {
        setSummary({
          ...res.data,
          partnerName: user?.name || res.data.partnerName,
        });
      }
    };

    fetchSummary();
  }, [user?.name]);

  const handleBackToHome = () => {
    navigation.navigate('MainTabs', { tab: 'Home' });
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
      {/* Top Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-slate-100 bg-white">
        <TouchableOpacity
          onPress={handleBackToHome}
          className="p-1 -ml-1 mr-2"
          activeOpacity={0.7}>
          <Icon name="chevron-left" size={26} color="#1E293B" />
        </TouchableOpacity>
        <Text className="text-base font-bold text-slate-900">Trip completed</Text>
      </View>

      <ScrollView
        className="flex-1 bg-slate-50 px-5"
        contentContainerStyle={{ paddingVertical: 28, alignItems: 'center' }}
        showsVerticalScrollIndicator={false}>
        {/* Success Icon Circle */}
        <View className="w-20 h-20 rounded-full bg-emerald-50 border-4 border-emerald-100 items-center justify-center mb-4">
          <Icon name="check" size={38} color="#07522C" />
        </View>

        {/* Headings */}
        <Text className="text-xl sm:text-2xl font-black text-slate-900 text-center tracking-tight">
          Delivery completed successfully
        </Text>
        <Text className="text-xs sm:text-sm text-slate-500 text-center mt-1.5 mb-6">
          Great work, {summary.partnerName}! Every package delivered.
        </Text>

        {/* Booking Summary Card */}
        <View className="w-full bg-white rounded-2xl p-5 border border-slate-200 shadow-xs mb-6">
          <Text className="text-sm font-extrabold text-slate-900 pb-3 border-b border-slate-100 mb-2">
            {summary.bookingId}
          </Text>

          <View className="flex-row justify-between items-center py-2.5 border-b border-slate-50">
            <Text className="text-xs font-medium text-slate-500">Total pickups</Text>
            <Text className="text-xs font-bold text-slate-900">{summary.totalPickups}</Text>
          </View>

          <View className="flex-row justify-between items-center py-2.5 border-b border-slate-50">
            <Text className="text-xs font-medium text-slate-500">Delivered packages</Text>
            <Text className="text-xs font-bold text-slate-900">{summary.deliveredPackages}</Text>
          </View>

          <View className="flex-row justify-between items-center py-2.5 border-b border-slate-50">
            <Text className="text-xs font-medium text-slate-500">Final destination</Text>
            <Text className="text-xs font-bold text-slate-900">{summary.finalDestination}</Text>
          </View>

          <View className="flex-row justify-between items-center py-2.5 border-b border-slate-50">
            <Text className="text-xs font-medium text-slate-500">Trip distance</Text>
            <Text className="text-xs font-bold text-slate-900">{summary.tripDistance}</Text>
          </View>

          <View className="flex-row justify-between items-center pt-2.5">
            <Text className="text-xs font-medium text-slate-500">Completed at</Text>
            <Text className="text-xs font-bold text-slate-900">{summary.completedAt}</Text>
          </View>
        </View>

        {/* Sticky CTA */}
        <TouchableOpacity
          onPress={handleBackToHome}
          activeOpacity={0.8}
          className="w-full bg-[#07522C] py-4 rounded-2xl items-center justify-center shadow-md">
          <Text className="text-base font-black text-white">Back to home</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Persistent Bottom Bar */}
      <BottomNavBar currentTab="Jobs" />
    </SafeAreaView>
  );
};

export default TripCompletedScreen;

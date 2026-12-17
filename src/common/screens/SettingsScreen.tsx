import React from 'react';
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

const SettingsScreen = () => {
  const navigation = useNavigation<any>();

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      {/* Top Header - Left-aligned Title with Back Button */}
      <View className="flex-row items-center px-4 py-3.5 bg-white border-b border-slate-100">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="p-1.5 -ml-1 mr-3"
          activeOpacity={0.7}>
          <Icon name="arrow-left" size={24} color="#07522C" />
        </TouchableOpacity>
        <Text className="text-lg sm:text-xl font-bold text-slate-900">Settings</Text>
      </View>

      <ScrollView contentContainerClassName="p-4 sm:p-5 pb-12" showsVerticalScrollIndicator={false}>
        {/* Privacy & Account Section */}
        <Text className="text-xs sm:text-sm font-bold text-slate-900 mb-2.5">Privacy &amp; account</Text>
        <View className="bg-white rounded-2xl border border-slate-200 p-4 mb-5 shadow-sm">
          <TouchableOpacity className="flex-row justify-between items-center py-1.5" activeOpacity={0.7}>
            <Text className="text-xs sm:text-sm font-medium text-slate-700">Terms of Service</Text>
            <View className="flex-row items-center">
              <Text className="text-xs text-slate-400 mr-1">View</Text>
              <Icon name="chevron-right" size={18} color="#98A2B3" />
            </View>
          </TouchableOpacity>

          <View className="h-px bg-slate-100 my-2.5" />

          <TouchableOpacity className="flex-row justify-between items-center py-1.5" activeOpacity={0.7}>
            <Text className="text-xs sm:text-sm font-medium text-slate-700">Privacy Policy</Text>
            <View className="flex-row items-center">
              <Text className="text-xs text-slate-400 mr-1">View</Text>
              <Icon name="chevron-right" size={18} color="#98A2B3" />
            </View>
          </TouchableOpacity>
        </View>

        {/* About Section */}
        <Text className="text-xs sm:text-sm font-bold text-slate-900 mb-2.5">About</Text>
        <View className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          <View className="flex-row justify-between py-1.5 border-b border-slate-100">
            <Text className="text-xs text-slate-500">App</Text>
            <Text className="text-xs sm:text-sm font-semibold text-slate-900">ClickG Service Partner</Text>
          </View>

          <View className="flex-row justify-between pt-2">
            <Text className="text-xs text-slate-500">Version</Text>
            <Text className="text-xs sm:text-sm font-semibold text-slate-900">1.0.0</Text>
          </View>
        </View>

        {/* Dev Tools — only visible in development */}
        {__DEV__ && (
          <View style={{ marginTop: 20 }}>
            <Text className="text-xs sm:text-sm font-bold text-slate-900 mb-2.5">🛠️ Developer Tools</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('NotificationTest')}
              style={{
                backgroundColor: '#FF6B00',
                borderRadius: 14,
                paddingVertical: 14,
                paddingHorizontal: 16,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
              }}
              activeOpacity={0.8}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>
                🔬  Open Notification Test Lab
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Persistent Bottom Nav Bar */}
      <BottomNavBar currentTab="Profile" />
    </SafeAreaView>
  );
};

export default SettingsScreen;

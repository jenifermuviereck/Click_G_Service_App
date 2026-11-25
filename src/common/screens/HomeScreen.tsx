import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Switch,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import Icon from '../../components/Icon';
import BottomNavBar from '../../components/BottomNavBar';
import NotificationHistoryModal from '../../components/NotificationHistoryModal';
import notificationHistoryService from '../../services/notifications/notificationHistoryService';
import { useAuth } from '../../context/AuthContext';
import { useJobs } from '../../context/JobContext';
import { useModule } from '../../context/ModuleContext';

const homeBanner = require('../../assets/home_banner.png');
const serviceIcon = require('../../assets/service.png');
const porterIcon = require('../../assets/porter.png');

interface HomeScreenProps {
  hideBottomNav?: boolean;
  onSwitchTab?: (tab: 'Home' | 'Jobs' | 'Earnings' | 'Profile') => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ hideBottomNav = false, onSwitchTab }) => {
  const navigation = useNavigation<any>();
  const { user, isOnline, toggleOnlineStatus, refreshProfile } = useAuth();
  const { dashboardCounts, refreshJobs } = useJobs();
  const { activeModule, setActiveModule, isPorter } = useModule();

  const [selectedPeriod, setSelectedPeriod] = useState('Today');
  const [periodDropdownOpen, setPeriodDropdownOpen] = useState(false);
  const [notificationModalVisible, setNotificationModalVisible] = useState(false);
  const [unreadNotifCount, setUnreadNotifCount] = useState(1);

  const periodOptions = ['Today', 'Yesterday', 'Weekly', 'Custom'];

  const updateUnreadCount = async () => {
    try {
      const count = await notificationHistoryService.getUnreadCount();
      setUnreadNotifCount(count > 0 ? count : 1);
    } catch {
      setUnreadNotifCount(1);
    }
  };

  useEffect(() => {
    updateUnreadCount();
    refreshJobs();
    refreshProfile?.();
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshProfile?.();
      refreshJobs();
      updateUnreadCount();
    }, [refreshProfile, refreshJobs])
  );

  // Dynamic greeting based on time of day
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const partnerName =
    user?.name && user.name.trim().toLowerCase() !== 'partner'
      ? user.name
      : user?.name || 'Partner';

  // Metrics based on active module (Porter vs Service) with icons matching dashboard design
  const metrics = isPorter
    ? [
        { label: 'Accepted Request', count: 5, icon: 'truck-fast-outline', route: 'TripRequestDetails' },
        { label: 'Accepted Orders', count: 10, icon: 'clipboard-check-outline', route: 'TripRequestDetails' },
        { label: 'In Progress', count: 2, icon: 'clock-outline', route: 'DeliveryRoute' },
        { label: 'Pending Orders', count: 2, icon: 'clock-time-four-outline', route: 'TripRequestDetails' },
        { label: 'Completed', count: 1, icon: 'check-circle-outline', route: 'TripCompleted' },
        { label: 'Reviewed Orders', count: 0, icon: 'sync', route: 'TripRequestDetails' },
      ]
    : [
        { label: 'Accept/Reject', count: dashboardCounts.acceptReject, icon: 'thumbs-up-down', route: 'AcceptRequest' },
        { label: 'Assigned Orders', count: dashboardCounts.assigned, icon: 'clipboard-text-outline', route: 'AcceptRequest' },
        { label: 'In Progress', count: dashboardCounts.inProgress, icon: 'circle-half-full', route: 'ActiveJob' },
        { label: 'Pending Orders', count: dashboardCounts.pending, icon: 'restore', route: 'AcceptRequest' },
        { label: 'Completed', count: dashboardCounts.completed, icon: 'check-circle-outline', route: 'Earnings', tab: 'Earnings' },
        { label: 'Re Assigned Orders', count: dashboardCounts.reAssigned, icon: 'sync', route: 'AcceptRequest' },
      ];

  return (
    <SafeAreaView
      className="flex-1 bg-white"
      edges={hideBottomNav ? ['left', 'right'] : ['top', 'left', 'right']}>
      {/* Top Header: Clean Greeting with discreet Notification Bell */}
      <View className="flex-row items-center justify-between px-5 pt-3 pb-2 bg-white">
        <Text className="text-2xl font-bold text-slate-900 tracking-tight">
          {getGreeting()}, {partnerName}
        </Text>

        <TouchableOpacity
          className="relative p-2 rounded-full bg-slate-50 border border-slate-100"
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Notifications')}>
          <Icon name="bell-outline" size={22} color="#1E293B" />
          {unreadNotifCount > 0 && (
            <View className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-red-500 border-2 border-white" />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        className="flex-1 bg-slate-50"
        contentContainerStyle={{ padding: 16, paddingBottom: 28 }}
        showsVerticalScrollIndicator={false}>
        
        {/* Module Switcher (Service vs Porter) with 3D Illustration + Label */}
        <View className="flex-row gap-3 mb-3.5">
          {/* Service Module Card */}
          <TouchableOpacity
            className={`flex-1 flex-col items-center justify-center py-3 px-3 rounded-2xl border ${
              activeModule === 'service'
                ? 'bg-[#07522C] border-[#07522C] shadow-sm'
                : 'bg-[#DDF0E6] border-[#D1EAD9]'
            }`}
            activeOpacity={0.85}
            onPress={() => setActiveModule('service')}>
            <View className="items-center justify-center h-10 w-12 mb-1">
              <Image
                source={serviceIcon}
                style={{ width: 42, height: 38 }}
                resizeMode="contain"
              />
            </View>
            <Text
              className={`text-sm font-bold ${
                activeModule === 'service' ? 'text-white' : 'text-[#07522C]'
              }`}>
              Service
            </Text>
          </TouchableOpacity>

          {/* Porter Module Card */}
          <TouchableOpacity
            className={`flex-1 flex-col items-center justify-center py-3 px-3 rounded-2xl border ${
              activeModule === 'porter'
                ? 'bg-[#07522C] border-[#07522C] shadow-sm'
                : 'bg-[#DDF0E6] border-[#D1EAD9]'
            }`}
            activeOpacity={0.85}
            onPress={() => setActiveModule('porter')}>
            <View className="items-center justify-center h-10 w-12 mb-1">
              <Image
                source={porterIcon}
                style={{ width: 44, height: 38 }}
                resizeMode="contain"
              />
            </View>
            <Text
              className={`text-sm font-bold ${
                activeModule === 'porter' ? 'text-white' : 'text-[#07522C]'
              }`}>
              Porter
            </Text>
          </TouchableOpacity>
        </View>

        {/* Promotional Banner */}
        <View className="w-full rounded-2xl overflow-hidden mb-3.5 shadow-sm bg-brand-green">
          <Image
            source={homeBanner}
            className="w-full h-32 sm:h-36"
            resizeMode="cover"
          />
        </View>

        {/* Controls Row: Offline/Online Availability Card + Date Dropdown side-by-side */}
        <View className="flex-row items-center justify-between mb-4 z-50">
          {/* Left: Offline/Online Availability Card */}
          <View className="flex-1 flex-row items-center justify-between bg-white border border-slate-200/90 rounded-2xl px-3.5 py-2 mr-2.5 shadow-sm">
            <View className="flex-row items-center">
              <Icon
                name="record-circle-outline"
                size={20}
                color={isOnline ? '#07522C' : '#D92D20'}
              />
              <Text
                className={`ml-2 text-sm font-bold ${
                  isOnline ? 'text-brand-green' : 'text-red-500'
                }`}>
                {isOnline ? 'Online' : 'Offline'}
              </Text>
            </View>

            <Switch
              value={isOnline}
              onValueChange={toggleOnlineStatus}
              trackColor={{ false: '#FECDCA', true: '#C8E6D3' }}
              thumbColor={isOnline ? '#07522C' : '#D92D20'}
              style={{ transform: [{ scaleX: 0.85 }, { scaleY: 0.85 }] }}
            />
          </View>

          {/* Right: Date Selector Dropdown */}
          <View className="relative w-32 z-50">
            <TouchableOpacity
              className={`flex-row items-center justify-between bg-white border border-slate-200/90 px-3.5 py-2.5 shadow-sm ${
                periodDropdownOpen ? 'rounded-t-2xl border-b-0' : 'rounded-2xl'
              }`}
              onPress={() => setPeriodDropdownOpen(!periodDropdownOpen)}
              activeOpacity={0.8}>
              <Text className="text-sm font-bold text-slate-800">{selectedPeriod}</Text>
              <Icon
                name={periodDropdownOpen ? 'chevron-up' : 'chevron-down'}
                size={18}
                color="#334155"
              />
            </TouchableOpacity>

            {periodDropdownOpen && (
              <View
                className="absolute top-[42px] left-0 right-0 bg-white border border-slate-200 border-t-0 rounded-b-2xl shadow-lg z-50 overflow-hidden"
                style={{ elevation: 10 }}>
                {periodOptions.map((opt, i) => (
                  <TouchableOpacity
                    key={opt}
                    className={`px-3.5 py-2.5 ${
                      i !== periodOptions.length - 1 ? 'border-b border-slate-100' : ''
                    }`}
                    onPress={() => {
                      setSelectedPeriod(opt);
                      setPeriodDropdownOpen(false);
                    }}>
                    <Text
                      className={`text-xs ${
                        selectedPeriod === opt
                          ? 'font-bold text-brand-green'
                          : 'font-medium text-slate-600'
                      }`}>
                      {opt}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </View>
        </View>

        {/* 6 Grid Metrics with Icons */}
        <View className="flex-row flex-wrap justify-between gap-y-3.5">
          {metrics.map(item => (
            <TouchableOpacity
              key={item.label}
              className="w-[48%] bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-sm"
              activeOpacity={0.7}
              onPress={() => {
                if (item.tab && onSwitchTab) {
                  onSwitchTab(item.tab as any);
                } else {
                  navigation.navigate(item.route);
                }
              }}>
              {/* Icon + Label Row */}
              <View className="flex-row items-center mb-2.5">
                <Icon name={item.icon} size={18} color="#334155" />
                <Text
                  className="text-xs font-semibold text-slate-700 ml-2 flex-1"
                  numberOfLines={1}>
                  {item.label}
                </Text>
              </View>
              {/* Count */}
              <Text className="text-2xl font-black text-brand-green tracking-tight">
                {item.count}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Notification Center Modal */}
      <NotificationHistoryModal
        visible={notificationModalVisible}
        onClose={() => {
          setNotificationModalVisible(false);
          updateUnreadCount();
        }}
        onNavigateToJob={() => navigation.navigate(isPorter ? 'DeliveryRequest' : 'AcceptRequest')}
      />

      {/* Bottom Navigation Bar */}
      {!hideBottomNav && <BottomNavBar currentTab="Home" />}
    </SafeAreaView>
  );
};

export default HomeScreen;

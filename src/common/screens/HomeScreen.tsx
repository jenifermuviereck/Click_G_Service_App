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
import bannersApi, { PersonAppBannerItem } from '../api/bannersApi';
import { BASE_URL } from '../api/apiClient';
import { JobMetricsFilter } from '../api/jobsApi';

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
  const [activeBannerIndex, setActiveBannerIndex] = useState(0);
  const [banners, setBanners] = useState<PersonAppBannerItem[]>([]);

  const periodOptions = ['Today', 'Yesterday', 'Weekly', 'Custom'];

  const getMetricsFilter = useCallback((periodLabel: string): JobMetricsFilter => {
    const formatYmd = (date: Date) => date.toISOString().slice(0, 10);
    const today = new Date();
    const todayYmd = formatYmd(today);

    if (periodLabel === 'Today') {
      return { period: 'today', startDate: todayYmd, endDate: todayYmd };
    }
    if (periodLabel === 'Yesterday') {
      const d = new Date(today);
      d.setDate(d.getDate() - 1);
      const ymd = formatYmd(d);
      return { startDate: ymd, endDate: ymd };
    }
    if (periodLabel === 'Weekly') {
      const d = new Date(today);
      d.setDate(d.getDate() - 7);
      return { period: 'week', startDate: formatYmd(d), endDate: todayYmd };
    }
    // Custom / Monthly: last 30 days
    const d = new Date(today);
    d.setDate(d.getDate() - 30);
    return { period: 'month', startDate: formatYmd(d), endDate: todayYmd };
  }, []);

  const loadBanners = useCallback(async () => {
    try {
      const res = await bannersApi.getBanners(1, 10);
      if (res.success && res.data?.items && res.data.items.length > 0) {
        const sorted = [...res.data.items].sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));
        setBanners(sorted);
        setActiveBannerIndex(0);
      }
    } catch {
      // Fallback to local default banner
    }
  }, []);

  const bannerCount = banners.length > 0 ? banners.length : 2;

  const handlePrevBanner = () => {
    setActiveBannerIndex(prev => (prev === 0 ? bannerCount - 1 : prev - 1));
  };

  const handleNextBanner = () => {
    setActiveBannerIndex(prev => (prev >= bannerCount - 1 ? 0 : prev + 1));
  };

  const resolveBannerSource = () => {
    if (banners.length === 0) return homeBanner;
    const item = banners[activeBannerIndex % banners.length];
    if (!item?.imageUrl) return homeBanner;
    const uri = item.imageUrl.startsWith('http')
      ? item.imageUrl
      : `${BASE_URL}/${item.imageUrl.replace(/^\//, '')}`;
    return { uri };
  };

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
    loadBanners();
    refreshJobs(getMetricsFilter(selectedPeriod));
    refreshProfile?.();
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshProfile?.();
      loadBanners();
      refreshJobs(getMetricsFilter(selectedPeriod));
      updateUnreadCount();
    }, [refreshProfile, loadBanners, refreshJobs, getMetricsFilter, selectedPeriod])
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
      { label: 'Accept/Reject', count: 5, icon: 'thumbs-up-down', route: 'TripRequestDetails' },
      { label: 'Assigned Orders', count: 10, icon: 'clipboard-text-outline', route: 'TripRequestDetails' },
      { label: 'In Progress', count: 2, icon: 'circle-half-full', route: 'DeliveryNavigation' },
      { label: 'Pending Orders', count: 2, icon: 'restore', route: 'TripRequestDetails' },
      { label: 'Completed', count: 1, icon: 'check-circle-outline', route: 'TripCompleted' },
      { label: 'Re Assigned Orders', count: 0, icon: 'sync', route: 'TripRequestDetails' },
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
      {/* Top Header: Matching Dashboard Mockup */}
      <View className="flex-row items-center justify-between px-4 pt-3 pb-2 bg-white">
        {/* Left: Menu & Location + Partner Name Pill */}
        <View className="flex-row items-center gap-3">
          <TouchableOpacity
            activeOpacity={0.7}
            className="p-1"
            onPress={() => (onSwitchTab ? onSwitchTab('Profile') : navigation.navigate('Profile'))}>
            <Icon name="format-list-bulleted" size={24} color="#1E293B" />
          </TouchableOpacity>

          <View className="flex-row items-center">
            <Icon name="map-marker" size={20} color="#1E293B" style={{ marginRight: 4 }} />
            <TouchableOpacity
              className="flex-row items-center bg-slate-50 border border-slate-200/80 px-3 py-1.5 rounded-full"
              activeOpacity={0.7}
              onPress={() => (onSwitchTab ? onSwitchTab('Profile') : navigation.navigate('Profile'))}>
              <Text className="text-xs font-bold text-slate-800 mr-1">
                Hi, {partnerName}
              </Text>
              <Icon name="chevron-down" size={16} color="#1E293B" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Right: Search & Clean Bell Icon (No Gray Padding/Border) */}
        <View className="flex-row items-center gap-3">
          <TouchableOpacity
            className="p-1"
            activeOpacity={0.7}
            onPress={() => navigation.navigate(isPorter ? 'MyDeliveries' : 'MyJobs')}>
            <Icon name="magnify" size={24} color="#1E293B" />
          </TouchableOpacity>

          <TouchableOpacity
            className="p-1 relative"
            activeOpacity={0.7}
            onPress={() => navigation.navigate('Notifications')}>
            <Icon name="bell" size={22} color="#1E293B" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        className="flex-1 bg-slate-50"
        contentContainerStyle={{ padding: 16, paddingBottom: 28 }}
        showsVerticalScrollIndicator={false}>

        {/* Module Switcher (Service vs Porter) - Fills two out of three in the row */}
        <View className="flex-row gap-3 mb-3.5">
          {/* Service Module Card - Slot 1 of 3 */}
          <TouchableOpacity
            className={`flex-1 flex-col items-center justify-center py-2.5 px-2 rounded-2xl border ${activeModule === 'service'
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
              className={`text-xs font-bold ${activeModule === 'service' ? 'text-white' : 'text-[#07522C]'
                }`}>
              Service
            </Text>
          </TouchableOpacity>

          {/* Porter Module Card - Slot 2 of 3 */}
          <TouchableOpacity
            className={`flex-1 flex-col items-center justify-center py-2.5 px-2 rounded-2xl border ${activeModule === 'porter'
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
              className={`text-xs font-bold ${activeModule === 'porter' ? 'text-white' : 'text-[#07522C]'
                }`}>
              Porter
            </Text>
          </TouchableOpacity>

          {/* Slot 3 of 3 - Empty space to fill two out of three in the row */}
          <View className="flex-1" />
        </View>

        {/* Promotional Banner with Left & Right Navigation Buttons */}
        <View className="relative w-full rounded-2xl overflow-hidden mb-3.5 shadow-sm bg-brand-green">
          <TouchableOpacity
            activeOpacity={0.92}
            onPress={() => navigation.navigate(isPorter ? 'MyDeliveries' : 'MyJobs')}>
            <Image
              source={resolveBannerSource()}
              className="w-full h-32 sm:h-36"
              resizeMode="cover"
            />
          </TouchableOpacity>

          {/* Left Navigation Button */}
          <TouchableOpacity
            className="absolute left-1.5 top-0 bottom-0 justify-center items-center px-1.5 z-10"
            activeOpacity={0.7}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            onPress={handlePrevBanner}>
            <Icon name="chevron-left" size={26} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Right Navigation Button */}
          <TouchableOpacity
            className="absolute right-1.5 top-0 bottom-0 justify-center items-center px-1.5 z-10"
            activeOpacity={0.7}
            hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            onPress={handleNextBanner}>
            <Icon name="chevron-right" size={26} color="#FFFFFF" />
          </TouchableOpacity>

          {/* Banner Pagination Dots */}
          <View className="absolute bottom-2.5 left-0 right-0 flex-row justify-center items-center gap-1.5">
            {Array.from({ length: bannerCount }).map((_, idx) => (
              <View
                key={idx}
                className={`h-1.5 rounded-full ${activeBannerIndex === idx ? 'w-3 bg-white' : 'w-1.5 bg-white/60'
                  }`}
              />
            ))}
          </View>
        </View>

        {/* Controls Row: Offline/Online Availability Card + Date Dropdown side-by-side */}
        <View className="flex-row items-center justify-between mb-4 z-50">
          {/* Left: Offline/Online Availability Card */}
          <View className="flex-1 h-12 flex-row items-center justify-between bg-white border border-slate-200/90 rounded-xl px-3.5 mr-2.5 shadow-sm">
            <View className="flex-row items-center">
              <Icon
                name="record-circle-outline"
                size={20}
                color={isOnline ? '#07522C' : '#D92D20'}
              />
              <Text
                className={`ml-2 text-sm font-bold ${isOnline ? 'text-brand-green' : 'text-red-500'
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
              className={`w-full h-12 flex-row items-center justify-between bg-white border border-slate-200/90 px-3.5 shadow-sm ${periodDropdownOpen ? 'rounded-t-xl border-b-0' : 'rounded-xl'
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
                className="absolute top-[47px] left-0 right-0 bg-white border border-slate-200 border-t-0 rounded-b-2xl shadow-lg z-50 overflow-hidden"
                style={{ elevation: 10 }}>
                {periodOptions.map((opt, i) => (
                  <TouchableOpacity
                    key={opt}
                    className={`px-3.5 py-2.5 ${i !== periodOptions.length - 1 ? 'border-b border-slate-100' : ''
                      }`}
                    onPress={() => {
                      setSelectedPeriod(opt);
                      setPeriodDropdownOpen(false);
                      refreshJobs(getMetricsFilter(opt));
                    }}>
                    <Text
                      className={`text-xs ${selectedPeriod === opt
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
              {/* Icon + Label Row - Green styling matching mockup */}
              <View className="flex-row items-center mb-2.5">
                <Icon name={item.icon} size={18} color="#07522C" />
                <Text
                  className="text-xs font-bold text-[#07522C] ml-2 flex-1"
                  numberOfLines={1}>
                  {item.label}
                </Text>
              </View>
              {/* Count */}
              <Text className="text-2xl font-black text-[#07522C] tracking-tight">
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

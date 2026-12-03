import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Linking,
  ActivityIndicator,
  TouchableWithoutFeedback,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from '../../components/Icon';
import BottomNavBar from '../../components/BottomNavBar';
import PorterRouteMap from '../components/PorterRouteMap';
import FiveDigitOtpInput from '../components/FiveDigitOtpInput';
import CardSkeletonLoader from '../../components/CardSkeletonLoader';
import showNotification from '../../common/utils/notification';
import porterApi, {
  GoodsChecklistItem,
  PickupVerificationData,
} from '../../common/api/porterApi';

const PickupVerificationScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  // Available Stop Tabs
  const stopTabs = [
    { id: 'shop-a', label: 'Shop A', index: 1 },
    { id: 'shop-b', label: 'Shop B', index: 2 },
    { id: 'shop-c', label: 'Shop C', index: 3 },
  ];

  const initialStopId = route.params?.stopId || 'shop-a';
  const [activeTabId, setActiveTabId] = useState<string>(initialStopId);
  const [completedStopIds, setCompletedStopIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Popover State for `ⓘ` Icon
  const [showReportPopover, setShowReportPopover] = useState(false);

  // Stop & Verification Data
  const [verificationData, setVerificationData] = useState<PickupVerificationData>({
    screenNumber: 1,
    totalScreens: 3,
    shop: {
      id: 'shop-a',
      name: 'Shop A',
      address: '14, Royapettah High Road',
      phone: '+919841034567',
    },
    expectedOtp: '8921',
    goods: [],
    conditionOptions: ['Good', 'Damaged', 'Missing'],
  });

  // 5-Digit OTP State
  const [otp, setOtp] = useState('');

  // Checklist Items State
  const [items, setItems] = useState<GoodsChecklistItem[]>([]);

  // Photo Upload State
  const [photoUploaded, setPhotoUploaded] = useState(false);

  // Condition State
  const [condition, setCondition] = useState<'Good' | 'Damaged' | 'Missing'>('Good');

  // Notes State
  const [notes, setNotes] = useState('');

  // Load stop data when active tab changes
  useEffect(() => {
    const fetchStopVerification = async () => {
      try {
        setLoading(true);
        const res = await porterApi.getPickupVerification(activeTabId);
        if (res.data) {
          setVerificationData(res.data);
          setItems(res.data.goods);
          setOtp('');
          setPhotoUploaded(false);
          setCondition('Good');
          setNotes('');
        }
      } catch (e) {
        showNotification('Failed to load stop details', 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchStopVerification();
  }, [activeTabId]);

  const activeTabIndex = stopTabs.findIndex(t => t.id === activeTabId);
  const activePickupNumber = activeTabIndex >= 0 ? activeTabIndex + 1 : 1;

  // Checklist toggle helpers
  const allChecked = items.length > 0 && items.every(i => i.checked);

  const toggleSelectAll = () => {
    const nextState = !allChecked;
    setItems(items.map(i => ({ ...i, checked: nextState })));
  };

  const toggleItem = (id: string) => {
    setItems(items.map(i => (i.id === id ? { ...i, checked: !i.checked } : i)));
  };

  const handleCallShop = () => {
    Linking.openURL(`tel:${verificationData.shop.phone}`).catch(() => {
      showNotification(`Calling ${verificationData.shop.name}...`, 'info');
    });
  };

  const handleTriggerReportIssue = () => {
    setShowReportPopover(false);
    navigation.navigate('ReportPickupIssue', {
      stopName: verificationData.shop.name,
      address: verificationData.shop.address,
    });
  };

  const handleResendOtp = () => {
    setOtp('');
    showNotification(`New 5-digit OTP sent to ${verificationData.shop.name}`, 'success');
  };

  const handleConfirmPickup = async () => {
    const checkedCount = items.filter(i => i.checked).length;
    if (checkedCount === 0) {
      showNotification('Please check the collected items', 'warning');
      return;
    }

    const res = await porterApi.confirmPickup(activeTabId, {
      otp,
      checkedItemIds: items.filter(i => i.checked).map(i => i.id),
      topPhoto: photoUploaded ? 'pickup_photo.jpg' : undefined,
      condition,
      notes,
    });

    showNotification(
      res.data?.message || `Pickup verified for ${verificationData.shop.name}!`,
      'success',
    );

    setCompletedStopIds(prev => (prev.includes(activeTabId) ? prev : [...prev, activeTabId]));

    // If there are more stops, advance to next stop or navigate to delivery route
    if (activeTabIndex < stopTabs.length - 1) {
      setActiveTabId(stopTabs[activeTabIndex + 1].id);
    } else {
      navigation.navigate('DeliveryRoute');
    }
  };

  const activePickupStr = String(activePickupNumber).padStart(2, '0');

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
      {/* Top Header */}
      <View className="relative z-50 flex-row items-center justify-between px-4 py-3 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="p-1 -ml-1 mr-2"
            activeOpacity={0.7}>
            <Icon name="chevron-left" size={26} color="#1E293B" />
          </TouchableOpacity>
          <View>
            <Text className="text-base font-bold text-slate-900 leading-tight">
              Pickup Verification
            </Text>
            <Text className="text-[11px] font-medium text-slate-500">
              #CG2048 · Pickup {activePickupStr} of 03
            </Text>
          </View>
        </View>

        {/* Right Header Icon: Three Dots (opens Report Issue menu) */}
        <TouchableOpacity
          className="p-1.5 rounded-full"
          activeOpacity={0.7}
          onPress={() => setShowReportPopover(!showReportPopover)}>
          <Icon name="dots-vertical" size={22} color="#07522C" />
        </TouchableOpacity>

        {/* Popover Menu for "Report issue" */}
        {showReportPopover && (
          <View
            className="absolute top-12 right-4 bg-white rounded-2xl shadow-xl border border-slate-200 py-1.5 px-2 z-50 min-w-[150px]"
            style={{ elevation: 12 }}>
            <TouchableOpacity
              onPress={handleTriggerReportIssue}
              activeOpacity={0.7}
              className="flex-row items-center px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-100">
              <Icon name="alert-circle-outline" size={17} color="#DC2626" />
              <Text className="text-xs font-bold text-slate-900 ml-2">Report issue</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* Dismiss popover when clicking anywhere on overlay */}
      {showReportPopover && (
        <TouchableWithoutFeedback onPress={() => setShowReportPopover(false)}>
          <View className="absolute top-0 bottom-0 left-0 right-0 z-40" />
        </TouchableWithoutFeedback>
      )}

      {/* Stop Stepper Tabs Bar: Shop A — Shop B — Shop C */}
      <View className="flex-row items-center bg-white px-4 py-2.5 border-b border-slate-100">
        {stopTabs.map((tab, idx) => {
          const isSelected = activeTabId === tab.id;
          const isCompleted = completedStopIds.includes(tab.id) || idx < activeTabIndex;
          return (
            <React.Fragment key={tab.id}>
              <TouchableOpacity
                onPress={() => setActiveTabId(tab.id)}
                activeOpacity={0.75}
                className={`flex-1 flex-row py-1.5 px-2 rounded-lg items-center justify-center ${
                  isSelected ? 'bg-[#07522C]' : 'bg-[#DDF0E6]'
                }`}>
                <Text
                  className={`text-xs font-bold ${
                    isSelected ? 'text-white' : 'text-[#07522C]'
                  }`}>
                  {tab.label}
                </Text>
                {!isSelected && isCompleted && (
                  <Icon name="check" size={13} color="#07522C" style={{ marginLeft: 4 }} />
                )}
              </TouchableOpacity>
              {idx < stopTabs.length - 1 && (
                <View className="w-4 h-[1px] bg-slate-300 mx-1" />
              )}
            </React.Fragment>
          );
        })}
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1">
        <ScrollView
          className="flex-1 bg-[#F8FAFC] px-4 pt-3"
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}>
          {loading ? (
            <View className="pt-2">
              <CardSkeletonLoader variant="details" count={1} />
              <CardSkeletonLoader variant="checklist" count={1} />
            </View>
          ) : (
            <>
              {/* Route Map */}
              <View className="mb-3">
                <PorterRouteMap height={155} activeStopLabel={verificationData.shop.name} />
              </View>

              {/* Shop Information Card */}
              <View className="bg-white rounded-2xl p-3.5 border border-slate-100 shadow-sm mb-3.5">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center flex-1 mr-3">
                    <View className="w-8 h-8 rounded-full bg-[#EBF6F0] items-center justify-center mr-2.5">
                      <Icon name="map-marker" size={18} color="#07522C" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-sm font-bold text-slate-900">
                        {verificationData.shop.name}
                      </Text>
                      <Text className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                        {verificationData.shop.address}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={handleCallShop}
                    activeOpacity={0.7}
                    className="flex-row items-center bg-[#DDF0E6] px-3 py-1.5 rounded-lg">
                    <Icon name="phone" size={14} color="#07522C" />
                    <Text className="text-xs font-bold text-[#07522C] ml-1.5">Call Shop</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Pickup OTP Input Section (Single Box matching Figma) */}
              <View className="mb-3.5">
                <Text className="text-xs font-bold text-slate-800 mb-1.5">Pickup OTP</Text>
                <TextInput
                  value={otp}
                  onChangeText={setOtp}
                  placeholder="XXXX XXXX"
                  placeholderTextColor="#94A3B8"
                  keyboardType="number-pad"
                  maxLength={8}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-sm font-semibold text-slate-900"
                />
              </View>

              {/* Goods Checklist Section */}
              <View className="mb-3.5">
                <TouchableOpacity
                  onPress={toggleSelectAll}
                  activeOpacity={0.7}
                  className="flex-row items-center mb-2.5">
                  <Icon
                    name={allChecked ? 'check-circle' : 'checkbox-blank-circle-outline'}
                    size={18}
                    color={allChecked ? '#07522C' : '#64748B'}
                  />
                  <Text className="text-xs font-semibold text-slate-800 ml-2">Select all</Text>
                </TouchableOpacity>

                {/* Individual Checklist Cards matching Screenshot */}
                {items.map(item => (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => toggleItem(item.id)}
                    activeOpacity={0.7}
                    className="flex-row items-center justify-between bg-white rounded-xl border border-slate-100 shadow-xs px-3.5 py-3 mb-2">
                    <View className="flex-row items-center flex-1 mr-2">
                      <Icon
                        name={item.checked ? 'check-circle' : 'checkbox-blank-circle-outline'}
                        size={20}
                        color={item.checked ? '#07522C' : '#64748B'}
                      />
                      <Text className="text-xs font-bold text-slate-900 ml-2.5">{item.name}</Text>
                    </View>

                    {item.quantity ? (
                      <Text className="text-[11px] font-medium text-slate-500">
                        ({item.quantity})
                      </Text>
                    ) : null}
                  </TouchableOpacity>
                ))}
              </View>

              {/* Before Pickup Photo Section (Compact Square Upload Card on Left) */}
              <View className="mb-3.5">
                <Text className="text-xs font-bold text-slate-800 mb-2">
                  Before Pickup Photo
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setPhotoUploaded(!photoUploaded);
                    showNotification(
                      !photoUploaded ? 'Pickup photo attached' : 'Photo removed',
                      'info',
                    );
                  }}
                  activeOpacity={0.7}
                  className={`w-24 h-24 items-center justify-center rounded-2xl border shadow-xs ${
                    photoUploaded
                      ? 'border-emerald-500 bg-emerald-50/40'
                      : 'border-slate-200 bg-white'
                  }`}>
                  <Icon
                    name={photoUploaded ? 'check-circle' : 'camera-outline'}
                    size={22}
                    color="#07522C"
                  />
                  <Text className="text-[10px] font-medium text-slate-500 mt-1.5 text-center px-1">
                    {photoUploaded ? 'Attached' : 'Tap to upload'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Items Condition Section */}
              <View className="mb-3.5">
                <Text className="text-xs font-bold text-slate-800 mb-2">Items Condition</Text>
                <View className="flex-row items-center justify-between gap-2">
                  {(['Good', 'Damaged', 'Missing'] as const).map(opt => {
                    const isSelected = condition === opt;
                    return (
                      <TouchableOpacity
                        key={opt}
                        onPress={() => setCondition(opt)}
                        activeOpacity={0.7}
                        className={`flex-1 flex-row items-center justify-center py-2.5 rounded-xl border ${
                          isSelected
                            ? 'border-[#07522C] bg-white'
                            : 'border-slate-200 bg-white'
                        }`}>
                        <Icon
                          name={isSelected ? 'radiobox-marked' : 'radiobox-blank'}
                          size={16}
                          color={isSelected ? '#07522C' : '#94A3B8'}
                        />
                        <Text
                          className={`text-xs font-semibold ml-1.5 ${
                            isSelected ? 'text-slate-900' : 'text-slate-600'
                          }`}>
                          {opt}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Notes (Optional) */}
              <View className="mb-5">
                <Text className="text-xs font-bold text-slate-800 mb-1.5">Notes (Optional)</Text>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Any Additional Notes..."
                  placeholderTextColor="#94A3B8"
                  className="w-full bg-white border border-slate-200 rounded-xl px-3.5 py-3 text-xs text-slate-800"
                />
              </View>

              {/* Confirm Pickup CTA */}
              <TouchableOpacity
                onPress={handleConfirmPickup}
                activeOpacity={0.8}
                className="w-full bg-[#07522C] py-3.5 rounded-xl items-center justify-center shadow-sm">
                <Text className="text-sm font-bold text-white">Confirm Pickup</Text>
              </TouchableOpacity>
            </>
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Persistent Bottom Bar */}
      <BottomNavBar currentTab="Jobs" />
    </SafeAreaView>
  );
};

export default PickupVerificationScreen;

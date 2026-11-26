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

    // If there are more stops, advance to next stop or navigate to delivery route
    if (activeTabIndex < stopTabs.length - 1) {
      setActiveTabId(stopTabs[activeTabIndex + 1].id);
    } else {
      navigation.navigate('DeliveryRoute');
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
      {/* Top Header */}
      <View className="relative z-50 flex-row items-center justify-between px-4 py-3 border-b border-slate-100 bg-white">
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
            <Text className="text-[10px] font-bold text-emerald-800 tracking-wider uppercase">
              #DG2048 · PICKUP {activePickupNumber} OF 3
            </Text>
          </View>
        </View>

        {/* Right Header Icons: (i) rounded icon + Three Dots */}
        <View className="flex-row items-center">
          {/* Rounded (i) Info Icon with Popover Trigger */}
          <TouchableOpacity
            onPress={() => setShowReportPopover(!showReportPopover)}
            activeOpacity={0.7}
            className={`p-1.5 mr-1 rounded-full ${
              showReportPopover ? 'bg-emerald-50' : 'bg-transparent'
            }`}>
            <Icon
              name="information-outline"
              size={22}
              color={showReportPopover ? '#07522C' : '#15803D'}
            />
          </TouchableOpacity>

          {/* Three dots options */}
          <TouchableOpacity
            className="p-1.5 rounded-full"
            activeOpacity={0.7}
            onPress={() => showNotification('Stop options', 'info')}>
            <Icon name="dots-vertical" size={22} color="#64748B" />
          </TouchableOpacity>
        </View>

        {/* Hover/Popover Button for "Report issue" */}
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

      {/* Stop Tabs Bar: Shop A | Shop B | Shop C */}
      <View className="flex-row items-center bg-slate-50 px-4 py-2.5 border-b border-slate-200/80">
        {stopTabs.map(tab => {
          const isSelected = activeTabId === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              onPress={() => setActiveTabId(tab.id)}
              activeOpacity={0.75}
              className={`flex-1 py-2 mx-1 rounded-xl items-center justify-center border ${
                isSelected
                  ? 'bg-[#07522C] border-[#07522C] shadow-xs'
                  : 'bg-white border-slate-200'
              }`}>
              <Text
                className={`text-xs font-bold ${
                  isSelected ? 'text-white' : 'text-slate-700'
                }`}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1">
        <ScrollView
          className="flex-1 bg-slate-50 px-4 pt-3"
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
              <View className="mb-3.5">
                <PorterRouteMap height={150} activeStopLabel={verificationData.shop.name} />
              </View>

              {/* Shop Information Card (Notice: Report Issue button removed as requested) */}
              <View className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs mb-4">
                <View className="flex-row items-start justify-between">
                  <View className="flex-row items-start flex-1 mr-3">
                    <View className="w-8 h-8 rounded-full bg-emerald-50 items-center justify-center mr-2.5 mt-0.5">
                      <Icon name="map-marker" size={18} color="#07522C" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-base font-bold text-slate-900">
                        {verificationData.shop.name}
                      </Text>
                      <Text className="text-xs text-slate-500 mt-0.5 leading-snug">
                        {verificationData.shop.address}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={handleCallShop}
                    activeOpacity={0.7}
                    className="flex-row items-center bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                    <Icon name="phone" size={14} color="#07522C" />
                    <Text className="text-xs font-bold text-emerald-900 ml-1.5">Call Shop</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* 5-Digit Pickup OTP Input Section */}
              <View className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs mb-4">
                <FiveDigitOtpInput
                  label="Pickup OTP"
                  value={otp}
                  onChangeOtp={setOtp}
                  onResend={handleResendOtp}
                  onClear={() => setOtp('')}
                />
              </View>

              {/* Goods Checklist Section */}
              <View className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs mb-4">
                <View className="flex-row items-center justify-end pb-2">
                  <TouchableOpacity
                    onPress={toggleSelectAll}
                    activeOpacity={0.7}
                    className="flex-row items-center">
                    <Text className="text-xs font-medium text-slate-700 mr-2">Select all</Text>
                    <Icon
                      name={allChecked ? 'checkbox-marked' : 'checkbox-blank-outline'}
                      size={18}
                      color={allChecked ? '#07522C' : '#94A3B8'}
                    />
                  </TouchableOpacity>
                </View>

                {/* Checklist Items with Title & Sub-description */}
                <View>
                  {items.map(item => (
                    <TouchableOpacity
                      key={item.id}
                      onPress={() => toggleItem(item.id)}
                      activeOpacity={0.7}
                      className="flex-row items-start justify-between py-3 border-b border-slate-100 last:border-b-0">
                      <View className="flex-1 mr-3">
                        <Text className="text-sm font-bold text-slate-900">{item.name}</Text>
                        {item.description ? (
                          <Text className="text-xs text-slate-500 mt-0.5 leading-tight">
                            {item.description}
                          </Text>
                        ) : null}
                        {item.quantity ? (
                          <Text className="text-[11px] font-semibold text-slate-400 mt-0.5">
                            {item.quantity}
                          </Text>
                        ) : null}
                      </View>

                      <Icon
                        name={item.checked ? 'check-circle' : 'checkbox-blank-circle-outline'}
                        size={22}
                        color={item.checked ? '#07522C' : '#CBD5E1'}
                      />
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Before Pickup Photo Section */}
              <View className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs mb-4">
                <Text className="text-xs font-bold text-slate-700 mb-2.5">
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
                  className={`items-center justify-center py-6 rounded-2xl border-2 border-dashed ${
                    photoUploaded
                      ? 'border-emerald-500 bg-emerald-50/40'
                      : 'border-slate-300 bg-slate-50'
                  }`}>
                  <Icon
                    name={photoUploaded ? 'check-circle' : 'tray-arrow-up'}
                    size={26}
                    color="#07522C"
                  />
                  <Text className="text-xs font-bold text-slate-700 mt-2">
                    {photoUploaded ? 'Photo attached' : 'Tap to upload'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Items Condition Section */}
              <View className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs mb-4">
                <Text className="text-xs font-bold text-slate-700 mb-3">Items Condition</Text>
                <View className="flex-row items-center justify-between">
                  {(['Good', 'Damaged', 'Missing'] as const).map(opt => {
                    const isSelected = condition === opt;
                    return (
                      <TouchableOpacity
                        key={opt}
                        onPress={() => setCondition(opt)}
                        activeOpacity={0.7}
                        className={`flex-1 flex-row items-center justify-center py-2.5 mx-1 rounded-xl border ${
                          isSelected
                            ? 'border-emerald-600 bg-emerald-50/50'
                            : 'border-slate-200 bg-white'
                        }`}>
                        <Icon
                          name={isSelected ? 'radiobox-marked' : 'radiobox-blank'}
                          size={16}
                          color={isSelected ? '#07522C' : '#94A3B8'}
                        />
                        <Text
                          className={`text-xs font-bold ml-1.5 ${
                            isSelected ? 'text-emerald-950' : 'text-slate-600'
                          }`}>
                          {opt}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              {/* Notes (Optional) */}
              <View className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs mb-5">
                <Text className="text-xs font-bold text-slate-700 mb-2">Notes (Optional)</Text>
                <TextInput
                  value={notes}
                  onChangeText={setNotes}
                  placeholder="Any additional notes..."
                  placeholderTextColor="#94A3B8"
                  multiline
                  numberOfLines={3}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800"
                  style={{ minHeight: 65, textAlignVertical: 'top' }}
                />
              </View>

              {/* Sticky CTA */}
              <TouchableOpacity
                onPress={handleConfirmPickup}
                activeOpacity={0.8}
                className="w-full bg-[#07522C] py-4 rounded-2xl items-center justify-center shadow-md">
                <Text className="text-base font-black text-white">Confirm Pickup</Text>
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

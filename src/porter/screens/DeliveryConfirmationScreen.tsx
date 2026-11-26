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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from '../../components/Icon';
import BottomNavBar from '../../components/BottomNavBar';
import CardSkeletonLoader from '../../components/CardSkeletonLoader';
import showNotification from '../../common/utils/notification';
import FiveDigitOtpInput from '../components/FiveDigitOtpInput';
import porterApi, {
  DeliveryPackageItem,
  PriceBreakdown,
} from '../../common/api/porterApi';

const DeliveryConfirmationScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const route = useRoute<any>();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [orderId, setOrderId] = useState(route.params?.orderId || '#DG2048');
  const [stepText, setStepText] = useState('Pickup 3 of 3');
  const [customer, setCustomer] = useState({
    name: 'Customer D',
    address: '44, Jawaharlal Rd, Padi',
    phone: '+919841098765',
  });

  // Delivery Packages
  const [packages, setPackages] = useState<DeliveryPackageItem[]>([]);

  // After Delivery Photo Upload
  const [photoUploaded, setPhotoUploaded] = useState(false);

  // Condition
  const [condition, setCondition] = useState<'Good' | 'Damaged' | 'Missing'>('Good');

  // OTP
  const [otp, setOtp] = useState('');

  // Customer Signature
  const [signatureCaptured, setSignatureCaptured] = useState(false);

  // Notes
  const [notes, setNotes] = useState('');

  // Price breakdown (matching Figma: Gross ₹850, Comm -₹170, GST ₹70, Net ₹650)
  const [priceBreakdown, setPriceBreakdown] = useState<PriceBreakdown>({
    grossAmount: 850,
    commission: 170,
    gst: 70,
    netEarning: 650,
  });

  useEffect(() => {
    if (route.params?.signatureCaptured !== undefined) {
      setSignatureCaptured(Boolean(route.params.signatureCaptured));
    }
  }, [route.params?.signatureCaptured]);

  useEffect(() => {
    const fetchConfirmationData = async () => {
      try {
        setLoading(true);
        const res = await porterApi.getDeliveryConfirmation(orderId);
        if (res.data) {
          setOrderId(res.data.orderId);
          setStepText(res.data.stepText);
          setCustomer(res.data.customer);
          setPackages(res.data.packages);
          setPriceBreakdown(res.data.priceBreakdown);
        }
      } catch (e) {
        showNotification('Unable to fetch confirmation details', 'error');
      } finally {
        setTimeout(() => setLoading(false), 350);
      }
    };

    fetchConfirmationData();
  }, [orderId]);

  const togglePackage = (id: string) => {
    setPackages(prev =>
      prev.map(p => (p.id === id ? { ...p, confirmed: !p.confirmed } : p)),
    );
  };

  const handleCallCustomer = () => {
    Linking.openURL(`tel:${customer.phone}`).catch(() => {
      showNotification(`Calling ${customer.name} (${customer.phone})...`, 'info');
    });
  };

  const handleConfirmDelivery = async () => {
    try {
      setSubmitting(true);
      const res = await porterApi.confirmDelivery(orderId, {
        otp,
        confirmedPackageIds: packages.filter(p => p.confirmed).map(p => p.id),
        photoCount: photoUploaded ? 1 : 0,
        condition,
        notes,
      });

      showNotification(res.data?.success ? 'Delivery confirmed successfully!' : 'Delivery verified', 'success');
      navigation.navigate('TripCompleted');
    } catch (e) {
      showNotification('Failed to confirm delivery', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
      {/* Top Header matching Figma: "< Delivery Confirmation" with "#DG2048 · Pickup 3 of 3" and right "⋮" */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-100 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="p-1 -ml-1 mr-2"
            activeOpacity={0.7}>
            <Icon name="chevron-left" size={26} color="#1E293B" />
          </TouchableOpacity>
          <View>
            <Text className="text-base font-bold text-slate-900">Delivery Confirmation</Text>
            <Text className="text-[11px] font-medium text-slate-500">
              {orderId} · {stepText}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          className="p-2 rounded-full"
          activeOpacity={0.7}
          onPress={() => showNotification('Delivery details', 'info')}>
          <Icon name="dots-vertical" size={20} color="#1E293B" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        className="flex-1 bg-slate-50"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          className="flex-1 px-4 pt-3"
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}>
          {loading ? (
            <View className="pt-2">
              <CardSkeletonLoader variant="details" count={1} />
              <CardSkeletonLoader variant="checklist" count={1} />
            </View>
          ) : (
            <>
              {/* Customer Info Card matching Figma */}
              <View className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs mb-4">
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-start flex-1 mr-3">
                    <View className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 items-center justify-center mr-2.5 mt-0.5">
                      <Icon name="map-marker" size={18} color="#07522C" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-xs font-bold text-slate-900">{customer.name}</Text>
                      <Text className="text-[11px] text-slate-500 mt-0.5 leading-4">
                        {customer.address}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={handleCallCustomer}
                    activeOpacity={0.7}
                    className="flex-row items-center px-3.5 py-2 rounded-xl bg-slate-100 border border-slate-200">
                    <Icon name="phone" size={15} color="#07522C" />
                    <Text className="text-xs font-bold text-slate-800 ml-1.5">Call</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Packages to Handover Checklist matching Figma */}
              <View className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs mb-4">
                {packages.map(pkg => (
                  <TouchableOpacity
                    key={pkg.id}
                    onPress={() => togglePackage(pkg.id)}
                    activeOpacity={0.7}
                    className="flex-row items-center justify-between py-3 border-b border-slate-100 last:border-b-0">
                    <View className="flex-row items-center flex-1 mr-2">
                      <View className="w-10 h-10 rounded-xl bg-slate-100 border border-slate-200 items-center justify-center mr-3">
                        <Icon name={pkg.icon} size={20} color="#07522C" />
                      </View>
                      <View>
                        <Text className="text-sm font-bold text-slate-900">{pkg.shopName}</Text>
                        <Text className="text-xs text-slate-500">
                          {pkg.category} · {pkg.packages} packages
                        </Text>
                      </View>
                    </View>

                    <Icon
                      name={pkg.confirmed ? 'check-circle' : 'checkbox-blank-circle-outline'}
                      size={22}
                      color={pkg.confirmed ? '#07522C' : '#CBD5E1'}
                    />
                  </TouchableOpacity>
                ))}
              </View>

              {/* After Delivery Photo matching Figma */}
              <View className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs mb-4">
                <Text className="text-xs font-bold text-slate-700 mb-2.5">After Delivery Photo</Text>
                <TouchableOpacity
                  onPress={() => {
                    setPhotoUploaded(!photoUploaded);
                    showNotification(
                      !photoUploaded ? 'Delivery proof photo captured' : 'Photo removed',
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
                    {photoUploaded ? 'Photo uploaded' : 'Tap to upload'}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Package Condition */}
              <View className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs mb-4">
                <Text className="text-xs font-bold text-slate-700 mb-3">Package Condition</Text>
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

              {/* 5-Digit Pickup / Delivery OTP */}
              <View className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs mb-4">
                <FiveDigitOtpInput
                  label="Pickup OTP"
                  value={otp}
                  onChangeOtp={setOtp}
                  onResend={() => {
                    setOtp('');
                    showNotification('New 5-digit delivery OTP sent to customer', 'success');
                  }}
                  onClear={() => setOtp('')}
                />
              </View>

              {/* Customer Signature Row matching Figma Image 3 */}
              <TouchableOpacity
                onPress={() => navigation.navigate('CustomerSignature', { orderId })}
                activeOpacity={0.75}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs mb-4 p-4 flex-row items-center justify-between">
                <Text className="text-xs font-bold text-slate-800">Customer signature</Text>

                {signatureCaptured ? (
                  <View className="w-5 h-5 rounded bg-emerald-700 items-center justify-center">
                    <Icon name="check" size={14} color="#FFFFFF" />
                  </View>
                ) : (
                  <Icon name="chevron-down" size={20} color="#64748B" />
                )}
              </TouchableOpacity>

              {/* Notes (Optional) */}
              <View className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs mb-4">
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

              {/* Price Breakdown Card matching Figma Image 3 exactly */}
              <View className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs mb-5">
                <View className="flex-row justify-between py-1.5">
                  <Text className="text-xs text-slate-500">Gross Service Amount</Text>
                  <Text className="text-xs font-bold text-slate-800">
                    ₹{priceBreakdown.grossAmount}
                  </Text>
                </View>

                <View className="flex-row justify-between py-1.5">
                  <Text className="text-xs text-slate-500">Platform Commission (20%)</Text>
                  <Text className="text-xs font-bold text-rose-600">
                    -₹{priceBreakdown.commission}
                  </Text>
                </View>

                <View className="flex-row justify-between py-1.5">
                  <Text className="text-xs text-slate-500">GST 18%</Text>
                  <Text className="text-xs font-bold text-slate-800">
                    ₹{priceBreakdown.gst}
                  </Text>
                </View>

                <View className="h-[1px] bg-slate-100 my-2" />

                <View className="flex-row justify-between items-center py-1">
                  <Text className="text-xs font-bold text-slate-800">Net Partner Earnings</Text>
                  <Text className="text-lg font-black text-[#07522C]">
                    ₹{priceBreakdown.netEarning}
                  </Text>
                </View>
              </View>

              {/* Sticky CTA */}
              <TouchableOpacity
                onPress={handleConfirmDelivery}
                disabled={submitting}
                activeOpacity={0.8}
                className="w-full bg-[#07522C] py-4 rounded-2xl items-center justify-center shadow-md flex-row">
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" className="mr-2" />
                ) : null}
                <Text className="text-base font-black text-white">
                  {submitting ? 'Confirming Delivery...' : 'Confirm Delivery'}
                </Text>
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

export default DeliveryConfirmationScreen;

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import Icon from '../../components/Icon';
import BottomNavBar from '../../components/BottomNavBar';
import jobsApi from '../../common/api/jobsApi';

const JobSummaryScreen = () => {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<any>();
  const route = useRoute<any>();

  const rawJob = route?.params?.job || {};
  const [loading, setLoading] = useState(false);
  const [job, setJob] = useState({
    title: rawJob.category || rawJob.title || 'Completed Service',
    bookingRef: rawJob.bookingRef || 'CG-JOB',
    completedOn: rawJob.completedAt || rawJob.scheduledTime || 'Recently',
    customer: rawJob.customerName || rawJob.customer || 'Customer',
    area: rawJob.fullAddress || rawJob.locationArea || rawJob.area || 'Service Premise',
    description: rawJob.description || 'Service completed successfully.',
    grossAmount: Number(rawJob.grossAmount ?? rawJob.price ?? 0),
    commission: Number(rawJob.platformCommission ?? 0),
    netEarnings: Number(rawJob.netEarnings ?? rawJob.estimatedEarnings ?? rawJob.price ?? 0),
    paymentStatus: rawJob.paymentStatus || 'Settled',
    txRef: rawJob.txRef || 'TX-COMPLETED',
    payoutAccount: rawJob.payoutAccount || 'Direct Bank Payout',
  });

  useEffect(() => {
    let isMounted = true;
    const fetchLiveJob = async () => {
      if (!rawJob.id && !rawJob.bookingRef) return;
      try {
        setLoading(true);
        const res = rawJob.id
          ? await jobsApi.getJobDetail(rawJob.id)
          : await jobsApi.getJobByNo(rawJob.bookingRef);

        if (res.success && res.data && isMounted) {
          const d = res.data;
          const firstItem = d.booking?.items?.[0];
          const addr = d.booking?.address;
          const areaStr = addr
            ? [addr.addressLine1, addr.addressLine2, addr.city, addr.pincode]
                .filter(Boolean)
                .join(', ')
            : '';
          const gross = firstItem?.totalPrice ? parseFloat(firstItem.totalPrice) : job.grossAmount;
          const comm = gross ? Math.round(gross * 0.2) : job.commission;
          const net = gross ? Math.round(gross * 0.8) : job.netEarnings;

          setJob(prev => ({
            ...prev,
            title: firstItem?.serviceName || prev.title,
            bookingRef: d.jobNo || d.booking?.bookingNo || prev.bookingRef,
            completedOn: d.completedAt
              ? new Date(d.completedAt).toLocaleString([], {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : prev.completedOn,
            customer: d.booking?.customerName || prev.customer,
            area: areaStr || prev.area,
            description: d.completionNotes || d.booking?.customerNotes || prev.description,
            grossAmount: gross,
            commission: comm,
            netEarnings: net,
          }));
        }
      } catch (err) {
        console.warn('[JobSummaryScreen] getJobDetail warning:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchLiveJob();
    return () => {
      isMounted = false;
    };
  }, [rawJob.id, rawJob.bookingRef]);

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
      {/* Top Header - Left-aligned Title with Back Button */}
      <View className="flex-row items-center justify-between px-4 py-3.5 bg-white border-b border-slate-100">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="p-1.5 -ml-1 mr-3"
            activeOpacity={0.7}>
            <Icon name="arrow-left" size={24} color="#07522C" />
          </TouchableOpacity>
          <Text className="text-lg sm:text-xl font-bold text-slate-900">Job Summary</Text>
        </View>
        {loading && <ActivityIndicator size="small" color="#07522C" />}
      </View>

      <View className="flex-1 bg-slate-50">
        <ScrollView contentContainerClassName="p-4 sm:p-5 pb-6" showsVerticalScrollIndicator={false}>
        {/* Header Card */}
        <View className="bg-white rounded-2xl border border-slate-200 p-4 mb-4 shadow-sm">
          <Text className="text-base sm:text-lg font-bold text-slate-900">{job.title}</Text>
          <Text className="text-xs text-slate-500 mt-0.5 mb-2">Booking {job.bookingRef}</Text>
          <View className="self-start bg-emerald-100 px-2.5 py-0.5 rounded-full mb-3">
            <Text className="text-[10px] sm:text-xs font-bold text-emerald-800">Completed</Text>
          </View>
          <View className="h-px bg-slate-100 mb-2" />
          <View className="flex-row justify-between py-1">
            <Text className="text-xs sm:text-[13px] text-slate-500">Completed on</Text>
            <Text className="text-xs sm:text-[13px] font-semibold text-slate-800">{job.completedOn || 'Today • 8:45 AM'}</Text>
          </View>
        </View>

        {/* Customer & Area Card */}
        <View className="bg-white rounded-2xl border border-slate-200 p-4 mb-4 shadow-sm">
          <View className="flex-row justify-between py-1.5 border-b border-slate-100">
            <Text className="text-xs sm:text-[13px] text-slate-500">Customer</Text>
            <Text className="text-xs sm:text-[13px] font-semibold text-slate-800">{job.customer}</Text>
          </View>

          <View className="flex-row justify-between py-1.5 border-b border-slate-100">
            <Text className="text-xs sm:text-[13px] text-slate-500">Service area</Text>
            <Text className="text-xs sm:text-[13px] font-semibold text-slate-800">{job.area}</Text>
          </View>

          <Text className="text-xs text-slate-600 leading-5 pt-3">
            {job.description}
          </Text>
        </View>

        {/* Financial Breakdown Card */}
        <View className="bg-white rounded-2xl border border-slate-200 p-4 mb-4 shadow-sm">
          <View className="flex-row justify-between py-1.5 border-b border-slate-100">
            <Text className="text-xs sm:text-[13px] text-slate-500">Gross Service Amount</Text>
            <Text className="text-xs sm:text-[13px] font-semibold text-slate-900">
              ₹{(job.grossAmount ?? 0).toLocaleString()}
            </Text>
          </View>

          <View className="flex-row justify-between py-1.5 border-b border-slate-100">
            <Text className="text-xs sm:text-[13px] text-slate-500">Platform Commission (20%)</Text>
            <Text className="text-xs sm:text-[13px] font-semibold text-red-600">
              - ₹{(job.commission ?? 0).toLocaleString()}
            </Text>
          </View>

          <View className="flex-row justify-between pt-3">
            <Text className="text-xs sm:text-sm font-bold text-brand-green">Net Partner Earnings</Text>
            <Text className="text-sm sm:text-base font-extrabold text-brand-green">
              ₹{(job.netEarnings ?? 0).toLocaleString()}
            </Text>
          </View>
        </View>

        {/* Payout Details Card */}
        <View className="bg-white rounded-2xl border border-slate-200 p-4 mb-4 shadow-sm">
          <View className="flex-row justify-between py-2 border-b border-slate-100">
            <Text className="text-xs sm:text-[13px] text-slate-500">Payment status</Text>
            <Text className="text-xs sm:text-[13px] font-bold text-brand-green">{job.paymentStatus || 'Paid'}</Text>
          </View>

          <View className="flex-row justify-between py-2 border-b border-slate-100">
            <Text className="text-xs sm:text-[13px] text-slate-500">Transaction reference</Text>
            <Text className="text-xs sm:text-[13px] font-semibold text-slate-800">{job.txRef || 'TX-PROCESSED'}</Text>
          </View>

          <View className="flex-row justify-between pt-2">
            <Text className="text-xs sm:text-[13px] text-slate-500">Payout account</Text>
            <Text className="text-xs sm:text-[13px] font-semibold text-slate-800">{job.payoutAccount || 'Direct Bank Payout'}</Text>
          </View>
        </View>

        {/* Success Note Banner */}
        <View className="flex-row items-center bg-emerald-50 border border-emerald-200 rounded-xl p-3 mb-2">
          <Icon name="checkbox-marked-circle-outline" size={18} color="#07522C" style={{ marginRight: 8 }} />
          <Text className="text-xs text-brand-green flex-1">
            Completion photo and service notes submitted successfully.
          </Text>
        </View>
      </ScrollView>
      </View>

      {/* Bottom Button */}
      <View
        className="p-4 bg-white border-t border-slate-100">
        <TouchableOpacity
          className="w-full h-12 bg-white border border-slate-300 rounded-xl items-center justify-center shadow-xs"
          activeOpacity={0.85}
          onPress={() => navigation.navigate('MyJobs')}>
          <Text className="text-xs sm:text-sm font-semibold text-slate-700">Back to My Jobs</Text>
        </TouchableOpacity>
      </View>

      {/* Persistent Bottom Nav Bar */}
      <BottomNavBar currentTab="Jobs" />
    </SafeAreaView>
  );
};

export default JobSummaryScreen;

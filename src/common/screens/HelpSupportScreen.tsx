import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../../components/Icon';
import BottomNavBar from '../../components/BottomNavBar';
import supportApi, { SupportFaqItem } from '../../common/api/supportApi';

const DEFAULT_FAQS: SupportFaqItem[] = [
  {
    question: 'When will I receive my payment?',
    answer: 'Check the expected settlement date in Earnings > Transaction Details.',
  },
  {
    question: 'Why is my verification pending?',
    answer: 'Document review usually takes 1-2 working days after submission.',
  },
];

const HelpSupportScreen = () => {
  const navigation = useNavigation<any>();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [supportPhone, setSupportPhone] = useState('080 4567 8900');
  const [supportEmail, setSupportEmail] = useState('partners@clickg.in');
  const [workingHours, setWorkingHours] = useState('Monday - Saturday • 9:00 AM - 6:00 PM');
  const [emailSla, setEmailSla] = useState('Include your booking ID or partner reference so we can help you faster.');
  const [callEnabled, setCallEnabled] = useState(true);
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [faqs, setFaqs] = useState<SupportFaqItem[]>(DEFAULT_FAQS);

  const fetchSupport = useCallback(async (q?: string) => {
    try {
      setLoading(true);
      const res = await supportApi.getHelpAndSupport(q);
      if (res.success && res.data) {
        const d: any = res.data;
        const phone = d.phone || d.supportPhone || d.contactPhone;
        const email = d.email || d.supportEmail || d.contactEmail;
        const hours = d.workingHours || d.hours || d.availability || d.supportHours;
        const sla = d.responseTime || d.sla || d.emailResponseTime || d.emailSla;
        const rawFaqs = d.faqs || d.commonQuestions || d.questions;

        if (typeof d.callEnabled === 'boolean') setCallEnabled(d.callEnabled);
        if (typeof d.emailEnabled === 'boolean') setEmailEnabled(d.emailEnabled);
        if (phone) setSupportPhone(String(phone));
        if (email) setSupportEmail(String(email));
        if (hours) setWorkingHours(String(hours));
        if (sla) setEmailSla(String(sla));
        if (Array.isArray(rawFaqs)) {
          const mapped: SupportFaqItem[] = rawFaqs.map((item: any) => ({
            id: item.id,
            question: item.question || item.title || '',
            answer: item.answer || item.description || '',
          })).filter((f: SupportFaqItem) => f.question);
          setFaqs(mapped.length > 0 || (q && q.trim()) ? mapped : DEFAULT_FAQS);
        }
      }
    } catch (err) {
      console.warn('[HelpSupportScreen] fetchSupport error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSupport();
  }, [fetchSupport]);

  const handleCall = () => {
    const dialNumber = supportPhone.replace(/\s+/g, '');
    Linking.openURL(`tel:${dialNumber}`);
  };

  const handleEmail = () => {
    Linking.openURL(`mailto:${supportEmail}`);
  };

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
        <Text className="text-lg sm:text-xl font-bold text-slate-900">Help &amp; Support</Text>
      </View>

      <ScrollView contentContainerClassName="p-4 sm:p-5 pb-12" showsVerticalScrollIndicator={false}>
        <Text className="text-lg sm:text-xl font-bold text-slate-900 mb-1">How can we help?</Text>
        <Text className="text-xs sm:text-[13px] text-slate-500 mb-5 leading-5">
          For help with bookings, payments or verification, contact the partner support team.
        </Text>

        {/* Call Partner Support Card */}
        {callEnabled && (
        <View className="bg-white rounded-2xl border border-slate-200 p-4 mb-4 shadow-sm">
          <View className="flex-row items-center mb-3">
            <Icon name="phone-outline" size={18} color="#07522C" style={{ marginRight: 6 }} />
            <Text className="text-xs sm:text-sm font-bold text-slate-900">Call partner support</Text>
          </View>

          <View className="flex-row justify-between mb-1">
            <Text className="text-xs text-slate-500">Phone</Text>
            <Text className="text-xs sm:text-sm font-bold text-slate-900">{supportPhone}</Text>
          </View>
          <Text className="text-[11px] text-slate-400 mb-3.5">{workingHours}</Text>

          <TouchableOpacity
            className="w-full h-11 bg-brand-green rounded-xl items-center justify-center shadow-xs"
            activeOpacity={0.85}
            onPress={handleCall}>
            <Text className="text-white text-xs sm:text-sm font-bold">Call Support</Text>
          </TouchableOpacity>
        </View>
        )}

        {/* Email Support Card */}
        {emailEnabled && (
        <TouchableOpacity
          className="bg-white rounded-2xl border border-slate-200 p-4 mb-5 shadow-sm"
          activeOpacity={0.9}
          onPress={handleEmail}>
          <View className="flex-row items-center mb-2">
            <Icon name="email-outline" size={18} color="#07522C" style={{ marginRight: 6 }} />
            <Text className="text-xs sm:text-sm font-bold text-slate-900">Email support</Text>
          </View>

          <Text className="text-xs sm:text-sm font-bold text-brand-green mb-1">{supportEmail}</Text>
          <Text className="text-xs text-slate-500 leading-4">
            {emailSla}
          </Text>
        </TouchableOpacity>
        )}

        {/* Common Questions Section */}
        <View className="flex-row items-center justify-between mb-2.5">
          <Text className="text-sm sm:text-base font-bold text-slate-900">Common questions</Text>
          {loading && <ActivityIndicator size="small" color="#07522C" />}
        </View>

        {/* FAQ Keyword Search */}
        <View className="flex-row items-center bg-white border border-slate-200 rounded-xl px-3 h-10 mb-3">
          <Icon name="magnify" size={18} color="#94A3B8" style={{ marginRight: 8 }} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={() => fetchSupport(searchQuery)}
            returnKeyType="search"
            placeholder="Search common questions..."
            placeholderTextColor="#94A3B8"
            className="flex-1 text-xs text-slate-800 p-0"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity
              onPress={() => {
                setSearchQuery('');
                fetchSupport('');
              }}
              className="p-1">
              <Icon name="close-circle" size={16} color="#94A3B8" />
            </TouchableOpacity>
          )}
        </View>

        <View className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
          {faqs.length === 0 ? (
            <Text className="text-xs text-slate-500 text-center py-2">
              No matching questions found.
            </Text>
          ) : (
            faqs.map((faq, idx) => (
              <View key={faq.id || idx}>
                {idx > 0 && <View className="h-px bg-slate-100 my-3" />}
                <Text className="text-xs sm:text-sm font-bold text-slate-900 mb-1">
                  {faq.question}
                </Text>
                <Text className="text-xs text-slate-600 leading-4">
                  {faq.answer}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* Persistent Bottom Nav Bar */}
      <BottomNavBar currentTab="Profile" />
    </SafeAreaView>
  );
};

export default HelpSupportScreen;

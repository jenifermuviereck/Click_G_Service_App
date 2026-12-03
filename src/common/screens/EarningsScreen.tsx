import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../../components/Icon';
import BottomNavBar from '../../components/BottomNavBar';
import financialApi from '../../common/api/financialApi';

interface EarningsSummary {
  todayTotal: number;
  thisMonthTotal: number;
  pendingTotal: number;
  grossServiceAmount: number;
  platformCommissionRate: number;
  platformCommissionAmount: number;
  netPartnerEarnings: number;
  completedJobsCount: number;
}

interface TransactionItem {
  id: string;
  title: string;
  bookingRef: string;
  dateStr: string;
  timeStr: string;
  amount: number;
  status: 'Paid' | 'Pending';
}

interface EarningsScreenProps {
  hideBottomNav?: boolean;
  onBackToHome?: () => void;
}

const EarningsScreen: React.FC<EarningsScreenProps> = ({ hideBottomNav = false, onBackToHome }) => {
  const navigation = useNavigation<any>();
  const [summary, setSummary] = useState<EarningsSummary>({
    todayTotal: 0,
    thisMonthTotal: 0,
    pendingTotal: 0,
    grossServiceAmount: 0,
    platformCommissionRate: 20,
    platformCommissionAmount: 0,
    netPartnerEarnings: 0,
    completedJobsCount: 0,
  });
  const [transactions, setTransactions] = useState<TransactionItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTimeframe, setSelectedTimeframe] = useState<'Today' | 'This Week' | 'This Month'>('This Week');

  const timeframeOptions: Array<'Today' | 'This Week' | 'This Month'> = ['Today', 'This Week', 'This Month'];

  useEffect(() => {
    const fetchFinancialData = async () => {
      try {
        setIsLoading(true);
        const [sumRes, ledgerRes] = await Promise.all([
          financialApi.getFinancialSummary(),
          financialApi.getLedgerTransactions(1, 10),
        ]);

        if (sumRes.success && sumRes.data) {
          const d = sumRes.data;
          const today = d.todayEarnings ? parseFloat(d.todayEarnings) : 0;
          const gross = Math.round(today * 1.25);
          const commission = Math.round(today * 0.25);
          setSummary({
            todayTotal: today,
            thisMonthTotal: d.thisMonthEarnings
              ? parseFloat(d.thisMonthEarnings)
              : d.totalEarnings
              ? parseFloat(d.totalEarnings)
              : 0,
            pendingTotal: d.pendingPayouts ? parseFloat(d.pendingPayouts) : 0,
            grossServiceAmount: gross,
            platformCommissionRate: 20,
            platformCommissionAmount: commission,
            netPartnerEarnings: today,
            completedJobsCount: d.completedJobsCount ?? 0,
          });
        }

        if (ledgerRes.success && ledgerRes.data?.items) {
          const mappedTx: TransactionItem[] = ledgerRes.data.items.map((t: any) => ({
            id: t.id,
            title: t.description || 'Service Credit',
            bookingRef: t.referenceId || 'CG-TX',
            dateStr: new Date(t.createdAt).toLocaleDateString([], {
              month: 'short',
              day: 'numeric',
              year: 'numeric',
            }),
            timeStr: new Date(t.createdAt).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }),
            amount: parseFloat(t.amount) || 0,
            status: (t.type === 'CREDIT' ? 'Paid' : 'Pending') as 'Paid' | 'Pending',
          }));
          setTransactions(mappedTx);
        }
      } catch (err) {
        console.warn('[EarningsScreen] fetchFinancialData error:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchFinancialData();
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-[#F8FAFC]" edges={['left', 'right']}>
      {/* Top Header matching Image 5 */}
      <View className="flex-row items-center px-5 py-3.5 bg-white">
        <Text className="text-xl font-bold text-slate-900">Earnings</Text>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#07522C" />
          <Text className="text-xs text-slate-500 mt-3">Loading earnings...</Text>
        </View>
      ) : (
      <ScrollView contentContainerClassName="p-4 pb-6" showsVerticalScrollIndicator={false}>
        {/* Timeframe Selector Tabs: Today | This Week | This Month */}
        <View className="flex-row items-center bg-white border border-slate-100 rounded-xl p-1 mb-4 shadow-xs">
          {timeframeOptions.map(opt => {
            const isSelected = selectedTimeframe === opt;
            return (
              <TouchableOpacity
                key={opt}
                onPress={() => setSelectedTimeframe(opt)}
                activeOpacity={0.75}
                className={`flex-1 py-2 rounded-lg items-center justify-center ${
                  isSelected ? 'bg-[#07522C]' : 'bg-transparent'
                }`}>
                <Text
                  className={`text-xs font-bold ${
                    isSelected ? 'text-white' : 'text-slate-600'
                  }`}>
                  {opt}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Total Earnings Light-Green Card matching Image 5 */}
        <View className="bg-[#EBF6F0] rounded-2xl p-4 mb-5">
          <View className="flex-row items-center justify-between pb-3 border-b border-emerald-900/10">
            <Text className="text-xs font-medium text-slate-700">Total earnings</Text>
            <Text className="text-2xl font-black text-[#07522C]">
              ₹{(selectedTimeframe === 'This Week' ? summary.thisMonthTotal : summary.todayTotal).toLocaleString()}
            </Text>
          </View>

          <View className="flex-row items-center justify-between pt-3 pb-1.5">
            <Text className="text-xs text-slate-600">Completed deliveries</Text>
            <Text className="text-xs font-bold text-slate-900">
              {summary.completedJobsCount}
            </Text>
          </View>

          <View className="flex-row items-center justify-between pt-1">
            <Text className="text-xs text-slate-600">Pending payments</Text>
            <Text className="text-xs font-bold text-slate-900">
              ₹{summary.pendingTotal.toLocaleString()}
            </Text>
          </View>
        </View>

        {/* Recent Earnings List matching Image 5 */}
        <View className="mb-4">
          <Text className="text-sm font-bold text-slate-900 mb-3">Recent Earnings</Text>
          {transactions.length === 0 ? (
            <View className="bg-white rounded-2xl border border-slate-100 p-6 items-center">
              <Text className="text-xs text-slate-400">No recent earnings found</Text>
            </View>
          ) : (
            transactions.map(item => (
              <TouchableOpacity
                key={item.id}
                className="bg-white rounded-2xl border border-slate-100 p-4 mb-3 shadow-xs"
                activeOpacity={0.7}
                onPress={() => navigation.navigate('TransactionDetails', { transaction: item })}>
                <View className="flex-row items-center justify-between mb-1">
                  <Text className="text-xs font-bold text-slate-900">
                    {item.bookingRef}
                  </Text>
                  <Text className="text-sm font-black text-[#07522C]">
                    ₹{item.amount.toLocaleString()}
                  </Text>
                </View>

                <View className="flex-row items-end justify-between">
                  <View className="flex-1 mr-3">
                    <Text className="text-xs font-semibold text-slate-700" numberOfLines={1}>
                      {item.title}
                    </Text>
                    <Text className="text-[10px] text-slate-400 mt-1">
                      {item.dateStr} · {item.timeStr}
                    </Text>
                  </View>

                  <View
                    className={`px-2.5 py-0.5 rounded-md ${
                      item.status === 'Paid' ? 'bg-[#EBF6F0]' : 'bg-amber-50'
                    }`}>
                    <Text
                      className={`text-[10px] font-bold ${
                        item.status === 'Paid' ? 'text-[#07522C]' : 'text-amber-700'
                      }`}>
                      {item.status}
                    </Text>
                  </View>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
      )}

      {!hideBottomNav && <BottomNavBar currentTab="Earnings" />}
    </SafeAreaView>
  );
};

export default EarningsScreen;

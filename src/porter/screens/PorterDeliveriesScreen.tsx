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
import CardSkeletonLoader from '../../components/CardSkeletonLoader';
import porterApi, { PorterOrder } from '../../common/api/porterApi';

interface PorterDeliveriesScreenProps {
  hideBottomNav?: boolean;
  onBackToHome?: () => void;
}

const PorterDeliveriesScreen: React.FC<PorterDeliveriesScreenProps> = ({
  hideBottomNav = false,
  onBackToHome,
}) => {
  const navigation = useNavigation<any>();
  const [activeTab, setActiveTab] = useState<'Upcoming' | 'In Transit' | 'Completed'>('In Transit');
  const [orders, setOrders] = useState<PorterOrder[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchDeliveries = async () => {
      try {
        setLoading(true);
        const res = await porterApi.getDeliveries(activeTab);
        if (res.data) {
          setOrders(res.data);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchDeliveries();
  }, [activeTab]);

  const handleBack = () => {
    if (onBackToHome) {
      onBackToHome();
    } else {
      navigation.goBack();
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
      {/* Top Header */}
      <View className="flex-row items-center px-4 py-3 border-b border-slate-100 bg-white">
        <TouchableOpacity
          onPress={handleBack}
          className="p-1 -ml-1 mr-2"
          activeOpacity={0.7}>
          <Icon name="chevron-left" size={26} color="#1E293B" />
        </TouchableOpacity>
        <Text className="text-base font-bold text-slate-900">My Deliveries</Text>
      </View>

      <View className="flex-1 bg-slate-50 px-4 pt-3">
        {/* Pill Tabs Selector */}
        <View className="flex-row items-center bg-slate-200/70 p-1 rounded-2xl mb-4">
          {(['Upcoming', 'In Transit', 'Completed'] as const).map(tab => {
            const isSelected = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                activeOpacity={0.7}
                className={`flex-1 py-2.5 rounded-xl items-center justify-center ${
                  isSelected ? 'bg-white shadow-xs' : 'bg-transparent'
                }`}>
                <Text
                  className={`text-xs font-bold ${
                    isSelected ? 'text-emerald-950' : 'text-slate-500'
                  }`}>
                  {tab}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Deliveries List */}
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 24 }}
          showsVerticalScrollIndicator={false}>
          {loading ? (
            <View className="pt-1">
              <CardSkeletonLoader variant="job-card" count={2} />
            </View>
          ) : orders.length === 0 ? (
            <View className="items-center justify-center py-12">
              <Text className="text-xs font-medium text-slate-400">No {activeTab.toLowerCase()} deliveries</Text>
            </View>
          ) : (
            orders.map(order => (
              <View
                key={order.id}
                className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs mb-4">
                {/* Card Header */}
                <View className="flex-row items-start justify-between pb-3 border-b border-slate-100">
                  <View>
                    <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      ORDER ID
                    </Text>
                    <Text className="text-xl font-black text-slate-900 mt-0.5">{order.id}</Text>
                  </View>

                  <View className="bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                    <Text className="text-[11px] font-bold text-emerald-900">{activeTab}</Text>
                  </View>
                </View>

                {/* Pickup & Destination */}
                <View className="py-3">
                  <View className="mb-2.5">
                    <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Pickup
                    </Text>
                    <Text className="text-sm font-bold text-slate-900 mt-0.5">{order.pickup}</Text>
                  </View>

                  <View>
                    <Text className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      Destination
                    </Text>
                    <Text className="text-sm font-bold text-slate-900 mt-0.5">
                      {order.destination}
                    </Text>
                  </View>
                </View>

                {/* Goods & Arrival */}
                <View className="flex-row justify-between items-center py-2.5 border-t border-slate-100">
                  <Text className="text-xs font-semibold text-slate-600">{order.goods}</Text>
                  <View className="flex-row items-center">
                    <Icon name="clock-outline" size={13} color="#07522C" />
                    <Text className="text-xs font-bold text-emerald-900 ml-1">{order.eta}</Text>
                  </View>
                </View>

                {/* CTA Button */}
                <TouchableOpacity
                  onPress={() => navigation.navigate(order.route)}
                  activeOpacity={0.8}
                  className="mt-3 w-full bg-[#07522C] py-3.5 rounded-xl items-center justify-center shadow-xs">
                  <Text className="text-sm font-black text-white">View Details</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </ScrollView>
      </View>

      {/* Persistent Bottom Bar */}
      {!hideBottomNav && <BottomNavBar currentTab="Jobs" />}
    </SafeAreaView>
  );
};

export default PorterDeliveriesScreen;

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
      <View className="flex-row items-center px-4 py-3 bg-white">
        <TouchableOpacity
          onPress={handleBack}
          className="p-1 -ml-1 mr-2"
          activeOpacity={0.7}>
          <Icon name="arrow-left" size={22} color="#1E293B" />
        </TouchableOpacity>
        <Text className="text-base font-bold text-slate-900">My Deliveries</Text>
      </View>

      <View className="flex-1 bg-[#F8FAFC] px-4 pt-2">
        {/* Pill Tabs Selector matching Image 5 */}
        <View className="flex-row items-center bg-white border border-slate-100 p-1 rounded-xl mb-4 shadow-xs">
          {(['Upcoming', 'In Transit', 'Completed'] as const).map(tab => {
            const isSelected = activeTab === tab;
            return (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                activeOpacity={0.7}
                className={`flex-1 py-2 rounded-lg items-center justify-center ${
                  isSelected ? 'bg-[#EBF6F0]' : 'bg-transparent'
                }`}>
                <Text
                  className={`text-xs font-bold ${
                    isSelected ? 'text-[#07522C]' : 'text-slate-500'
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
                className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm mb-4">
                {/* Card Header */}
                <View className="flex-row items-start justify-between pb-2">
                  <View>
                    <Text className="text-[10px] font-medium text-slate-400">
                      Order ID
                    </Text>
                    <Text className="text-xl font-black text-[#07522C] mt-0.5">
                      {order.id.replace('#DG', '#CG')}
                    </Text>
                  </View>

                  <View className="bg-[#EBF6F0] px-2.5 py-1 rounded-md">
                    <Text className="text-[10px] font-bold text-[#07522C]">{activeTab}</Text>
                  </View>
                </View>

                {/* Pickup & Destination */}
                <View className="py-2">
                  <View className="mb-2.5">
                    <Text className="text-[10px] font-medium text-slate-400">
                      Pickup
                    </Text>
                    <Text className="text-xs font-bold text-slate-900 mt-0.5">{order.pickup}</Text>
                  </View>

                  <View>
                    <Text className="text-[10px] font-medium text-slate-400">
                      Destination
                    </Text>
                    <Text className="text-xs font-bold text-slate-900 mt-0.5">
                      {order.destination}
                    </Text>
                  </View>
                </View>

                {/* Goods & Arrival */}
                <Text className="text-xs font-medium text-slate-700 mt-1">{order.goods}</Text>
                <View className="flex-row justify-between items-center mt-2.5 mb-3">
                  <Text className="text-[11px] font-medium text-slate-400">Estimated arrival</Text>
                  <Text className="text-xs font-bold text-[#07522C]">{order.eta}</Text>
                </View>

                {/* CTA Button */}
                <TouchableOpacity
                  onPress={() => navigation.navigate(order.route)}
                  activeOpacity={0.8}
                  className="w-full bg-[#07522C] py-3 rounded-xl items-center justify-center shadow-xs">
                  <Text className="text-xs font-bold text-white">View Details</Text>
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

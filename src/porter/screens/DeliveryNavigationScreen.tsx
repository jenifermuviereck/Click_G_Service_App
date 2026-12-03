import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../../components/Icon';
import BottomNavBar from '../../components/BottomNavBar';
import PorterRouteMap from '../components/PorterRouteMap';
import CardSkeletonLoader from '../../components/CardSkeletonLoader';
import ArrivalAnimationModal from '../components/ArrivalAnimationModal';
import showNotification from '../../common/utils/notification';
import porterApi, { DeliveryRouteData } from '../../common/api/porterApi';

const DeliveryNavigationScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [loading, setLoading] = useState(true);
  const [arrivalModalVisible, setArrivalModalVisible] = useState(false);

  const [routeData, setRouteData] = useState<DeliveryRouteData>({
    orderId: '#DG2048',
    stepText: 'Pickup 3 of 3',
    distance: '8.5 km',
    estimatedTime: '35 min',
    destination: {
      label: 'DESTINATION',
      address: '21, 2nd Avenue, Anna Nagar, Chennai 600040',
      customerName: 'S. Ramesh',
      phone: '+919841098765',
    },
  });

  useEffect(() => {
    const fetchRoute = async () => {
      try {
        setLoading(true);
        const res = await porterApi.getDeliveryRoute(routeData.orderId);
        if (res.data) {
          setRouteData(res.data);
        }
      } catch (e) {
        showNotification('Unable to fetch route details', 'error');
      } finally {
        setTimeout(() => setLoading(false), 300);
      }
    };

    fetchRoute();
  }, []);

  const handleCallCustomer = () => {
    Linking.openURL(`tel:${routeData.destination.phone}`).catch(() => {
      showNotification(`Calling ${routeData.destination.customerName} (${routeData.destination.phone})...`, 'info');
    });
  };

  const handleMarkAsArrived = async () => {
    // Trigger smooth arrival animation first!
    setArrivalModalVisible(true);
  };

  const handleCompleteArrival = async () => {
    setArrivalModalVisible(false);
    await porterApi.markArrivedAtDestination(routeData.orderId);
    showNotification('Arrived at customer site!', 'success');
    navigation.navigate('DeliveryConfirmation', { orderId: routeData.orderId });
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
      {/* Top Header matching Figma: "< Delivery Route" with "#CG2048 · Pickup 03 of 03" and right "⋮" */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="p-1 -ml-1 mr-2"
            activeOpacity={0.7}>
            <Icon name="chevron-left" size={26} color="#1E293B" />
          </TouchableOpacity>
          <View>
            <Text className="text-base font-bold text-slate-900 leading-tight">
              Delivery Route
            </Text>
            <Text className="text-[11px] font-medium text-slate-500">
              {routeData.orderId.replace('#DG', '#CG')} · Pickup 03 of 03
            </Text>
          </View>
        </View>

        <TouchableOpacity
          className="p-1.5 rounded-full"
          activeOpacity={0.7}
          onPress={() => showNotification('Route options', 'info')}>
          <Icon name="dots-vertical" size={22} color="#07522C" />
        </TouchableOpacity>
      </View>

      <ScrollView
        className="flex-1 bg-[#F8FAFC] px-4 pt-2"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}>
        {loading ? (
          <View className="pt-2">
            <CardSkeletonLoader variant="details" count={1} />
            <CardSkeletonLoader variant="stats" count={1} />
          </View>
        ) : (
          <>
            {/* Order Banner */}
            <Text className="text-2xl font-black text-slate-900 mb-3 tracking-tight">
              {routeData.orderId.replace('#DG', '#CG')}
            </Text>

            {/* Full Delivery Route Map */}
            <View className="mb-3.5">
              <PorterRouteMap height={235} activeStopLabel="Customer" />
            </View>

            {/* Combined Light-Green Metrics Card matching Figma */}
            <View className="flex-row bg-[#EBF6F0] rounded-2xl p-4 mb-3.5">
              <View className="flex-1">
                <Text className="text-xl font-black text-[#07522C]">{routeData.distance}</Text>
                <Text className="text-[11px] font-medium text-slate-600 mt-0.5">
                  To destination
                </Text>
              </View>

              <View className="flex-1">
                <Text className="text-xl font-black text-[#07522C]">{routeData.estimatedTime}</Text>
                <Text className="text-[11px] font-medium text-slate-600 mt-0.5">
                  Estimated arrival
                </Text>
              </View>
            </View>

            {/* Destination Card matching Figma */}
            <View className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm mb-5">
              <View className="flex-row items-center justify-between">
                <View className="flex-row items-start flex-1 mr-3">
                  <Icon name="map-marker-outline" size={18} color="#07522C" style={{ marginTop: 1, marginRight: 8 }} />
                  <View className="flex-1">
                    <Text className="text-[10px] font-extrabold tracking-wider text-[#07522C] uppercase">
                      {routeData.destination.label}
                    </Text>
                    <Text className="text-xs font-medium text-slate-600 mt-1 leading-snug">
                      {routeData.destination.address}
                    </Text>
                    <Text className="text-xs font-bold text-slate-800 mt-1.5">
                      Customer · {routeData.destination.customerName}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  onPress={handleCallCustomer}
                  activeOpacity={0.7}
                  className="w-10 h-10 rounded-xl bg-[#EBF6F0] items-center justify-center">
                  <Icon name="phone" size={18} color="#07522C" />
                </TouchableOpacity>
              </View>
            </View>

            {/* Sticky CTA */}
            <TouchableOpacity
              onPress={handleMarkAsArrived}
              activeOpacity={0.8}
              className="w-full bg-[#07522C] py-3.5 rounded-xl items-center justify-center shadow-sm">
              <Text className="text-sm font-bold text-white">Mark as Arrived</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>

      {/* Smooth Arrival Beacon Animation Modal */}
      <ArrivalAnimationModal
        visible={arrivalModalVisible}
        onDismiss={handleCompleteArrival}
        destinationAddress={routeData.destination.address}
        customerName={`Customer · ${routeData.destination.customerName}`}
        orderId={routeData.orderId}
      />

      {/* Persistent Bottom Bar with Deliveries Tab Active */}
      <BottomNavBar currentTab="Jobs" />
    </SafeAreaView>
  );
};

export default DeliveryNavigationScreen;

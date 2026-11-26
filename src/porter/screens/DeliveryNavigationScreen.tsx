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
      {/* Top Header matching Figma: "< Delivery Route" with "#DG2048 · Pickup 3 of 3" and right "⋮" */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-100 bg-white">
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
            <Text className="text-[10px] font-bold text-emerald-800 tracking-wider uppercase">
              {routeData.orderId} · {routeData.stepText.toUpperCase()}
            </Text>
          </View>
        </View>

        <TouchableOpacity
          className="p-1.5 rounded-full"
          activeOpacity={0.7}
          onPress={() => showNotification('Route options', 'info')}>
          <Icon name="dots-vertical" size={22} color="#64748B" />
        </TouchableOpacity>
      </View>

      <ScrollView
        className="flex-1 bg-slate-50 px-4 pt-3"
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
              {routeData.orderId}
            </Text>

            {/* Full Delivery Route Map */}
            <View className="mb-4">
              <PorterRouteMap height={250} activeStopLabel="Customer" />
            </View>

            {/* Metrics Side by Side matching Figma */}
            <View className="flex-row gap-3 mb-4">
              <View className="flex-1 bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
                <Text className="text-2xl font-black text-slate-900">{routeData.distance}</Text>
                <Text className="text-xs font-semibold text-slate-400 mt-0.5">
                  To destination
                </Text>
              </View>

              <View className="flex-1 bg-white rounded-2xl p-4 border border-slate-200 shadow-xs">
                <Text className="text-2xl font-black text-slate-900">{routeData.estimatedTime}</Text>
                <Text className="text-xs font-semibold text-slate-400 mt-0.5">
                  Estimated arrival
                </Text>
              </View>
            </View>

            {/* Destination Card matching Figma */}
            <View className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs mb-5">
              <View className="flex-row items-start justify-between">
                <View className="flex-row items-start flex-1 mr-3">
                  <View className="w-8 h-8 rounded-full bg-emerald-50 items-center justify-center mr-2.5 mt-0.5">
                    <Icon name="map-marker" size={18} color="#07522C" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-[10px] font-black tracking-wider text-emerald-800 uppercase">
                      {routeData.destination.label}
                    </Text>
                    <Text className="text-sm font-bold text-slate-900 mt-0.5 leading-snug">
                      {routeData.destination.address}
                    </Text>
                    <Text className="text-xs text-slate-500 mt-1">
                      Customer · {routeData.destination.customerName}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  onPress={handleCallCustomer}
                  activeOpacity={0.7}
                  className="flex-row items-center bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl">
                  <Icon name="phone" size={14} color="#07522C" />
                  <Text className="text-xs font-bold text-emerald-900 ml-1.5">Call</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Sticky CTA */}
            <TouchableOpacity
              onPress={handleMarkAsArrived}
              activeOpacity={0.8}
              className="w-full bg-[#07522C] py-4 rounded-2xl items-center justify-center shadow-md">
              <Text className="text-base font-black text-white">Mark as Arrived</Text>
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

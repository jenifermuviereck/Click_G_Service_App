import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../../components/Icon';
import showNotification from '../../common/utils/notification';
import BottomNavBar from '../../components/BottomNavBar';
import CardSkeletonLoader from '../../components/CardSkeletonLoader';
import porterApi, { StopItem, DropStopItem } from '../../common/api/porterApi';

const TripRequestDetailsScreen: React.FC = () => {
  const navigation = useNavigation<any>();

  const [loading, setLoading] = useState(true);
  const [tripId, setTripId] = useState('trip-1025');
  const [stops, setStops] = useState<StopItem[]>([]);
  const [dropStop, setDropStop] = useState<DropStopItem>({
    name: 'Customer D',
    address: '24, South Usman Road, Anna Nagar, Chennai 600017',
    distance: '8.5 km',
    badge: 'Drop stop',
  });

  useEffect(() => {
    const fetchTripRequest = async () => {
      try {
        setLoading(true);
        const res = await porterApi.getTripRequestDetails();
        if (res.data) {
          setTripId(res.data.tripId);
          setStops(res.data.stops);
          if (res.data.dropStop) {
            setDropStop(res.data.dropStop);
          }
        }
      } catch (e) {
        showNotification('Unable to fetch trip details', 'error');
      } finally {
        setTimeout(() => setLoading(false), 300);
      }
    };

    fetchTripRequest();
  }, []);

  const handleToggleStop = async (id: string, newStatus: 'accepted' | 'rejected') => {
    setStops(prev =>
      prev.map(s => (s.id === id ? { ...s, status: newStatus } : s))
    );

    if (newStatus === 'rejected') {
      await porterApi.rejectStop(tripId, id, 'Partner rejected stop');
      showNotification(`Rejected stop ${id}`, 'info');
    }
  };

  const acceptedCount = stops.filter(s => s.status === 'accepted').length;
  const totalPackages = stops.reduce((acc, s) => acc + s.packages, 0);

  const handleAcceptAll = async () => {
    if (acceptedCount === 0) {
      showNotification('Please accept at least one pickup stop', 'warning');
      return;
    }

    const acceptedStopIds = stops.filter(s => s.status === 'accepted').map(s => s.id);
    const res = await porterApi.acceptTrip(tripId, acceptedStopIds);
    showNotification(res.data?.message || `Trip accepted with ${acceptedCount} pickups!`, 'success');
    navigation.navigate('PickupVerification');
  };

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['top', 'left', 'right']}>
      {/* Top Header matching Figma: "< Trip request" and right bell icon (no gray padding) */}
      <View className="flex-row items-center justify-between px-4 py-3 bg-white">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="p-1 -ml-1 mr-2"
            activeOpacity={0.7}>
            <Icon name="chevron-left" size={26} color="#1E293B" />
          </TouchableOpacity>
          <Text className="text-base font-bold text-slate-900">Trip request</Text>
        </View>

        <TouchableOpacity
          className="p-1"
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Notifications')}>
          <Icon name="bell" size={22} color="#1E293B" />
        </TouchableOpacity>
      </View>

      <ScrollView
        className="flex-1 bg-[#F8FAFC] px-4 pt-3"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}>
        {/* Main Heading matching Figma */}
        <Text className="text-xl sm:text-2xl font-black text-slate-900 mb-3.5 tracking-tight">
          A new trip,ready for you.
        </Text>

        {loading ? (
          <View className="pt-1">
            <CardSkeletonLoader variant="stop-card" count={3} />
            <CardSkeletonLoader variant="details" count={1} />
          </View>
        ) : (
          <>
            {/* Pickup Stops Cards */}
            {stops.map(stop => {
              const isAccepted = stop.status === 'accepted';
              const isRejected = stop.status === 'rejected';

              return (
                <View
                  key={stop.id}
                  className={`bg-white rounded-2xl p-4 mb-3 border shadow-sm ${
                    isRejected
                      ? 'border-red-200 opacity-75'
                      : 'border-slate-100'
                  }`}>
                  <View className="flex-row items-center justify-between">
                    <Text className="text-base font-bold text-slate-900">{stop.name}</Text>
                    <TouchableOpacity
                      onPress={() => showNotification(`Stop details for ${stop.name}`, 'info')}
                      activeOpacity={0.7}
                      className="p-0.5">
                      <Icon name="information-outline" size={18} color="#07522C" />
                    </TouchableOpacity>
                  </View>

                  <Text className="text-xs text-slate-600 mt-0.5">
                    {stop.category} · {stop.packages} Items
                  </Text>
                  <Text className="text-xs text-slate-500 mt-0.5">{stop.distance}</Text>

                  {/* Action Buttons: Reject / Accept matching screenshot */}
                  <View className="flex-row justify-end gap-2.5 mt-2.5">
                    <TouchableOpacity
                      className={`px-6 py-2 rounded-lg ${
                        isRejected ? 'bg-red-800' : 'bg-[#C81E1E]'
                      }`}
                      activeOpacity={0.8}
                      onPress={() => handleToggleStop(stop.id, 'rejected')}>
                      <Text className="text-xs font-bold text-white">Reject</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      className={`px-6 py-2 rounded-lg ${
                        isAccepted ? 'bg-[#07522C]' : 'bg-[#07522C]/90'
                      }`}
                      activeOpacity={0.8}
                      onPress={() => handleToggleStop(stop.id, 'accepted')}>
                      <Text className="text-xs font-bold text-white">Accept</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              );
            })}

            {/* Customer D Drop Stop Card matching Figma */}
            <View className="bg-white rounded-2xl p-4 mb-3 border border-slate-100 shadow-sm">
              <Text className="text-base font-bold text-slate-900">{dropStop.name}</Text>
              <Text className="text-xs text-slate-600 mt-1 leading-relaxed">
                {dropStop.address}
              </Text>
              <View className="flex-row items-center justify-between mt-2">
                <Text className="text-xs font-medium text-slate-600">
                  {dropStop.distance}
                </Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('DeliveryRoute')}
                  activeOpacity={0.7}
                  className="bg-slate-100 px-3.5 py-1.5 rounded-lg">
                  <Text className="text-xs font-semibold text-slate-700">View Map</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Trip Summary Pill */}
            <TouchableOpacity
              className="bg-white border border-slate-100 rounded-2xl py-3.5 px-4 flex-row items-center justify-between mb-5 shadow-sm"
              activeOpacity={0.7}
              onPress={() => navigation.navigate('PickupVerification')}>
              <Text className="text-sm font-semibold text-[#07522C]">
                {totalPackages} Items · View trip details
              </Text>
              <Icon name="chevron-right" size={20} color="#07522C" />
            </TouchableOpacity>

            {/* Centered Accept All CTA matching screenshot */}
            <View className="items-center mb-2">
              <TouchableOpacity
                className="w-3/4 bg-[#07522C] py-3.5 rounded-xl items-center justify-center shadow-sm"
                activeOpacity={0.88}
                onPress={handleAcceptAll}>
                <Text className="text-sm font-bold text-white tracking-wide">
                  Accept All
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </ScrollView>

      {/* Bottom Navigation Bar */}
      <BottomNavBar currentTab="Jobs" />
    </SafeAreaView>
  );
};

export default TripRequestDetailsScreen;

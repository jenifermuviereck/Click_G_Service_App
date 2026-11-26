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
      {/* Top Header matching Figma: "< Trip request" and right bell icon */}
      <View className="flex-row items-center justify-between px-4 py-3 border-b border-slate-100 bg-white">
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
          className="relative p-2 rounded-full bg-slate-50 border border-slate-100"
          activeOpacity={0.7}
          onPress={() => navigation.navigate('Notifications')}>
          <Icon name="bell-outline" size={20} color="#1E293B" />
        </TouchableOpacity>
      </View>

      <ScrollView
        className="flex-1 bg-slate-50 px-4 pt-4"
        contentContainerStyle={{ paddingBottom: 24 }}
        showsVerticalScrollIndicator={false}>
        {/* Main Heading matching Figma */}
        <Text className="text-xl sm:text-2xl font-black text-slate-900 mb-4 tracking-tight">
          A new trip, ready for you.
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
                  className={`bg-white rounded-2xl p-4 mb-3 border shadow-xs ${
                    isAccepted
                      ? 'border-emerald-200'
                      : isRejected
                      ? 'border-red-200 opacity-70'
                      : 'border-slate-200'
                  }`}>
                  <View className="flex-row items-center justify-between">
                    <Text className="text-base font-bold text-slate-900">{stop.name}</Text>
                    <TouchableOpacity
                      onPress={() => showNotification(`Stop details for ${stop.name}`, 'info')}
                      activeOpacity={0.7}
                      className="p-1">
                      <Icon name="information-outline" size={18} color="#64748B" />
                    </TouchableOpacity>
                  </View>

                  <Text className="text-xs text-slate-500 mt-1">
                    {stop.category} · {stop.packages} Items
                  </Text>
                  <Text className="text-xs text-slate-400 mt-0.5">{stop.distance}</Text>

                  {/* Action Buttons: Reject / Accept matching screenshot */}
                  <View className="flex-row justify-end gap-2.5 mt-3 pt-2.5 border-t border-slate-100">
                    <TouchableOpacity
                      className={`px-5 py-2 rounded-xl ${
                        isRejected ? 'bg-red-800' : 'bg-[#DC2626]'
                      }`}
                      activeOpacity={0.8}
                      onPress={() => handleToggleStop(stop.id, 'rejected')}>
                      <Text className="text-xs font-bold text-white">Reject</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      className={`px-5 py-2 rounded-xl ${
                        isAccepted ? 'bg-[#07522C]' : 'bg-slate-300'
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
            <View className="bg-white rounded-2xl p-4 mb-4 border border-slate-200 shadow-xs">
              <View className="flex-row items-center justify-between mb-1">
                <Text className="text-base font-bold text-slate-900">{dropStop.name}</Text>
                <TouchableOpacity
                  onPress={() => navigation.navigate('DeliveryRoute')}
                  activeOpacity={0.7}
                  className="flex-row items-center">
                  <Text className="text-xs font-bold text-slate-500">View Map</Text>
                  <Icon name="chevron-right" size={14} color="#64748B" />
                </TouchableOpacity>
              </View>

              <Text className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                {dropStop.address}
              </Text>
              <Text className="text-xs font-semibold text-slate-400 mt-1">
                {dropStop.distance}
              </Text>
            </View>

            {/* Trip Summary Pill */}
            <TouchableOpacity
              className="bg-white border border-slate-200 rounded-2xl py-3 px-4 flex-row items-center justify-between mb-4 shadow-2xs"
              activeOpacity={0.7}
              onPress={() => navigation.navigate('PickupVerification')}>
              <Text className="text-xs font-bold text-[#07522C]">
                {totalPackages} items · View trip details
              </Text>
              <Icon name="chevron-right" size={18} color="#07522C" />
            </TouchableOpacity>
          </>
        )}
      </ScrollView>

      {/* Sticky Bottom Actions */}
      <View className="px-4 py-3 bg-white border-t border-slate-100 shadow-md">
        <TouchableOpacity
          className="w-full bg-[#07522C] py-3.5 rounded-xl items-center justify-center shadow-sm"
          activeOpacity={0.88}
          onPress={handleAcceptAll}>
          <Text className="text-base font-bold text-white tracking-wide">
            Accept All
          </Text>
        </TouchableOpacity>
      </View>

      {/* Bottom Navigation Bar */}
      <BottomNavBar currentTab="Jobs" />
    </SafeAreaView>
  );
};

export default TripRequestDetailsScreen;

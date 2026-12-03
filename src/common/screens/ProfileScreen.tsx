import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import Icon from '../../components/Icon';
import BottomNavBar from '../../components/BottomNavBar';
import { useAuth } from '../../context/AuthContext';
import { useModule } from '../../context/ModuleContext';
import profileApi from '../../common/api/profileApi';
import { BASE_URL } from '../../common/api/apiClient';

interface ProfileScreenProps {
  hideBottomNav?: boolean;
  onBackToHome?: () => void;
}

const ProfileScreen: React.FC<ProfileScreenProps> = ({ hideBottomNav = false, onBackToHome }) => {
  const navigation = useNavigation<any>();
  const { user, logout, updateUser } = useAuth();
  const { isPorter } = useModule();
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.avatarUrl || null);

  useEffect(() => {
    let isMounted = true;
    const fetchProfile = async () => {
      try {
        const res = await profileApi.getProfile();
        if (res.success && res.data && isMounted) {
          const p = res.data;
          const fullUrl = p.avatarUrl
            ? (p.avatarUrl.startsWith('http') ? p.avatarUrl : `${BASE_URL}/${p.avatarUrl.replace(/^\//, '')}`)
            : null;
          if (fullUrl) {
            setAvatarUrl(fullUrl);
          }
          updateUser({
            name: p.fullName || user?.name || 'Partner',
            email: p.email || user?.email,
            avatarUrl: fullUrl || user?.avatarUrl,
            verified: p.status === 'APPROVED',
          });
        }
      } catch (err) {
        console.warn('[ProfileScreen] fetchProfile error:', err);
      }
    };
    fetchProfile();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleConfirmLogout = async () => {
    setLogoutModalVisible(false);
    await logout();
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  };

  const menuItems = [
    {
      title: 'Personal Details',
      icon: 'account-outline',
      onPress: () => navigation.navigate('PersonalDetails'),
    },
    isPorter
      ? {
          title: 'My Delivery',
          icon: 'shopping-outline',
          onPress: () => navigation.navigate('MyDeliveries'),
        }
      : {
          title: 'Skills & Services',
          icon: 'wrench-outline',
          onPress: () => navigation.navigate('SkillsServices'),
        },
    {
      title: 'Addresses & Documents',
      icon: 'map-marker-outline',
      onPress: () => navigation.navigate('DocumentsVerification'),
    },
    {
      title: 'Documents & Verification',
      icon: 'shield-check-outline',
      onPress: () => navigation.navigate('DocumentsVerification'),
    },
    {
      title: 'Bank Details',
      icon: 'bank-outline',
      onPress: () => navigation.navigate('BankDetails'),
    },
    {
      title: 'Help & Support',
      icon: 'headset',
      onPress: () => navigation.navigate('HelpSupport'),
    },
    {
      title: 'Settings',
      icon: 'cog-outline',
      onPress: () => navigation.navigate('Settings'),
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-[#F8FAFC]" edges={['left', 'right']}>
      {/* Top Header matching Image 5 */}
      <View className="flex-row items-center px-5 py-3.5 bg-white">
        <Text className="text-xl font-bold text-[#07522C]">Profile</Text>
      </View>

      <ScrollView contentContainerClassName="p-4 pb-6" showsVerticalScrollIndicator={false}>
        {/* Profile Card Header */}
        <View className="flex-row items-center bg-white rounded-2xl border border-slate-100 p-4 mb-4 shadow-sm">
          {avatarUrl ? (
            <Image
              source={{ uri: avatarUrl }}
              className="w-14 h-14 rounded-full mr-3.5"
            />
          ) : (
            <View className="w-14 h-14 rounded-full bg-[#EBF6F0] items-center justify-center mr-3.5">
              <Text className="text-xl font-extrabold text-[#07522C]">
                {(user?.name?.[0] || 'K').toUpperCase()}
              </Text>
            </View>
          )}
          <View className="flex-1">
            <Text className="text-base font-bold text-slate-900">{user?.name || 'Kumar'}</Text>
            <Text className="text-xs text-slate-500 mb-1.5">{user?.mobile || '+91 98765 43210'}</Text>
            <View className="self-start bg-[#EBF6F0] px-2.5 py-0.5 rounded-md">
              <Text className="text-[10px] font-bold text-[#07522C]">
                {user?.verified ? 'Verified partner' : 'Verified partner'}
              </Text>
            </View>
          </View>
        </View>

        {/* Menu Navigation Card with Logout included at bottom matching Image 5 */}
        <View className="bg-white rounded-2xl border border-slate-100 overflow-hidden mb-5 shadow-sm">
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              className="flex-row items-center px-4 py-3.5 border-b border-slate-100"
              activeOpacity={0.7}
              onPress={item.onPress}>
              <Icon name={item.icon} size={19} color="#07522C" style={{ marginRight: 12 }} />
              <Text className="flex-1 text-xs sm:text-sm font-medium text-slate-800">{item.title}</Text>
              <Icon name="chevron-right" size={18} color="#98A2B3" />
            </TouchableOpacity>
          ))}

          {/* Logout Row inside the same card */}
          <TouchableOpacity
            className="flex-row items-center px-4 py-3.5"
            activeOpacity={0.7}
            onPress={() => setLogoutModalVisible(true)}>
            <Icon name="logout" size={19} color="#D92D20" style={{ marginRight: 12 }} />
            <Text className="flex-1 text-xs sm:text-sm font-semibold text-red-600">Logout</Text>
            <Icon name="chevron-right" size={18} color="#98A2B3" />
          </TouchableOpacity>
        </View>

        {/* Version Footer */}
        <Text className="text-center text-[11px] text-slate-400 mb-2">
          ClickG Service Partner • Version 1.0.0
        </Text>
      </ScrollView>

      {/* Logout Confirmation Modal */}
      <Modal
        visible={logoutModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setLogoutModalVisible(false)}>
        <View className="flex-1 bg-black/50 items-center justify-center p-5">
          <View className="w-full max-w-sm bg-white rounded-3xl p-6 items-center shadow-xl">
            <View className="w-14 h-14 rounded-full bg-red-100 items-center justify-center mb-4">
              <Icon name="logout" size={26} color="#D92D20" />
            </View>

            <Text className="text-lg font-bold text-slate-900 mb-1.5 text-center">Logout of ClickG?</Text>
            <Text className="text-xs sm:text-sm text-slate-500 text-center mb-6 leading-5">
              You'll need to verify your mobile number again to manage your service jobs.
            </Text>

            <TouchableOpacity
              className="bg-red-600 w-full h-12 rounded-xl items-center justify-center mb-2.5 shadow-sm"
              activeOpacity={0.85}
              onPress={handleConfirmLogout}>
              <Text className="text-white text-sm font-bold">Logout</Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="w-full h-11 items-center justify-center rounded-xl"
              activeOpacity={0.8}
              onPress={() => setLogoutModalVisible(false)}>
              <Text className="text-slate-600 text-xs sm:text-sm font-bold">Stay Logged In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Bottom Nav */}
      {!hideBottomNav && <BottomNavBar currentTab="Profile" />}
    </SafeAreaView>
  );
};

export default ProfileScreen;

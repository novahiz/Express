import React, { useState } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  User, 
  MapPin, 
  CreditCard, 
  Clock, 
  ShieldCheck, 
  Bell, 
  Moon, 
  Sun, 
  Globe,
  LogOut, 
  Headset,
  ChevronRight
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import * as ImagePicker from 'expo-image-picker';
import i18n, { saveLocale } from '../../../core/i18n';
import { 
  ProfileHeader, 
  BusinessBanner, 
  RewardsSection, 
  MenuSection 
} from '../components/ProfileSections';
import { AvatarPickerModal } from '../components/AvatarPickerModal';
import {
  saveProfileAvatarUrl,
  uploadProfilePhoto,
} from '../../../core/utils/profile-avatar';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const { isDark, toggleTheme, colors } = useTheme();
  const { user, logout, syncUserWithSupabase } = useAuthStore();
  const [isUploading, setIsUploading] = useState(false);
  const [isAvatarModalVisible, setIsAvatarModalVisible] = useState(false);

  const pickImage = async () => {
    if (!user?.id) return;

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(i18n.t('profile.screen.photo_permission_title'), i18n.t('profile.screen.photo_permission_message'));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      setIsUploading(true);
      try {
        const uploadedUrl = await uploadProfilePhoto(user.id, result.assets[0].uri);
        await saveProfileAvatarUrl(user.id, uploadedUrl);
        await syncUserWithSupabase();
        setIsAvatarModalVisible(false);
        Alert.alert(i18n.t('profile.screen.photo_updated_title'), i18n.t('profile.screen.photo_updated_message'));
      } catch (error) {
        console.error('[ProfileScreen] Avatar upload error:', error);
        Alert.alert('Erreur', "La photo de profil n'a pas pu etre enregistree.");
      } finally {
        setIsUploading(false);
      }
    }
  };

  const selectDefaultAvatar = async (avatarUrl: string) => {
    if (!user?.id) return;

    setIsUploading(true);
    try {
      await saveProfileAvatarUrl(user.id, avatarUrl);
      await syncUserWithSupabase();
      setIsAvatarModalVisible(false);
      Alert.alert(i18n.t('profile.screen.photo_updated_title'), i18n.t('profile.screen.photo_updated_message'));
    } catch (error) {
      console.error('[ProfileScreen] Avatar selection error:', error);
      Alert.alert('Erreur', "L'avatar n'a pas pu etre enregistre.");
    } finally {
      setIsUploading(false);
    }
  };

  const [locale, setLocale] = useState(i18n.language);

  const toggleLocale = async () => {
    const next = locale === 'fr' ? 'en' : 'fr';
    await i18n.changeLanguage(next);
    await saveLocale(next);
    setLocale(next);
  };

  const ACCOUNT_ITEMS = [
    { id: '1', title: 'Informations personnelles', icon: User, route: 'EditProfile' },
    { id: '2', title: 'Adresses enregistrées', icon: MapPin, route: 'Addresses' },
    { id: '3', title: 'Moyens de paiement', icon: CreditCard, route: 'PaymentMethods' },
    { id: '4', title: 'Sécurité', icon: ShieldCheck, route: 'Security' },
    { id: '5', title: 'Historique des courses', icon: Clock, route: 'Orders' },
    { id: '6', title: 'Support & Aide', icon: Headset, route: 'Support' },
  ];

  const PREFERENCE_ITEMS = [
    { 
      id: 'p1', 
      title: i18n.t('profile.screen.notifications_center'), 
      icon: Bell, 
      route: 'Notifications',
      rightContent: <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#EF4444' }} /><ChevronRight size={18} color="#D1D5DB" /></View>
    },
    {
      id: 'p2',
      title: i18n.t('profile.screen.dark_mode'),
      icon: isDark ? Sun : Moon,
      onPress: toggleTheme,
      rightContent: <Switch value={isDark} onValueChange={toggleTheme} trackColor={{ false: '#E5E7EB', true: '#FF8C33' }} thumbColor={isDark ? '#FFF' : '#F9FAFB'} />,
    },
    {
      id: 'p3',
      title: 'Language / Langue',
      icon: Globe,
      onPress: toggleLocale,
      rightContent: <Text style={{ fontSize: 14, fontWeight: '600', color: isDark ? '#FF8C33' : '#FF6B00' }}>{locale === 'fr' ? 'FR' : 'EN'}</Text>,
    },
  ];

  const handleLogout = () => {
    Alert.alert(i18n.t('profile.screen.logout_title'), i18n.t('profile.screen.logout_message'), [
      { text: i18n.t('common.cancel'), style: "cancel" },
      { text: i18n.t('profile.screen.logout_title'), style: "destructive", onPress: () => {
        logout();
      }}
    ]);
  };

  return (
    <View style={styles.container}>
      <AppBackground variant="welcome" />
      <SafeAreaView style={{ flex: 1 }}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <ProfileHeader
            user={user}
            pickImage={() => setIsAvatarModalVisible(true)}
            isUploading={isUploading}
            navigation={navigation}
          />
          <BusinessBanner />
          <RewardsSection user={user} />
          <MenuSection title={i18n.t('profile.screen.account')} items={ACCOUNT_ITEMS} navigation={navigation} />
          <MenuSection title={i18n.t('profile.screen.preferences')} items={PREFERENCE_ITEMS} navigation={navigation} />
          
          <TouchableOpacity style={[styles.logoutBtn, { borderColor: isDark ? 'rgba(239,68,68,0.25)' : '#FEE2E2', backgroundColor: isDark ? 'rgba(239,68,68,0.08)' : 'transparent' }]} onPress={handleLogout}>
            <LogOut size={20} color="#EF4444" /><Text style={styles.logoutText}>{i18n.t('profile.screen.logout')}</Text>
          </TouchableOpacity>

          <Text style={[styles.versionText, { color: colors.muted }]}>{i18n.t('profile.screen.version', { version: '1.0.8' })}</Text>
        </ScrollView>
        <AvatarPickerModal
          visible={isAvatarModalVisible}
          role={user?.role}
          gender={user?.gender}
          isSaving={isUploading}
          onClose={() => setIsAvatarModalVisible(false)}
          onPickPhoto={pickImage}
          onSelectAvatar={selectDefaultAvatar}
        />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  logoutBtn: { alignItems: 'center', borderColor: '#FEE2E2', borderRadius: 24, borderWidth: 1, flexDirection: 'row', gap: 12, justifyContent: 'center', marginTop: 8, padding: 18 },
  logoutText: { color: '#EF4444', fontSize: 16, fontWeight: '700' },
  scrollContent: { padding: 24, paddingBottom: 50 },
  versionText: { color: '#9CA3AF', fontSize: 12, fontWeight: '500', marginTop: 32, textAlign: 'center' },
});







import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Image,
  Dimensions,
  ActivityIndicator,
  Platform,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, { 
  FadeInDown, 
  FadeInUp,
  Layout,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring
} from 'react-native-reanimated';
import { 
  User as UserIcon, 
  Mail, 
  Phone, 
  ShieldCheck, 
  Truck, 
  FileText, 
  Bell, 
  HelpCircle, 
  LogOut, 
  Camera,
  ChevronRight,
  MapPin,
  Settings,
  CreditCard,
  Info
} from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { AvatarPickerModal } from '../../profile/components/AvatarPickerModal';
import {
  saveProfileAvatarUrl,
  uploadProfilePhoto,
} from '../../../core/utils/profile-avatar';

const { width } = Dimensions.get('window');

export const LivreurProfileScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const { user, logout, syncUserWithSupabase } = useAuthStore();
  const [isUploading, setIsUploading] = useState(false);
  const [isAvatarModalVisible, setIsAvatarModalVisible] = useState(false);
  const localAvatar = require('../../../../assets/images/logo.png');

  const handleLogout = () => {
    Alert.alert(
      "Déconnexion",
      "Voulez-vous vraiment vous déconnecter ?",
      [
        { text: "Annuler", style: "cancel" },
        { 
          text: "Déconnexion", 
          style: "destructive", 
          onPress: () => {
            logout();
            // navigation.replace('Login'); // Depend on navigator setup
          }
        }
      ]
    );
  };

  const handlePickImage = async () => {
    if (!user?.id) return;

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== 'granted') {
      Alert.alert('Permission requise', 'Autorisez accès galerie pour modifier photo.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (result.canceled) {
      return;
    }

    setIsUploading(true);
    try {
      const asset = result.assets[0];
      const uploadedUrl = await uploadProfilePhoto(user.id, asset.uri);
      await saveProfileAvatarUrl(user.id, uploadedUrl);
      await syncUserWithSupabase();
      setIsAvatarModalVisible(false);
      Alert.alert('Photo mise à jour', 'Nouvel avatar enregistré.');
    } catch (error) {
      console.error('[LivreurProfileScreen] Avatar upload error:', error);
      Alert.alert('Erreur', 'Mise à jour avatar impossible.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSelectDefaultAvatar = async (avatarUrl: string) => {
    if (!user?.id) return;

    setIsUploading(true);
    try {
      await saveProfileAvatarUrl(user.id, avatarUrl);
      await syncUserWithSupabase();
      setIsAvatarModalVisible(false);
      Alert.alert('Photo mise à jour', 'Nouvel avatar enregistré.');
    } catch (error) {
      console.error('[LivreurProfileScreen] Avatar selection error:', error);
      Alert.alert('Erreur', 'Mise à jour avatar impossible.');
    } finally {
      setIsUploading(false);
    }
  };

  const sections: Array<{
    title: string;
    items: Array<{
      label: string;
      value?: string;
      icon: any;
      verified?: boolean;
      route?: string;
    }>;
  }> = [
    { 
      title: 'VÉHICULE & ÉQUIPEMENT', 
      items: [
        { label: 'Type de véhicule', value: 'Moto (Honda)', icon: Truck },
        { label: 'Immatriculation', value: 'AB-1234-RB', icon: CreditCard },
      ]
    },
    { 
      title: 'DOCUMENTS & VÉRIFICATION', 
      items: [
        { label: 'Permis de conduire', value: 'Vérifié', icon: FileText, verified: true },
        { label: 'Assurance véhicule', value: 'Vérifié', icon: ShieldCheck, verified: true },
        { label: 'Pièce d\'identité', value: 'Vérifié', icon: UserIcon, verified: true },
      ]
    },
    { 
      title: 'PRÉFÉRENCES', 
      items: [
        { label: 'Notifications', icon: Bell, route: 'LivreurNotifications' },
        { label: 'Centre d\'aide', icon: HelpCircle, route: 'LivreurSupport' },
        { label: 'À propos de nous', icon: Info, route: 'LivreurSupport' },
      ]
    }
  ];

  return (
    <View style={styles.container}>
      <AppBackground />
      
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          {/* Profile Header */}
          <View style={styles.header}>
            <Animated.View entering={FadeInUp.duration(800).springify()} style={styles.avatarWrapper}>
              <View style={[styles.avatarBorder, { borderColor: colors.primary }]}>
                <Image 
                  source={user?.avatarUrl ? { uri: user.avatarUrl } : localAvatar}
                  style={styles.avatar} 
                />
              </View>
              <TouchableOpacity
                style={[styles.cameraBtn, { backgroundColor: colors.primary }]}
                onPress={() => setIsAvatarModalVisible(true)}
                disabled={isUploading}
              >
                {isUploading ? <ActivityIndicator size="small" color="white" /> : <Camera size={18} color="white" />}
              </TouchableOpacity>
            </Animated.View>
            
            <Animated.View entering={FadeInDown.delay(200).duration(800)} style={styles.userInfo}>
              <Text style={[styles.userName, { color: colors.text }]}>{user?.name || 'Livreur'}</Text>
              <View style={styles.locRow}>
                <MapPin size={12} color={colors.muted} />
                <Text style={[styles.userEmail, { color: colors.muted }]}>Parakou, Bénin</Text>
              </View>
              <View style={[styles.verifiedBadge, { backgroundColor: colors.primary + '15' }]}>
                <ShieldCheck size={12} color={colors.primary} />
                <Text style={[styles.verifiedText, { color: colors.primary }]}>LIVREUR CERTIFIÉ</Text>
              </View>
            </Animated.View>
          </View>

          {/* Sections */}
          {sections.map((section, sIdx) => (
            <View key={sIdx} style={styles.section}>
              <Text style={[styles.sectionTitle, { color: colors.muted }]}>{section.title}</Text>
              <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={styles.sectionCard}>
                {section.items.map((item, iIdx) => {
                  const Icon = item.icon;
                  return (
                    <TouchableOpacity 
                      key={iIdx} 
                      style={[
                        styles.item, 
                        iIdx < section.items.length - 1 && { borderBottomWidth: 1, borderBottomColor: 'rgba(155,161,166,0.05)' }
                      ]}
                      onPress={() => item.route && (navigation as any).navigate(item.route)}
                    >
                      <View style={[styles.itemIcon, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }]}>
                        <Icon size={20} color={colors.primary} />
                      </View>
                      <View style={styles.itemContent}>
                        <Text style={[styles.itemLabel, { color: colors.text }]}>{item.label}</Text>
                        {item.value && (
                          <View style={styles.valueRow}>
                            {item.verified && <ShieldCheck size={10} color="#34C759" />}
                            <Text style={[styles.itemValue, { color: item.verified ? '#34C759' : colors.muted }]}>
                              {item.value}
                            </Text>
                          </View>
                        )}
                      </View>
                      {item.route && <ChevronRight size={18} color={colors.muted} />}
                    </TouchableOpacity>
                  );
                })}
              </BlurView>
            </View>
          ))}

          {/* Logout Button */}
          <TouchableOpacity 
            style={[styles.logoutBtn, { backgroundColor: isDark ? 'rgba(239, 68, 68, 0.1)' : 'rgba(239, 68, 68, 0.05)' }]}
            onPress={handleLogout}
          >
            <LogOut size={22} color="#EF4444" />
            <Text style={styles.logoutText}>Se déconnecter</Text>
          </TouchableOpacity>

          <Text style={[styles.versionText, { color: colors.muted }]}>
            OM Express v2.4.0 • Build 2024
          </Text>

        </ScrollView>
        <AvatarPickerModal
          visible={isAvatarModalVisible}
          role={user?.role}
          gender={user?.gender}
          isSaving={isUploading}
          onClose={() => setIsAvatarModalVisible(false)}
          onPickPhoto={handlePickImage}
          onSelectAvatar={handleSelectDefaultAvatar}
        />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 100,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
    marginTop: 20,
  },
  avatarWrapper: {
    position: 'relative',
    marginBottom: 20,
  },
  avatarBorder: {
    width: 120,
    height: 120,
    borderRadius: 44,
    borderWidth: 3,
    padding: 4,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    width: '100%',
    height: '100%',
    borderRadius: 38,
  },
  cameraBtn: {
    position: 'absolute',
    bottom: -5,
    right: -5,
    width: 40,
    height: 40,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#FFF',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  userInfo: {
    alignItems: 'center',
  },
  userName: {
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  locRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
  },
  userEmail: {
    fontSize: 14,
    fontWeight: '600',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
  },
  verifiedText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.2,
    marginBottom: 16,
    marginLeft: 8,
  },
  sectionCard: {
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(155,161,166,0.1)',
  },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 20,
  },
  itemIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  itemContent: {
    flex: 1,
    marginLeft: 16,
  },
  itemLabel: {
    fontSize: 15,
    fontWeight: '800',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  itemValue: {
    fontSize: 12,
    fontWeight: '600',
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    borderRadius: 24,
    gap: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.1)',
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '800',
  },
  versionText: {
    textAlign: 'center',
    fontSize: 11,
    fontWeight: '700',
    marginTop: 40,
    opacity: 0.5,
    letterSpacing: 0.5,
  },
});





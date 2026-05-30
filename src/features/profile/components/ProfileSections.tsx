import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet, ActivityIndicator, Share, Linking, Alert } from 'react-native';
import { Camera, Building2, Wallet, Share2, ChevronRight } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../../core/theme/ThemeContext';
const localAvatar = require('../../../../assets/images/logo.png');

// 1. Profile Header
export const ProfileHeader = ({ user, pickImage, isUploading, navigation }: any) => {
  const { colors, isDark } = useTheme();

  return (
    <Animated.View entering={FadeInDown.duration(600).springify()} style={styles.profileHeader}>
      <TouchableOpacity style={styles.avatarContainer} onPress={pickImage} disabled={isUploading}>
        <Image
          source={user?.avatarUrl ? { uri: user.avatarUrl } : localAvatar}
          style={[styles.avatar, isUploading && { opacity: 0.6 }]}
        />
        <View style={[styles.editBadge, { backgroundColor: colors.primary, borderColor: isDark ? colors.card : '#FFFFFF' }]}>
          {isUploading ? <ActivityIndicator size="small" color="#FFF" /> : <Camera size={14} color="#FFF" />}
        </View>
      </TouchableOpacity>
      <Text style={[styles.userName, { color: colors.text }]}>{user?.name || 'Utilisateur'}</Text>
      <Text style={[styles.userEmail, { color: colors.muted }]}>{user?.email || 'user@example.com'}</Text>
      <TouchableOpacity
        style={[styles.editProfileBtn, { borderColor: colors.border, backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#FFFFFF' }]}
        onPress={() => navigation.navigate('EditProfile')}
      >
        <Text style={[styles.editProfileText, { color: colors.text }]}>Modifier le profil</Text>
      </TouchableOpacity>
    </Animated.View>
  );
};

// 2. Business Banner
export const BusinessBanner = () => {
  const { isDark } = useTheme();

  return (
    <TouchableOpacity
      style={[styles.businessBanner, { backgroundColor: isDark ? '#1F2937' : '#1E1B4B' }]}
      onPress={() => Linking.openURL('mailto:enterprise@om-express.com?subject=Activation%20compte%20entreprise')}
    >
      <View style={styles.businessContent}>
        <Text style={styles.businessTitle}>Passer en mode Entreprise</Text>
        <Text style={styles.businessDesc}>Tarifs préférentiels et facturation groupée.</Text>
      </View>
      <Building2 size={32} color="rgba(255,255,255,0.2)" />
    </TouchableOpacity>
  );
};

// 3. Rewards Section
export const RewardsSection = ({ user }: any) => {
  const { colors, isDark } = useTheme();

  return (
    <Animated.View entering={FadeInDown.delay(100).duration(600).springify()} style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.muted }]}>Parrainage & Récompenses</Text>
      <View style={[styles.rewardsCard, { backgroundColor: isDark ? colors.card : '#F9FAFB' }]}>
        <View style={styles.rewardsHeader}>
          <View style={[styles.balanceIcon, { backgroundColor: isDark ? 'rgba(255,140,51,0.12)' : '#FFF7ED' }]}>
            <Wallet size={24} color={colors.primary} />
          </View>
          <View style={styles.balanceInfo}>
            <Text style={[styles.balanceLabel, { color: colors.muted }]}>Solde Récompenses</Text>
            <Text style={[styles.balanceValue, { color: colors.primary }]}>{user?.balance || 0} XOF</Text>
          </View>
        </View>
        <View style={styles.referralBox}>
          <Text style={[styles.referralText, { color: isDark ? '#CBD5E1' : '#4B5563' }]}>Gagnez 500 XOF pour chaque parrainage.</Text>
          <View
            style={[
              styles.codeContainer,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#FFFFFF',
                borderColor: colors.border,
              },
            ]}
          >
            <View>
              <Text style={[styles.codeLabel, { color: '#9CA3AF' }]}>Code unique :</Text>
              <Text style={[styles.codeText, { color: colors.text }]}>{user?.displayId || 'REF-882'}</Text>
            </View>
            <TouchableOpacity
              style={[styles.shareButton, { backgroundColor: colors.primary }]}
              onPress={() => Share.share({ message: `Inscris-toi avec mon code ${user?.displayId || 'REF-882'}` })}
            >
              <Share2 size={16} color="#FFF" />
              <Text style={styles.shareButtonText}>Partager</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Animated.View>
  );
};

// 4. Menu Section
export const MenuSection = ({ title, items, navigation }: any) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: colors.muted }]}>{title}</Text>
      <View style={[styles.menuCard, { backgroundColor: isDark ? colors.card : '#F9FAFB' }]}>
        {items.map((item: any, idx: number) => {
          const Icon = item.icon;
          return (
            <TouchableOpacity
              key={item.id}
              style={[styles.menuItem, idx !== items.length - 1 && [styles.borderBottom, { borderBottomColor: colors.border }]]}
              onPress={() => item.route ? navigation.navigate(item.route) : item.onPress ? item.onPress() : navigation.navigate('Support')}
            >
              <View style={[styles.menuIcon, { backgroundColor: isDark ? 'rgba(255,255,255,0.04)' : '#FFFFFF' }]}>
                <Icon size={20} color={colors.primary} />
              </View>
              <Text style={[styles.menuText, { color: colors.text }]}>{item.title}</Text>
              {item.rightContent ? item.rightContent : <ChevronRight size={18} color="#D1D5DB" />}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  avatar: { borderRadius: 50, height: 100, width: 100 },
  avatarContainer: { marginBottom: 16, position: 'relative' },
  balanceIcon: { alignItems: 'center', borderRadius: 26, height: 52, justifyContent: 'center', marginRight: 16, width: 52 },
  balanceInfo: { flex: 1 },
  balanceLabel: { color: '#6B7280', fontSize: 12, fontWeight: '700', letterSpacing: 0.5, textTransform: 'uppercase' },
  balanceValue: { fontSize: 24, fontWeight: '800', marginTop: 2 },
  borderBottom: { borderBottomColor: '#F3F4F6', borderBottomWidth: 1 },
  businessBanner: { alignItems: 'center', borderRadius: 28, flexDirection: 'row', marginBottom: 32, padding: 24 },
  businessContent: { flex: 1 },
  businessDesc: { color: 'rgba(255,255,255,0.7)', fontSize: 12, lineHeight: 18, marginTop: 4 },
  businessTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  codeContainer: { alignItems: 'center', borderRadius: 22, borderWidth: 1, flexDirection: 'row', justifyContent: 'space-between', padding: 16 },
  codeLabel: { color: '#9CA3AF', fontSize: 10, fontWeight: '800', textTransform: 'uppercase' },
  codeText: { fontSize: 18, fontWeight: '800', letterSpacing: 1, marginTop: 2 },
  editBadge: { alignItems: 'center', borderRadius: 16, borderWidth: 3, bottom: 0, height: 32, justifyContent: 'center', position: 'absolute', right: 0, width: 32 },
  editProfileBtn: { borderRadius: 20, borderWidth: 1, marginTop: 16, paddingHorizontal: 24, paddingVertical: 10 },
  editProfileText: { fontSize: 14, fontWeight: '700' },
  menuCard: { borderRadius: 28, padding: 8 },
  menuIcon: { alignItems: 'center', borderRadius: 12, height: 40, justifyContent: 'center', marginRight: 16, width: 40 },
  menuItem: { alignItems: 'center', flexDirection: 'row', padding: 14 },
  menuText: { flex: 1, fontSize: 15, fontWeight: '600' },
  profileHeader: { alignItems: 'center', marginBottom: 30, marginTop: 10 },
  referralBox: { marginTop: 20 },
  referralText: { fontSize: 14, lineHeight: 22, marginBottom: 20 },
  rewardsCard: { borderRadius: 32, padding: 24 },
  rewardsHeader: { alignItems: 'center', flexDirection: 'row', marginBottom: 20 },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 12, fontWeight: '800', letterSpacing: 1.2, marginBottom: 12, marginLeft: 4, textTransform: 'uppercase' },
  shareButton: { alignItems: 'center', borderRadius: 14, flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 10 },
  shareButtonText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
  userEmail: { color: '#6B7280', fontSize: 14, marginTop: 4 },
  userName: { fontSize: 24, fontWeight: '800' },
});

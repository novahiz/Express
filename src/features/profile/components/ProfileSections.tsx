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
  profileHeader: { alignItems: 'center', marginBottom: 30, marginTop: 10 },
  avatarContainer: { position: 'relative', marginBottom: 16 },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  editBadge: { position: 'absolute', bottom: 0, right: 0, width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', borderWidth: 3 },
  userName: { fontSize: 24, fontWeight: '800' },
  userEmail: { fontSize: 14, color: '#6B7280', marginTop: 4 },
  editProfileBtn: { marginTop: 16, paddingVertical: 10, paddingHorizontal: 24, borderRadius: 20, borderWidth: 1 },
  editProfileText: { fontSize: 14, fontWeight: '700' },
  businessBanner: { flexDirection: 'row', alignItems: 'center', padding: 24, borderRadius: 28, marginBottom: 32 },
  businessContent: { flex: 1 },
  businessTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '700' },
  businessDesc: { color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 4, lineHeight: 18 },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 12, fontWeight: '800', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 12, marginLeft: 4 },
  menuCard: { borderRadius: 28, padding: 8 },
  menuItem: { flexDirection: 'row', alignItems: 'center', padding: 14 },
  borderBottom: { borderBottomColor: '#F3F4F6', borderBottomWidth: 1 },
  menuIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  menuText: { flex: 1, fontSize: 15, fontWeight: '600' },
  rewardsCard: { borderRadius: 32, padding: 24 },
  rewardsHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20 },
  balanceIcon: { width: 52, height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  balanceInfo: { flex: 1 },
  balanceLabel: { fontSize: 12, color: '#6B7280', fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5 },
  balanceValue: { fontSize: 24, fontWeight: '800', marginTop: 2 },
  referralBox: { marginTop: 20 },
  referralText: { fontSize: 14, lineHeight: 22, marginBottom: 20 },
  codeContainer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderRadius: 22, borderWidth: 1 },
  codeLabel: { fontSize: 10, color: '#9CA3AF', fontWeight: '800', textTransform: 'uppercase' },
  codeText: { fontSize: 18, fontWeight: '800', letterSpacing: 1, marginTop: 2 },
  shareButton: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 16, borderRadius: 14, gap: 8 },
  shareButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },
});

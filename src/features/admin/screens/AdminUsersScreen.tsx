import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Alert, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, { FadeInUp, FadeInDown, Layout } from 'react-native-reanimated';
import { Users, Search, UserPlus, MapPin, Star, Trash2, ChevronLeft, Shield, Bike, Activity, Phone } from 'lucide-react-native';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useAdminStore } from '../../../core/store/use-admin-store';
import { AppTextInput } from '../../../core/components/ui/AppTextInput';

type UserRole = 'manager' | 'agent';

export const AdminUsersScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const adminId = useAuthStore((state) => state.user?.id);
  const { users, hydrateAdminData, revokeUserAccess } = useAdminStore();
  const [activeTab, setActiveTab] = useState<UserRole>('manager');
  const [searchQuery, setSearchQuery] = useState('');
  const localAvatar = require('../../../../assets/images/logo.png');

  useEffect(() => {
    if (adminId) {
      hydrateAdminData(adminId);
    }
  }, [adminId, hydrateAdminData]);

  const normalizedUsers = useMemo(
    () =>
      users
        .filter((user) => (activeTab === 'manager' ? user.user_type === 'manager' : ['agent', 'driver', 'livreur'].includes(user.user_type)))
        .filter((user) => {
          const query = searchQuery.toLowerCase();
          return (user.full_name || '').toLowerCase().includes(query) || (user.city || '').toLowerCase().includes(query);
        }),
    [activeTab, searchQuery, users]
  );

  const stats = {
    totalManagers: users.filter((user) => user.user_type === 'manager').length,
    totalAgents: users.filter((user) => ['agent', 'driver', 'livreur'].includes(user.user_type)).length,
    onlineCount: users.filter((user) => user.is_online).length,
  };

  const handleDelete = (id: string, name: string) => {
    if (!adminId) return;
    Alert.alert('SUPPRESSION DÉFINITIVE', `Révoquer accès ${name} ?`, [
      { text: 'Annuler', style: 'cancel' },
      {
        text: "Révoquer l'Accès",
        style: 'destructive',
        onPress: async () => {
          await revokeUserAccess(adminId, id);
        },
      },
    ]);
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
              <ChevronLeft size={24} color={colors.text} />
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { color: colors.text }]}>Gestion flotte</Text>
            <TouchableOpacity onPress={() => (navigation as any).navigate('CreateUser')} style={[styles.addIconBtn, { backgroundColor: colors.primary }]}>
              <UserPlus size={20} color="white" />
            </TouchableOpacity>
          </View>

          <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={styles.searchWrapper}>
            <Search size={18} color={colors.muted} />
            <AppTextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder="Rechercher nom ou zone"
              placeholderTextColor={colors.muted}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </BlurView>
        </View>

        <Animated.View entering={FadeInDown.delay(200)} style={styles.statsBar}>
          <View style={styles.statItem}>
            <Shield size={14} color={colors.primary} />
            <Text style={[styles.statValue, { color: colors.text }]}>{stats.totalManagers}</Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>MANAGERS</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Bike size={14} color="#6366F1" />
            <Text style={[styles.statValue, { color: colors.text }]}>{stats.totalAgents}</Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>LIVREURS</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Activity size={14} color="#34C759" />
            <Text style={[styles.statValue, { color: colors.text }]}>{stats.onlineCount}</Text>
            <Text style={[styles.statLabel, { color: colors.muted }]}>EN LIGNE</Text>
          </View>
        </Animated.View>

        <View style={styles.tabContainer}>
          {(['manager', 'agent'] as UserRole[]).map((tab) => (
            <TouchableOpacity key={tab} style={[styles.tab, activeTab === tab ? { backgroundColor: colors.primary } : { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} onPress={() => setActiveTab(tab)}>
              <Text style={[styles.tabText, { color: activeTab === tab ? '#FFF' : colors.muted }]}>{tab === 'manager' ? 'Managers Hub' : 'Flotte Livreurs'}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {normalizedUsers.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Users size={48} color={colors.muted} />
              <Text style={[styles.emptyText, { color: colors.muted }]}>Aucun utilisateur trouvé</Text>
            </View>
          ) : (
            normalizedUsers.map((user, index) => (
              <Animated.View key={user.id} layout={Layout.springify()} entering={FadeInUp.delay(index * 100)}>
                <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={[styles.userCard, themedCard(isDark)]}>
                  <View style={styles.avatarContainer}>
                    <Image source={user.avatar_url ? { uri: user.avatar_url } : localAvatar} style={styles.avatar} />
                    <View style={[styles.statusIndicator, { backgroundColor: user.is_online ? '#34C759' : '#888' }]} />
                  </View>

                  <View style={styles.userInfo}>
                    <View style={styles.userMainRow}>
                      <Text style={[styles.userName, { color: colors.text }]}>{user.full_name}</Text>
                      <View style={[styles.roleBadge, { backgroundColor: activeTab === 'manager' ? colors.primary + '15' : '#6366F115' }]}>
                        <Text style={[styles.roleText, { color: activeTab === 'manager' ? colors.primary : '#6366F1' }]}>{activeTab === 'manager' ? 'MANAGER' : 'AGENT'}</Text>
                      </View>
                    </View>

                    <View style={styles.metaRow}>
                      <MapPin size={12} color={colors.muted} />
                      <Text style={[styles.metaText, { color: colors.muted }]}>{user.city || 'Hub non défini'}</Text>
                      <View style={styles.metaDivider} />
                      <Phone size={12} color={colors.muted} />
                      <Text style={[styles.metaText, { color: colors.muted }]}>{(user.phone || 'N/A').slice(-8)}</Text>
                    </View>

                    {activeTab === 'agent' ? (
                      <View style={styles.ratingRow}>
                        <Star size={12} color="#FFCC00" fill="#FFCC00" />
                        <Text style={[styles.ratingText, { color: colors.text }]}>{Number(user.rating || 5).toFixed(1)} • {user.account_status || 'active'}</Text>
                      </View>
                    ) : null}
                  </View>

                  <TouchableOpacity style={[styles.deleteBtn, { backgroundColor: '#EF444415' }]} onPress={() => handleDelete(user.id, user.full_name)}>
                    <Trash2 size={18} color="#EF4444" />
                  </TouchableOpacity>
                </BlurView>
              </Animated.View>
            ))
          )}

          <TouchableOpacity style={[styles.addFullBtn, { backgroundColor: colors.primary }]} onPress={() => (navigation as any).navigate('CreateUser')}>
            <UserPlus size={22} color="white" />
            <Text style={styles.addFullBtnText}>Créer {activeTab === 'manager' ? 'manager' : 'livreur'}</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const themedCard = (isDark: boolean) => ({
  borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
  backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.6)',
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { padding: 20, paddingBottom: 15 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerTitle: { fontSize: 18, fontWeight: '900', letterSpacing: -0.5 },
  backBtn: { width: 44, height: 44, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  addIconBtn: { width: 44, height: 44, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  searchWrapper: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 56, borderRadius: 20, gap: 12, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(155,161,166,0.05)' },
  searchInput: { flex: 1, fontSize: 15, fontWeight: '600' },
  statsBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingVertical: 15, marginHorizontal: 20, borderRadius: 20, backgroundColor: 'rgba(155,161,166,0.05)', marginBottom: 20 },
  statItem: { alignItems: 'center', gap: 2 },
  statValue: { fontSize: 16, fontWeight: '900' },
  statLabel: { fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  statDivider: { width: 1, height: 20, backgroundColor: 'rgba(155,161,166,0.1)' },
  tabContainer: { flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 20 },
  tab: { paddingHorizontal: 20, paddingVertical: 12, borderRadius: 15 },
  tabText: { fontSize: 13, fontWeight: '800' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  userCard: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 28, marginBottom: 12, borderWidth: 1, overflow: 'hidden' },
  avatarContainer: { position: 'relative' },
  avatar: { width: 56, height: 56, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.05)' },
  statusIndicator: { position: 'absolute', bottom: -2, right: -2, width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: '#FFF' },
  userInfo: { flex: 1, marginLeft: 15, gap: 4 },
  userMainRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  userName: { fontSize: 16, fontWeight: '800', letterSpacing: -0.3 },
  roleBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  roleText: { fontSize: 9, fontWeight: '900', letterSpacing: 0.5 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  metaText: { fontSize: 12, fontWeight: '600' },
  metaDivider: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: 'rgba(155,161,166,0.3)', marginHorizontal: 2 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  ratingText: { fontSize: 11, fontWeight: '700' },
  deleteBtn: { width: 44, height: 44, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  addFullBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 64, borderRadius: 24, marginTop: 24, gap: 12 },
  addFullBtnText: { color: 'white', fontSize: 15, fontWeight: '900' },
  emptyContainer: { padding: 60, alignItems: 'center', justifyContent: 'center', gap: 15 },
  emptyText: { fontSize: 14, fontWeight: '700' },
});

import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, Image, Alert, ActionSheetIOS, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Star, MoreVertical, Bike, CheckCircle2, XCircle, PauseCircle, ChevronLeft, Search } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useManagerStore } from '../../../core/store/use-manager-store';

export const LivreursScreen: React.FC = () => {
  const navigation = useNavigation();
  const { colors, isDark } = useTheme();
  const managerId = useAuthStore((state) => state.user?.id);
  const { agents, hydrateManagerData, updateAgentStatus, isLoading } = useManagerStore();
  const [activeOnly, setActiveOnly] = useState(false);
  const localAvatar = require('../../../../assets/images/logo.png');

  useEffect(() => {
    if (managerId) {
      hydrateManagerData(managerId);
    }
  }, [managerId, hydrateManagerData]);

  const visibleAgents = useMemo(
    () => (activeOnly ? agents.filter((agent) => ['active', 'busy'].includes(agent.account_status)) : agents),
    [activeOnly, agents]
  );

  const handleStatusChange = (agentId: string) => {
    const applyStatus = async (status: 'active' | 'suspended' | 'offline') => {
      if (!managerId) return;
      await updateAgentStatus(managerId, agentId, status);
      Alert.alert('Succès', 'Statut livreur mis à jour.');
    };

    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        {
          options: ['Activer', 'Suspendre', 'Désactiver', 'Annuler'],
          cancelButtonIndex: 3,
          destructiveButtonIndex: 2,
          title: 'Gérer livreur',
        },
        (index) => {
          if (index === 0) applyStatus('active');
          if (index === 1) applyStatus('suspended');
          if (index === 2) applyStatus('offline');
        }
      );
      return;
    }

    Alert.alert('Gérer livreur', 'Choisir action', [
      { text: 'Activer', onPress: () => applyStatus('active') },
      { text: 'Suspendre', onPress: () => applyStatus('suspended') },
      { text: 'Désactiver', onPress: () => applyStatus('offline'), style: 'destructive' },
      { text: 'Annuler', style: 'cancel' },
    ]);
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'active':
        return { color: '#34C759', label: 'Disponible', icon: CheckCircle2 };
      case 'busy':
        return { color: '#EA580C', label: 'En course', icon: Bike };
      case 'suspended':
        return { color: '#EF4444', label: 'Suspendu', icon: PauseCircle };
      default:
        return { color: '#6B7280', label: 'Hors ligne', icon: XCircle };
    }
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>Gestion livreurs</Text>
          <TouchableOpacity style={[styles.searchBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} onPress={() => setActiveOnly((value) => !value)}>
            <Search size={20} color={activeOnly ? colors.primary : colors.text} />
          </TouchableOpacity>
        </View>

        {isLoading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="large" color={colors.primary} />
          </View>
        ) : null}

        <FlatList
          data={visibleAgents}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <Animated.View entering={FadeInUp.duration(600).springify()}>
              <Text style={[styles.listHeaderTitle, { color: colors.text }]}>{visibleAgents.length} livreurs supervisés</Text>
            </Animated.View>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={[styles.emptyText, { color: colors.muted }]}>Aucun livreur rattaché</Text>
            </View>
          }
          renderItem={({ item, index }) => {
            const statusInfo = getStatusInfo(item.account_status);
            const StatusIcon = statusInfo.icon;
            return (
              <Animated.View entering={FadeInDown.delay(index * 100).duration(800).springify()}>
                <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={[styles.agentCard, themedCard(isDark)]}>
                  <View style={styles.cardHeader}>
                    <View style={styles.agentInfoMain}>
                      <View style={styles.avatarWrapper}>
                        <Image source={item.avatar_url ? { uri: item.avatar_url } : localAvatar} style={[styles.avatar, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F0F0F0' }]} />
                        <View style={[styles.statusDot, { backgroundColor: statusInfo.color, borderColor: isDark ? colors.card : '#FFF' }]} />
                      </View>
                      <View style={styles.nameContainer}>
                        <Text style={[styles.agentName, { color: colors.text }]}>{item.full_name}</Text>
                        <Text style={[styles.agentId, { color: colors.muted }]}>ID: {item.id.slice(0, 8).toUpperCase()}</Text>
                      </View>
                    </View>
                    <TouchableOpacity style={[styles.moreBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} onPress={() => handleStatusChange(item.id)}>
                      <MoreVertical size={20} color={colors.text} />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.cardStats}>
                    <View style={styles.statBox}>
                      <Text style={[styles.statLabel, { color: colors.muted }]}>Livraisons</Text>
                      <Text style={[styles.statValue, { color: colors.text }]}>{item.orders_count}</Text>
                    </View>
                    <View style={[styles.statDivider, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} />
                    <View style={styles.statBox}>
                      <Text style={[styles.statLabel, { color: colors.muted }]}>Note</Text>
                      <View style={styles.ratingRow}>
                        <Star size={14} color="#FFD700" fill="#FFD700" />
                        <Text style={[styles.statValue, { color: colors.text }]}>{Number(item.rating || 5).toFixed(1)}</Text>
                      </View>
                    </View>
                    <View style={[styles.statDivider, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} />
                    <View style={styles.statBox}>
                      <Text style={[styles.statLabel, { color: colors.muted }]}>Véhicule</Text>
                      <Text style={[styles.statValue, { color: colors.text }]}>{item.vehicle_type || 'Moto'}</Text>
                    </View>
                  </View>

                  <View style={[styles.cardFooter, { borderTopColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
                    <View style={[styles.statusBadge, { backgroundColor: statusInfo.color + '20' }]}>
                      <StatusIcon size={14} color={statusInfo.color} />
                      <Text style={[styles.statusLabelText, { color: statusInfo.color }]}>{statusInfo.label}</Text>
                    </View>
                    <Text style={[styles.phoneText, { color: colors.muted }]}>{item.phone || 'Téléphone indisponible'}</Text>
                  </View>
                </BlurView>
              </Animated.View>
            );
          }}
        />
      </SafeAreaView>
    </View>
  );
};

const themedCard = (isDark: boolean) => ({
  borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
  backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.4)',
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15 },
  backBtn: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  searchBtn: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
  listContent: { padding: 20, paddingBottom: 100 },
  listHeaderTitle: { fontSize: 14, fontWeight: '800', letterSpacing: 1, opacity: 0.5, marginBottom: 20, textTransform: 'uppercase' },
  agentCard: { borderRadius: 32, padding: 20, marginBottom: 16, borderWidth: 1, overflow: 'hidden' },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 },
  agentInfoMain: { flexDirection: 'row', alignItems: 'center', gap: 15 },
  avatarWrapper: { position: 'relative' },
  avatar: { width: 56, height: 56, borderRadius: 20 },
  statusDot: { position: 'absolute', bottom: -2, right: -2, width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  nameContainer: { gap: 2 },
  agentName: { fontSize: 17, fontWeight: '900' },
  agentId: { fontSize: 12, fontWeight: '700' },
  moreBtn: { width: 36, height: 36, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  cardStats: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  statBox: { flex: 1, alignItems: 'center', gap: 4 },
  statLabel: { fontSize: 11, fontWeight: '700', textTransform: 'uppercase' },
  statValue: { fontSize: 15, fontWeight: '900' },
  statDivider: { width: 1, height: 24 },
  ratingRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTopWidth: 1 },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10, gap: 6 },
  statusLabelText: { fontSize: 12, fontWeight: '900' },
  phoneText: { fontSize: 12, fontWeight: '600' },
  loadingState: { ...StyleSheet.absoluteFillObject, zIndex: 10, justifyContent: 'center', alignItems: 'center' },
  emptyState: { padding: 40, alignItems: 'center' },
  emptyText: { fontSize: 15, fontWeight: '600' },
});

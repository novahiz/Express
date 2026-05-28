import React from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInRight, Layout } from 'react-native-reanimated';
import { ArrowLeft, Bell, CheckCheck, Package, CreditCard, ShieldCheck, Clock } from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useAgentStore } from '../../../core/store/use-agent-store';

export const LivreurNotificationsScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const { user } = useAuthStore();
  const notifications = useAgentStore((state) => state.notifications);
  const hydrateAgentData = useAgentStore((state) => state.hydrateAgentData);
  const markAllNotificationsRead = useAgentStore((state) => state.markAllNotificationsRead);

  React.useEffect(() => {
    if (user?.id) {
      hydrateAgentData(user.id);
    }
  }, [hydrateAgentData, user?.id]);

  const getIcon = (type: string) => {
    if (type === 'payment') return CreditCard;
    if (type === 'system') return ShieldCheck;
    return Package;
  };

  const getNotifColor = (type: string) => {
    if (type === 'payment') return '#34C759';
    if (type === 'system') return '#6366F1';
    return colors.primary;
  };

  const renderItem = ({ item, index }: { item: any; index: number }) => {
    const Icon = getIcon(item.type);
    const color = getNotifColor(item.type);

    return (
      <Animated.View entering={FadeInRight.delay(index * 100).springify()} layout={Layout.springify()}>
        <TouchableOpacity
          style={[
            styles.notifCard,
            { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.7)' },
            !item.is_read && { borderColor: color + '40', borderWidth: 1.5 },
          ]}
        >
          <View style={[styles.iconBox, { backgroundColor: color + '15' }]}>
            <Icon size={20} color={color} />
          </View>

          <View style={styles.infoBox}>
            <View style={styles.notifHeader}>
              <Text style={[styles.title, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
              <View style={styles.timeRow}>
                <Clock size={10} color={colors.muted} />
                <Text style={[styles.time, { color: colors.muted }]}>{new Date(item.created_at || Date.now()).toLocaleString()}</Text>
              </View>
            </View>
            <Text style={[styles.body, { color: colors.muted }]} numberOfLines={2}>{item.body}</Text>
            {!item.is_read && <View style={[styles.unreadDot, { backgroundColor: color }]} />}
          </View>
        </TouchableOpacity>
      </Animated.View>
    );
  };

  return (
    <View style={styles.container}>
      <AppBackground />

      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F5F5F5' }]}>
            <ArrowLeft size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Alertes</Text>
          <TouchableOpacity onPress={() => user?.id && markAllNotificationsRead(user.id)} style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F5F5F5' }]}>
            <CheckCheck size={20} color={colors.text} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={notifications}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View style={[styles.emptyIcon, { backgroundColor: colors.primary + '10' }]}>
                <Bell size={48} color={colors.primary} style={{ opacity: 0.5 }} />
              </View>
              <Text style={[styles.emptyText, { color: colors.text }]}>Tout est calme</Text>
              <Text style={[styles.emptySub, { color: colors.muted }]}>Vous n'avez pas de nouvelles notifications pour le moment.</Text>
            </View>
          }
        />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, paddingVertical: 15 },
  backBtn: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: 'rgba(155,161,166,0.1)' },
  headerTitle: { fontSize: 22, fontWeight: '900', letterSpacing: -0.5 },
  listContainer: { padding: 24, paddingBottom: 40 },
  notifCard: { flexDirection: 'row', padding: 18, borderRadius: 24, marginBottom: 12, borderWidth: 1, borderColor: 'rgba(155,161,166,0.05)', position: 'relative' },
  iconBox: { width: 48, height: 48, borderRadius: 16, justifyContent: 'center', alignItems: 'center' },
  infoBox: { flex: 1, marginLeft: 16 },
  notifHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  title: { fontSize: 15, fontWeight: '800', flex: 1, marginRight: 10 },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  time: { fontSize: 10, fontWeight: '700' },
  body: { fontSize: 13, fontWeight: '600', lineHeight: 18 },
  unreadDot: { position: 'absolute', top: 0, right: -4, width: 8, height: 8, borderRadius: 4 },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: 100 },
  emptyIcon: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  emptyText: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
  emptySub: { fontSize: 14, fontWeight: '600', textAlign: 'center', paddingHorizontal: 40, marginTop: 8, opacity: 0.6 },
});

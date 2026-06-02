import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { ChevronLeft, Activity, Clock, User, Shield, AlertCircle, Database, Terminal } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useAdminStore } from '../../../core/store/use-admin-store';

export const AdminLogsScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const adminId = useAuthStore((state) => state.user?.id);
  const { logs, hydrateAdminData } = useAdminStore();
  const [criticalOnly, setCriticalOnly] = useState(false);

  useEffect(() => {
    if (adminId) {
      hydrateAdminData(adminId);
    }
  }, [adminId, hydrateAdminData]);

  const visibleLogs = useMemo(
    () => (criticalOnly ? logs.filter((log) => log.log_type === 'warning' || log.log_type === 'error') : logs),
    [criticalOnly, logs]
  );

  const colorForType = (type: string) => {
    if (type === 'security') return '#34C759';
    if (type === 'system') return '#007AFF';
    if (type === 'warning') return '#FF9500';
    if (type === 'error') return '#FF3B30';
    return '#5856D6';
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <Activity size={20} color={colors.primary} />
            <Text style={[styles.title, { color: colors.text }]}>Logs Système</Text>
          </View>
          <TouchableOpacity style={styles.placeholder} onPress={() => setCriticalOnly((value) => !value)}>
            <AlertCircle size={20} color={criticalOnly ? colors.primary : colors.text} />
          </TouchableOpacity>
        </View>

        <FlatList
          data={visibleLogs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          initialNumToRender={10}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews={true}
          ListHeaderComponent={
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={[styles.statVal, { color: colors.text }]}>{logs.length}</Text>
                <Text style={[styles.statLab, { color: colors.muted }]}>Événements</Text>
              </View>
              <View style={[styles.divider, { backgroundColor: colors.muted + '20' }]} />
              <View style={styles.statBox}>
                <Text style={[styles.statVal, { color: '#34C759' }]}>{logs.filter((log) => log.log_type !== 'error').length}</Text>
                <Text style={[styles.statLab, { color: colors.muted }]}>Non critiques</Text>
              </View>
            </View>
          }
          renderItem={({ item, index }) => {
            const color = colorForType(item.log_type);
            return (
              <Animated.View entering={FadeInDown.delay(index * 100).duration(800).springify()}>
                <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={[styles.logCard, themedCard(isDark)]}>
                  <View style={[styles.typeIcon, { backgroundColor: color + '20' }]}>
                    {item.log_type === 'security' && <Shield size={16} color={color} />}
                    {item.log_type === 'system' && <Database size={16} color={color} />}
                    {item.log_type === 'warning' && <AlertCircle size={16} color={color} />}
                    {item.log_type === 'error' && <Terminal size={16} color={color} />}
                    {item.log_type === 'user' && <User size={16} color={color} />}
                  </View>
                  <View style={styles.logContent}>
                    <Text style={[styles.logAction, { color: colors.text }]}>{item.action}</Text>
                    <View style={styles.logMeta}>
                      <Text style={[styles.logUser, { color: colors.muted }]}>{item.actor_name}</Text>
                      <View style={styles.dot} />
                      <Clock size={10} color={colors.muted} />
                      <Text style={[styles.logTime, { color: colors.muted }]}>{item.created_at ? new Date(item.created_at).toLocaleString() : 'maintenant'}</Text>
                    </View>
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
  backBtn: { alignItems: 'center', borderRadius: 12, height: 40, justifyContent: 'center', width: 40 },
  container: { flex: 1 },
  divider: { height: 30, width: 1 },
  dot: { backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 1.5, height: 3, width: 3 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15 },
  listContent: { padding: 20, paddingBottom: 40 },
  logAction: { fontSize: 14, fontWeight: '700', marginBottom: 4 },
  logCard: { alignItems: 'center', borderRadius: 20, borderWidth: 1, flexDirection: 'row', marginBottom: 12, overflow: 'hidden', padding: 16 },
  logContent: { flex: 1 },
  logMeta: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  logTime: { fontSize: 11, fontWeight: '600' },
  logUser: { fontSize: 11, fontWeight: '600' },
  placeholder: { width: 40 },
  statBox: { alignItems: 'center' },
  statLab: { fontSize: 11, fontWeight: '700', marginTop: 4 },
  statVal: { fontSize: 20, fontWeight: '900' },
  statsRow: { alignItems: 'center', flexDirection: 'row', gap: 20, justifyContent: 'center', marginBottom: 30 },
  title: { fontSize: 18, fontWeight: '900', letterSpacing: -0.5 },
  titleContainer: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  typeIcon: { alignItems: 'center', borderRadius: 10, height: 36, justifyContent: 'center', marginRight: 16, width: 36 },
});

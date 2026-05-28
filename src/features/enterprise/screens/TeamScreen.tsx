import React from 'react';
import { StyleSheet, View, Text, FlatList, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, { FadeInUp, Layout } from 'react-native-reanimated';
import { UserPlus, MoreVertical, Users, Briefcase, Activity as ActivityIcon, ChevronLeft } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useEnterpriseStore } from '../../../core/store/use-enterprise-store';

export const TeamScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const user = useAuthStore((state) => state.user);
  const team = useEnterpriseStore((state) => state.team);
  const hydrateEnterpriseData = useEnterpriseStore((state) => state.hydrateEnterpriseData);
  const addTeamMember = useEnterpriseStore((state) => state.addTeamMember);
  const removeTeamMember = useEnterpriseStore((state) => state.removeTeamMember);

  React.useEffect(() => {
    if (user?.id) {
      hydrateEnterpriseData(user.id);
    }
  }, [hydrateEnterpriseData, user?.id]);

  const renderMember = ({ item, index }: any) => (
    <Animated.View
      entering={FadeInUp.delay(200 + index * 100).duration(600)}
      layout={Layout.springify()}
      style={[styles.memberCard, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,255,255,0.05)' }]}
    >
      <View style={[styles.avatar, { backgroundColor: item.is_active ? `${colors.tint}20` : 'rgba(155,161,166,0.1)' }]}>
        <Text style={[styles.avatarText, { color: item.is_active ? colors.tint : colors.muted }]}>
          {item.full_name.split(' ').map((n: string) => n[0]).join('')}
        </Text>
        {item.is_active && <View style={[styles.onlineBadge, { borderColor: isDark ? '#0B0E14' : '#FFF' }]} />}
      </View>

      <View style={styles.memberInfo}>
        <Text style={[styles.memberName, { color: colors.text }]}>{item.full_name}</Text>
        <Text style={[styles.memberRole, { color: colors.muted }]}>{item.role}</Text>
      </View>

      <View style={[styles.memberStats, { borderRightColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}>
        <Text style={[styles.statsValue, { color: colors.text }]}>{item.orders_count}</Text>
        <Text style={[styles.statsLabel, { color: colors.muted }]}>Cmds</Text>
      </View>

      <TouchableOpacity
        style={styles.moreBtn}
        onPress={() => {
          Alert.alert('Retirer collaborateur', item.full_name, [
            { text: 'Annuler', style: 'cancel' },
            { text: 'Retirer', style: 'destructive', onPress: () => removeTeamMember(item.id) },
          ]);
        }}
      >
        <MoreVertical size={20} color={colors.muted} />
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <AppBackground />

      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ChevronLeft size={28} color={colors.text} />
          </TouchableOpacity>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>Mon Équipe</Text>
            <View style={styles.subtitleRow}>
              <Users size={14} color={colors.tint} />
              <Text style={[styles.subtitle, { color: colors.muted }]}>{team.filter((member) => member.is_active).length} collaborateurs actifs</Text>
            </View>
          </View>
          <TouchableOpacity
            style={[styles.addBtn, { backgroundColor: colors.tint }]}
            onPress={() => user?.id && addTeamMember(user.id)}
          >
            <UserPlus size={22} color="#FFF" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.statsContainer}>
            <BlurView intensity={isDark ? 20 : 60} style={[styles.statBox, { borderLeftColor: colors.tint, borderLeftWidth: 4 }]}>
              <View style={styles.statIconRow}>
                <Briefcase size={16} color={colors.tint} />
                <Text style={[styles.statBoxLabel, { color: colors.muted }]}>Total Commandes</Text>
              </View>
              <Text style={[styles.statBoxValue, { color: colors.text }]}>
                {team.reduce((total, member) => total + member.orders_count, 0)}
              </Text>
            </BlurView>
            <BlurView intensity={isDark ? 20 : 60} style={[styles.statBox, { borderLeftColor: '#10B981', borderLeftWidth: 4 }]}>
              <View style={styles.statIconRow}>
                <ActivityIcon size={16} color="#10B981" />
                <Text style={[styles.statBoxLabel, { color: colors.muted }]}>Activité/Jour</Text>
              </View>
              <Text style={[styles.statBoxValue, { color: colors.text }]}>
                {(team.reduce((total, member) => total + member.orders_count, 0) / Math.max(team.length, 1)).toFixed(1)}
              </Text>
            </BlurView>
          </View>

          <FlatList
            data={team}
            renderItem={renderMember}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            scrollEnabled={false}
          />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  backButton: { padding: 4 },
  title: { fontSize: 28, fontWeight: '900', letterSpacing: -1 },
  subtitleRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 },
  subtitle: { fontSize: 13, fontWeight: '600' },
  addBtn: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  statsContainer: { flexDirection: 'row', paddingHorizontal: 24, gap: 16, marginBottom: 24, marginTop: 10 },
  statBox: { flex: 1, padding: 16, borderRadius: 24, overflow: 'hidden' },
  statIconRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  statBoxLabel: { fontSize: 10, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 0.5 },
  statBoxValue: { fontSize: 22, fontWeight: '900' },
  listContent: { paddingHorizontal: 24, paddingBottom: 40 },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 28,
    marginBottom: 16,
    borderWidth: 1,
  },
  avatar: {
    width: 54,
    height: 54,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
  },
  avatarText: { fontSize: 18, fontWeight: '900' },
  onlineBadge: {
    position: 'absolute',
    bottom: -2,
    right: -2,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#10B981',
    borderWidth: 3,
  },
  memberInfo: { flex: 1, marginLeft: 16 },
  memberName: { fontSize: 16, fontWeight: '800' },
  memberRole: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  memberStats: { alignItems: 'center', marginRight: 10, paddingRight: 16, borderRightWidth: 1 },
  statsValue: { fontSize: 16, fontWeight: '900' },
  statsLabel: { fontSize: 10, fontWeight: '700', marginTop: 2 },
  moreBtn: { padding: 4 },
});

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
  addBtn: {
    alignItems: 'center',
    borderRadius: 16,
    elevation: 4,
    height: 48,
    justifyContent: 'center',
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    width: 48,
  },
  avatar: {
    alignItems: 'center',
    borderRadius: 20,
    height: 54,
    justifyContent: 'center',
    position: 'relative',
    width: 54,
  },
  avatarText: { fontSize: 18, fontWeight: '900' },
  backButton: { padding: 4 },
  container: { flex: 1 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  listContent: { paddingBottom: 40, paddingHorizontal: 24 },
  memberCard: {
    alignItems: 'center',
    borderRadius: 28,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 16,
    padding: 16,
  },
  memberInfo: { flex: 1, marginLeft: 16 },
  memberName: { fontSize: 16, fontWeight: '800' },
  memberRole: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  memberStats: { alignItems: 'center', borderRightWidth: 1, marginRight: 10, paddingRight: 16 },
  moreBtn: { padding: 4 },
  onlineBadge: {
    backgroundColor: '#10B981',
    borderRadius: 8,
    borderWidth: 3,
    bottom: -2,
    height: 16,
    position: 'absolute',
    right: -2,
    width: 16,
  },
  statBox: { borderRadius: 24, flex: 1, overflow: 'hidden', padding: 16 },
  statBoxLabel: { fontSize: 10, fontWeight: '900', letterSpacing: 0.5, textTransform: 'uppercase' },
  statBoxValue: { fontSize: 22, fontWeight: '900' },
  statIconRow: { alignItems: 'center', flexDirection: 'row', gap: 6, marginBottom: 8 },
  statsContainer: { flexDirection: 'row', gap: 16, marginBottom: 24, marginTop: 10, paddingHorizontal: 24 },
  statsLabel: { fontSize: 10, fontWeight: '700', marginTop: 2 },
  statsValue: { fontSize: 16, fontWeight: '900' },
  subtitle: { fontSize: 13, fontWeight: '600' },
  subtitleRow: { alignItems: 'center', flexDirection: 'row', gap: 6, marginTop: 2 },
  title: { fontSize: 28, fontWeight: '900', letterSpacing: -1 },
});

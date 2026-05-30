import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { useNavigation } from '@react-navigation/native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { Clock, MapPin, Plus, Trash2, Edit3, Lightbulb, ChevronLeft } from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useEnterpriseStore } from '../../../core/store/use-enterprise-store';

export const PickupsScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const user = useAuthStore((state) => state.user);
  const pickups = useEnterpriseStore((state) => state.pickups);
  const hydrateEnterpriseData = useEnterpriseStore((state) => state.hydrateEnterpriseData);
  const addPickup = useEnterpriseStore((state) => state.addPickup);
  const togglePickup = useEnterpriseStore((state) => state.togglePickup);
  const removePickup = useEnterpriseStore((state) => state.removePickup);

  React.useEffect(() => {
    if (user?.id) {
      hydrateEnterpriseData(user.id);
    }
  }, [hydrateEnterpriseData, user?.id]);

  return (
    <View style={styles.container}>
      <AppBackground />

      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.backButton, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}
          >
            <ChevronLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>Ramassages</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Animated.View entering={FadeInUp.duration(600).springify()} style={styles.introContainer}>
            <Text style={[styles.description, { color: colors.muted }]}>
              Planifiez vos collectes hebdomadaires pour gagner du temps. Un livreur passera automatiquement à l'heure prévue.
            </Text>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(200).duration(600).springify()}>
            <TouchableOpacity style={[styles.addButton, { backgroundColor: '#EA580C' }]} onPress={() => user?.id && addPickup(user.id)}>
              <Plus size={20} color="white" />
              <Text style={styles.addButtonText}>Programmer un nouveau passage</Text>
            </TouchableOpacity>
          </Animated.View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Vos programmes actifs</Text>

            {pickups.map((pickup, index) => (
              <Animated.View key={pickup.id} entering={FadeInDown.delay(300 + index * 100).duration(600).springify()}>
                <BlurView
                  intensity={isDark ? 20 : 40}
                  tint={isDark ? 'dark' : 'light'}
                  style={[
                    styles.pickupCard,
                    {
                      borderColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)',
                      backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.6)',
                    },
                  ]}
                >
                  <View style={styles.pickupHeader}>
                    <View style={[styles.dayBadge, { backgroundColor: 'rgba(234, 88, 12, 0.1)' }]}>
                      <Text style={[styles.dayText, { color: '#EA580C' }]}>{pickup.day_label}</Text>
                    </View>
                    <View style={[styles.statusBadge, { backgroundColor: pickup.status === 'active' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(107, 114, 128, 0.1)' }]}>
                      <Text style={[styles.statusText, { color: pickup.status === 'active' ? '#10B981' : '#6B7280' }]}>
                        {pickup.status === 'active' ? 'Activé' : 'Interrompu'}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.pickupBody}>
                    <View style={styles.infoRow}>
                      <Clock size={16} color={colors.muted} />
                      <Text style={[styles.infoText, { color: colors.text }]}>{pickup.time_label}</Text>
                    </View>
                    <View style={styles.infoRow}>
                      <MapPin size={16} color={colors.muted} />
                      <Text style={[styles.infoText, { color: colors.text }]} numberOfLines={1}>{pickup.location_label}</Text>
                    </View>
                  </View>

                  <View style={[styles.pickupActions, { borderTopColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
                    <TouchableOpacity style={styles.actionButton} onPress={() => togglePickup(pickup.id)}>
                      <Edit3 size={18} color="#EA580C" />
                      <Text style={[styles.actionText, { color: '#EA580C' }]}>{pickup.status === 'active' ? 'Pause' : 'Activer'}</Text>
                    </TouchableOpacity>
                    <View style={[styles.actionDivider, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} />
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() => {
                        Alert.alert('Supprimer passage', pickup.location_label, [
                          { text: 'Annuler', style: 'cancel' },
                          { text: 'Supprimer', style: 'destructive', onPress: () => removePickup(pickup.id) },
                        ]);
                      }}
                    >
                      <Trash2 size={18} color="#EF4444" />
                      <Text style={[styles.actionText, { color: '#EF4444' }]}>Supprimer</Text>
                    </TouchableOpacity>
                  </View>
                </BlurView>
              </Animated.View>
            ))}
          </View>

          <Animated.View
            entering={FadeInDown.delay(800).duration(800)}
            style={[
              styles.tipCard,
              {
                backgroundColor: isDark ? 'rgba(234, 88, 12, 0.05)' : 'rgba(234, 88, 12, 0.03)',
                borderColor: isDark ? 'rgba(234, 88, 12, 0.1)' : 'rgba(234, 88, 12, 0.05)',
              },
            ]}
          >
            <Lightbulb size={24} color="#EA580C" />
            <View style={styles.tipContent}>
              <Text style={[styles.tipTitle, { color: '#EA580C' }]}>Conseil Pro</Text>
              <Text style={[styles.tipText, { color: colors.text }]}>
                Regroupez vos envois le lundi et jeudi pour bénéficier de remises sur les frais de ramassage.
              </Text>
            </View>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  actionButton: { alignItems: 'center', flex: 1, flexDirection: 'row', gap: 8, justifyContent: 'center' },
  actionDivider: { height: 20, width: 1 },
  actionText: { fontSize: 14, fontWeight: '800' },
  addButton: {
    alignItems: 'center',
    borderRadius: 18,
    elevation: 4,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    marginBottom: 32,
    padding: 16,
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  addButtonText: { color: 'white', fontSize: 15, fontWeight: '800' },
  backButton: { alignItems: 'center', borderRadius: 12, height: 40, justifyContent: 'center', width: 40 },
  container: { flex: 1 },
  dayBadge: { borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6 },
  dayText: { fontSize: 13, fontWeight: '900' },
  description: { fontSize: 14, fontWeight: '600', lineHeight: 22 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  infoRow: { alignItems: 'center', flexDirection: 'row', gap: 10 },
  infoText: { fontSize: 15, fontWeight: '700' },
  introContainer: { marginBottom: 24 },
  pickupActions: { alignItems: 'center', borderTopWidth: 1, flexDirection: 'row', paddingTop: 16 },
  pickupBody: { gap: 12, marginBottom: 20 },
  pickupCard: { borderRadius: 28, borderWidth: 1, marginBottom: 16, overflow: 'hidden', padding: 20 },
  pickupHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  safeArea: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 100 },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: '900', letterSpacing: -0.3, marginBottom: 16 },
  statusBadge: { borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4 },
  statusText: { fontSize: 11, fontWeight: '800' },
  tipCard: { borderRadius: 24, borderWidth: 1, flexDirection: 'row', gap: 16, padding: 20 },
  tipContent: { flex: 1 },
  tipText: { fontSize: 13, fontWeight: '600', lineHeight: 18 },
  tipTitle: { fontSize: 15, fontWeight: '900', marginBottom: 4 },
  title: { fontSize: 18, fontWeight: '900', letterSpacing: -0.5 },
});

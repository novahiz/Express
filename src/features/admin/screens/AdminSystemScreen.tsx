import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, Switch, TouchableOpacity, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Rocket, PauseCircle, Smartphone, Banknote, Percent, Gift, CloudUpload, Info, ChevronLeft, Lock, RefreshCw, Server } from 'lucide-react-native';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useAdminStore } from '../../../core/store/use-admin-store';
import { AppTextInput } from '../../../core/components/ui/AppTextInput';

export const AdminSystemScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const adminId = useAuthStore((state) => state.user?.id);
  const { settings, isLoading, hydrateAdminData, saveSystemConfig } = useAdminStore();
  const [localBonus, setLocalBonus] = useState(String(settings.referralBonus));
  const [localSettings, setLocalSettings] = useState(settings);

  useEffect(() => {
    if (adminId) {
      hydrateAdminData(adminId);
    }
  }, [adminId, hydrateAdminData]);

  useEffect(() => {
    setLocalBonus(String(settings.referralBonus));
    setLocalSettings(settings);
  }, [settings]);

  const commissionOptions = [15, 20, 25, 30, 35, 40, 45, 50];

  const handleSaveSettings = async () => {
    if (!adminId) return;
    await saveSystemConfig(adminId, {
      commissionRate: localSettings.commissionRate,
      referralBonus: Number(localBonus),
      isServiceOpen: localSettings.isServiceOpen,
      isMobileMoneyEnabled: localSettings.isMobileMoneyEnabled,
      isCashEnabled: localSettings.isCashEnabled,
    });
    Alert.alert('Succès', 'Configuration plateforme mise à jour.');
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
            <ChevronLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Configuration Système</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Animated.View entering={FadeInDown.duration(800).springify()} style={styles.statusCardWrapper}>
            <BlurView intensity={isDark ? 30 : 60} tint={isDark ? 'dark' : 'light'} style={[styles.statusCard, { borderColor: localSettings.isServiceOpen ? '#34C75940' : '#EF444440', backgroundColor: localSettings.isServiceOpen ? '#34C75910' : '#EF444410' }]}>
              <View style={styles.statusInfo}>
                <View style={[styles.statusIconCircle, { backgroundColor: localSettings.isServiceOpen ? '#34C75920' : '#EF444420' }]}>
                  {localSettings.isServiceOpen ? <Rocket size={32} color="#34C759" /> : <PauseCircle size={32} color="#EF4444" />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.statusTitle, { color: colors.text }]}>Plateforme {localSettings.isServiceOpen ? 'ACTIVE' : 'EN PAUSE'}</Text>
                  <Text style={[styles.statusDesc, { color: colors.muted }]}>{localSettings.isServiceOpen ? 'Flux commandes autorisé.' : 'Prise commandes stoppée.'}</Text>
                </View>
              </View>
              <Switch value={localSettings.isServiceOpen} onValueChange={(value) => setLocalSettings((state) => ({ ...state, isServiceOpen: value }))} trackColor={{ false: '#767577', true: '#34C759' }} />
            </BlurView>
          </Animated.View>

          <View style={styles.sectionHeader}>
            <Banknote size={16} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>MÉTHODES PAIEMENT</Text>
          </View>

          <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={styles.configCard}>
            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Smartphone size={20} color={colors.primary} />
                <Text style={[styles.toggleLabel, { color: colors.text }]}>Mobile Money</Text>
              </View>
              <Switch value={localSettings.isMobileMoneyEnabled} onValueChange={(value) => setLocalSettings((state) => ({ ...state, isMobileMoneyEnabled: value }))} trackColor={{ false: '#767577', true: colors.primary }} />
            </View>

            <View style={[styles.divider, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} />

            <View style={styles.toggleRow}>
              <View style={styles.toggleInfo}>
                <Lock size={20} color="#34C759" />
                <Text style={[styles.toggleLabel, { color: colors.text }]}>Paiement cash</Text>
              </View>
              <Switch value={localSettings.isCashEnabled} onValueChange={(value) => setLocalSettings((state) => ({ ...state, isCashEnabled: value }))} trackColor={{ false: '#767577', true: '#34C759' }} />
            </View>
          </BlurView>

          <View style={styles.sectionHeader}>
            <Percent size={16} color="#6366F1" />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>COMMISSION AGENCE</Text>
          </View>

          <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={styles.configCard}>
            <Text style={[styles.cardDesc, { color: colors.muted }]}>Commission réseau globale.</Text>
            <View style={styles.chipContainer}>
              {commissionOptions.map((val) => (
                <TouchableOpacity key={val} onPress={() => setLocalSettings((state) => ({ ...state, commissionRate: val }))} style={[styles.chip, { backgroundColor: localSettings.commissionRate === val ? colors.primary : (isDark ? 'rgba(255,255,255,0.05)' : '#F5F5F5'), borderColor: localSettings.commissionRate === val ? colors.primary : 'transparent' }]}>
                  <Text style={[styles.chipText, { color: localSettings.commissionRate === val ? '#FFF' : colors.text }]}>{val}%</Text>
                </TouchableOpacity>
              ))}
            </View>
          </BlurView>

          <View style={styles.sectionHeader}>
            <Gift size={16} color="#EC4899" />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>PARRAINAGE</Text>
          </View>

          <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={styles.configCard}>
            <Text style={[styles.cardDesc, { color: colors.muted }]}>Montant bonus parrainage.</Text>
            <View style={[styles.inputContainer, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)' }]}>
              <View style={styles.inputPrefix}>
                <Text style={{ color: colors.primary, fontWeight: '900' }}>XOF</Text>
              </View>
              <AppTextInput style={[styles.input, { color: colors.text }]} value={localBonus} onChangeText={setLocalBonus} keyboardType="numeric" placeholder="Montant bonus" placeholderTextColor={colors.muted} />
              <RefreshCw size={18} color={colors.muted} />
            </View>
          </BlurView>

          <View style={[styles.infraBox, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)' }]}>
            <Server size={14} color={colors.muted} />
            <Text style={[styles.infraText, { color: colors.muted }]}>Instance: OM-EXP-PROD-AFRICA-01</Text>
          </View>

          <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSaveSettings} disabled={isLoading}>
            {isLoading ? <ActivityIndicator color="#FFF" /> : <>
              <CloudUpload size={22} color="#FFF" />
              <Text style={styles.saveBtnText}>Propager configuration</Text>
            </>}
          </TouchableOpacity>

          <View style={styles.warningBox}>
            <Info size={16} color={colors.muted} />
            <Text style={[styles.warningText, { color: colors.muted }]}>Modification immédiate sur production.</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  backBtn: { alignItems: 'center', borderRadius: 15, height: 44, justifyContent: 'center', width: 44 },
  cardDesc: { fontSize: 13, lineHeight: 18, marginBottom: 20 },
  chip: { alignItems: 'center', borderRadius: 16, borderWidth: 1, minWidth: 70, paddingHorizontal: 16, paddingVertical: 12 },
  chipContainer: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  chipText: { fontSize: 14, fontWeight: '800' },
  configCard: { borderColor: 'rgba(155,161,166,0.05)', borderRadius: 32, borderWidth: 1, marginBottom: 32, overflow: 'hidden', padding: 24 },
  container: { flex: 1 },
  divider: { height: 1, marginVertical: 20 },
  header: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15 },
  headerTitle: { fontSize: 18, fontWeight: '900', letterSpacing: -0.5 },
  infraBox: { alignItems: 'center', borderRadius: 15, flexDirection: 'row', gap: 8, justifyContent: 'center', marginBottom: 24, padding: 12 },
  infraText: { fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  input: { flex: 1, fontSize: 18, fontWeight: '900' },
  inputContainer: { alignItems: 'center', borderRadius: 20, flexDirection: 'row', height: 60, paddingHorizontal: 15 },
  inputPrefix: { backgroundColor: 'rgba(0,0,0,0.05)', borderRadius: 10, marginRight: 15, paddingHorizontal: 10, paddingVertical: 6 },
  saveBtn: { alignItems: 'center', borderRadius: 24, flexDirection: 'row', gap: 12, height: 64, justifyContent: 'center' },
  saveBtnText: { color: '#FFF', fontSize: 16, fontWeight: '900' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  sectionHeader: { alignItems: 'center', flexDirection: 'row', gap: 10, marginBottom: 15, marginLeft: 5 },
  sectionTitle: { fontSize: 11, fontWeight: '900', letterSpacing: 1.2, opacity: 0.6 },
  statusCard: { alignItems: 'center', borderRadius: 32, borderWidth: 1.5, flexDirection: 'row', padding: 24 },
  statusCardWrapper: { marginBottom: 32 },
  statusDesc: { fontSize: 12, lineHeight: 16, marginTop: 4 },
  statusIconCircle: { alignItems: 'center', borderRadius: 24, height: 64, justifyContent: 'center', marginRight: 20, width: 64 },
  statusInfo: { alignItems: 'center', flexDirection: 'row', flex: 1 },
  statusTitle: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
  toggleInfo: { alignItems: 'center', flexDirection: 'row', gap: 15 },
  toggleLabel: { fontSize: 15, fontWeight: '700' },
  toggleRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  warningBox: { flexDirection: 'row', gap: 12, marginTop: 24, paddingHorizontal: 10 },
  warningText: { flex: 1, fontSize: 11, fontWeight: '600', lineHeight: 16 },
});

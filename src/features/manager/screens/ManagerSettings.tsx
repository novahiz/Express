import React, { useEffect, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, Switch, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { ChevronLeft, Percent, Gift, Power, Save, Bell, ShieldCheck } from 'lucide-react-native';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useManagerStore } from '../../../core/store/use-manager-store';
import { AppTextInput } from '../../../core/components/ui/AppTextInput';

export const ManagerSettingsScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const managerId = useAuthStore((state) => state.user?.id);
  const { settings, hydrateManagerData, saveSettings } = useManagerStore();

  const [isServiceOpen, setIsServiceOpen] = useState(true);
  const [commissionRate, setCommissionRate] = useState('30');
  const [referralBonus, setReferralBonus] = useState('500');
  const [notifsEnabled, setNotifsEnabled] = useState(true);

  useEffect(() => {
    if (managerId) {
      hydrateManagerData(managerId);
    }
  }, [managerId, hydrateManagerData]);

  useEffect(() => {
    setIsServiceOpen(settings.isServiceOpen);
    setCommissionRate(String(settings.commissionRate));
    setReferralBonus(String(settings.referralBonus));
  }, [settings]);

  const handleSave = async () => {
    if (!managerId) return;
    await saveSettings(managerId, {
      isServiceOpen,
      commissionRate: Number(commissionRate) || 0,
      referralBonus: Number(referralBonus) || 0,
      isMobileMoneyEnabled: notifsEnabled,
    });
    Alert.alert('Configuration enregistrée', 'Paramètres manager mis à jour.');
  };

  const renderSettingRow = (label: string, desc: string, icon: any, control: React.ReactNode) => {
    const Icon = icon;
    return (
      <View style={styles.settingRow}>
        <View style={[styles.settingIconBox, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }]}>
          <Icon size={20} color={colors.primary} />
        </View>
        <View style={styles.settingInfo}>
          <Text style={[styles.settingLabel, { color: colors.text }]}>{label}</Text>
          <Text style={[styles.settingDesc, { color: colors.muted }]}>{desc}</Text>
        </View>
        {control}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>Paramètres</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeInUp.duration(600).springify()} style={styles.section}>
            <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={[styles.sectionCard, themedCard(isDark)]}>
              <Text style={[styles.sectionTitle, { color: colors.primary }]}>ÉTAT DU SERVICE</Text>
              {renderSettingRow(
                'Service OM Express',
                isServiceOpen ? 'Prise commandes active' : 'Prise commandes stoppée',
                Power,
                <Switch value={isServiceOpen} onValueChange={setIsServiceOpen} trackColor={{ false: '#767577', true: colors.primary }} thumbColor="white" />
              )}
            </BlurView>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(100).duration(600).springify()} style={styles.section}>
            <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={[styles.sectionCard, themedCard(isDark)]}>
              <Text style={[styles.sectionTitle, { color: colors.primary }]}>TARIFICATION</Text>
              {renderSettingRow(
                'Commission plateforme',
                'Pourcentage OM Express',
                Percent,
                <View style={[styles.inputBox, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }]}>
                  <AppTextInput style={[styles.input, { color: colors.text }]} value={commissionRate} onChangeText={setCommissionRate} keyboardType="numeric" maxLength={3} />
                  <Text style={{ color: colors.muted, fontWeight: '700' }}>%</Text>
                </View>
              )}

              <View style={[styles.divider, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} />

              {renderSettingRow(
                'Bonus parrainage',
                'Montant crédité',
                Gift,
                <View style={[styles.inputBox, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)', width: 88 }]}>
                  <AppTextInput style={[styles.input, { color: colors.text }]} value={referralBonus} onChangeText={setReferralBonus} keyboardType="numeric" />
                  <Text style={{ color: colors.muted, fontSize: 10, fontWeight: '700' }}>F</Text>
                </View>
              )}
            </BlurView>
          </Animated.View>

          <Animated.View entering={FadeInDown.delay(200).duration(600).springify()} style={styles.section}>
            <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={[styles.sectionCard, themedCard(isDark)]}>
              <Text style={[styles.sectionTitle, { color: colors.primary }]}>SÉCURITÉ</Text>
              {renderSettingRow(
                'Notifications manager',
                'Rappels incidents critiques',
                Bell,
                <Switch value={notifsEnabled} onValueChange={setNotifsEnabled} trackColor={{ false: '#767577', true: colors.primary }} thumbColor="white" />
              )}

              <View style={[styles.divider, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} />

              {renderSettingRow(
                'Vérification biométrique',
                'Protection console sensible',
                ShieldCheck,
                <Switch value={true} disabled trackColor={{ false: '#767577', true: colors.primary }} thumbColor="white" />
              )}
            </BlurView>
          </Animated.View>

          <TouchableOpacity style={[styles.saveBtn, { backgroundColor: colors.primary }]} onPress={handleSave}>
            <Save size={20} color="white" />
            <Text style={styles.saveText}>Enregistrer configuration</Text>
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
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15 },
  backBtn: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 20, fontWeight: '900', letterSpacing: -0.5 },
  scrollContent: { padding: 20, paddingBottom: 40 },
  section: { marginBottom: 20 },
  sectionCard: { borderRadius: 32, padding: 24, borderWidth: 1, overflow: 'hidden' },
  sectionTitle: { fontSize: 11, fontWeight: '900', letterSpacing: 1.5, marginBottom: 24, opacity: 0.8 },
  settingRow: { flexDirection: 'row', alignItems: 'center' },
  settingIconBox: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center' },
  settingInfo: { flex: 1, marginLeft: 16, marginRight: 12 },
  settingLabel: { fontSize: 16, fontWeight: '800' },
  settingDesc: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  inputBox: { flexDirection: 'row', alignItems: 'center', width: 68, height: 40, borderRadius: 10, paddingHorizontal: 8, gap: 4 },
  input: { flex: 1, fontSize: 15, fontWeight: '900', textAlign: 'center', padding: 0 },
  divider: { height: 1, marginVertical: 20 },
  saveBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', height: 64, borderRadius: 24, marginTop: 12, gap: 12 },
  saveText: { color: 'white', fontSize: 16, fontWeight: '900' },
});

import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ArrowLeft,
  Shield,
  Fingerprint,
  Key,
  Smartphone,
  Eye,
  LogOut
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../core/theme/ThemeContext';
import { a11y } from '../../../core/utils/a11y';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { supabase } from '../../../core/lib/supabase';
import { useSecurityStore } from '../../../core/store/use-security-store';

export const SecurityScreen: React.FC = () => {
  const navigation = useNavigation();
  const { colors, isDark } = useTheme();
  const { user, logout } = useAuthStore();
  const [isTwoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const isBiometricEnabled = useSecurityStore((state) => state.isBiometricEnabled);
  const isBiometricAvailable = useSecurityStore((state) => state.isBiometricAvailable);
  const refreshBiometricAvailability = useSecurityStore((state) => state.refreshBiometricAvailability);
  const setBiometricEnabled = useSecurityStore((state) => state.setBiometricEnabled);

  React.useEffect(() => {
    refreshBiometricAvailability();
  }, [refreshBiometricAvailability]);

  return (
    <View style={styles.container}>
      <AppBackground variant="welcome" />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton} {...a11y.button('Retour')}>
            <ArrowLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Sécurité</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.hero}>
            <View style={[styles.heroIcon, { backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FFF7ED' }]}>
              <Shield size={40} color={colors.primary} />
            </View>
            <Text style={[styles.heroTitle, { color: colors.text }]}>Protégez votre compte</Text>
            <Text style={[styles.heroDesc, { color: colors.muted }]}>Gérez vos paramètres de sécurité pour garder vos données en sécurité.</Text>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.muted }]}>Accès à l'application</Text>

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Fingerprint size={24} color={colors.muted} />
                <View style={styles.settingTexts}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>Biométrie</Text>
                  <Text style={[styles.settingDesc, { color: colors.muted }]}>Utiliser FaceID ou Empreinte</Text>
                </View>
              </View>
              <Switch
                value={isBiometricEnabled}
                onValueChange={async (nextValue) => {
                  const result = await setBiometricEnabled(nextValue);
                  if (!result.ok && result.message) {
                    Alert.alert('Biométrie', result.message);
                  }
                }}
                disabled={!isBiometricAvailable}
                trackColor={{ false: colors.border, true: isDark ? 'rgba(255,140,51,0.35)' : '#FED7AA' }}
                thumbColor={isBiometricEnabled ? colors.primary : isDark ? colors.card : '#F9FAFB'}
                {...a11y.toggle('Authentification biométrie', isBiometricEnabled)}
              />
            </View>
            {!isBiometricAvailable ? (
              <Text style={[styles.helperText, { color: colors.muted }]}>
                Biométrie non disponible sur cet appareil.
              </Text>
            ) : null}

            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Key size={24} color={colors.muted} />
                <View style={styles.settingTexts}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>Mot de passe</Text>
                  <Text style={[styles.settingDesc, { color: colors.muted }]}>Dernière modification il y a 3 mois</Text>
                </View>
              </View>
              <TouchableOpacity
                onPress={async () => {
                  if (!user?.email) {
                    Alert.alert('Email manquant', 'Ajoutez un email au profil avant modification.');
                    return;
                  }
                  const { error } = await supabase.auth.signInWithOtp({
                    email: user.email,
                    options: { shouldCreateUser: false },
                  });
                  Alert.alert(error ? 'Erreur' : 'Email envoyé', error ? 'Impossible d envoyer le code.' : 'Code de réinitialisation envoyé.');
                }}
                {...a11y.button('Modifier le mot de passe')}
              >
                <Text style={styles.actionText}>Modifier</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: colors.muted }]}>Authentification</Text>
            <View style={styles.settingRow}>
              <View style={styles.settingInfo}>
                <Smartphone size={24} color={colors.muted} />
                <View style={styles.settingTexts}>
                  <Text style={[styles.settingTitle, { color: colors.text }]}>Double Facteur (2FA)</Text>
                  <Text style={[styles.settingDesc, { color: colors.muted }]}>Code envoyé par SMS ou Email</Text>
                </View>
              </View>
              <Switch
                value={isTwoFactorEnabled}
                onValueChange={setTwoFactorEnabled}
                trackColor={{ false: colors.border, true: isDark ? 'rgba(255,140,51,0.35)' : '#FED7AA' }}
                thumbColor={isTwoFactorEnabled ? colors.primary : isDark ? colors.card : '#F9FAFB'}
                {...a11y.toggle('Double authentification', isTwoFactorEnabled)}
              />
            </View>
          </View>

          <TouchableOpacity
            style={[styles.logoutBtn, { backgroundColor: isDark ? 'rgba(239,68,68,0.12)' : '#FEF2F2' }]}
            onPress={logout}
            {...a11y.button('Déconnexion', 'Se déconnecter du compte')}
          >
            <LogOut size={20} color="#EF4444" />
            <Text style={styles.logoutText}>Déconnexion de tous les appareils</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  actionText: { color: '#FF6B00', fontSize: 14, fontWeight: '700' },
  backButton: { padding: 8 },
  container: { flex: 1 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 20, fontWeight: '800' },
  helperText: { fontSize: 12, marginBottom: 12, marginTop: -4, paddingLeft: 40 },
  hero: { alignItems: 'center', marginBottom: 40 },
  heroDesc: { fontSize: 14, lineHeight: 20, paddingHorizontal: 20, textAlign: 'center' },
  heroIcon: { alignItems: 'center', borderRadius: 40, height: 80, justifyContent: 'center', marginBottom: 20, width: 80 },
  heroTitle: { fontSize: 22, fontWeight: '800', marginBottom: 8 },
  logoutBtn: { alignItems: 'center', borderRadius: 24, flexDirection: 'row', gap: 12, justifyContent: 'center', marginTop: 20, padding: 20 },
  logoutText: { color: '#EF4444', fontSize: 15, fontWeight: '700' },
  scrollContent: { padding: 24 },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 12, fontWeight: '800', letterSpacing: 1.2, marginBottom: 16, textTransform: 'uppercase' },
  settingDesc: { fontSize: 13, marginTop: 2 },
  settingInfo: { alignItems: 'center', flexDirection: 'row', flex: 1 },
  settingRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12 },
  settingTexts: { marginLeft: 16 },
  settingTitle: { fontSize: 16, fontWeight: '700' },
});

import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  ScrollView, 
  ActivityIndicator,
  Dimensions,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Building2,
  ChevronLeft,
  MapPin,
  Fingerprint,
} from 'lucide-react-native';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import Logo from '../../../core/components/Logo';
import { BlurView } from 'expo-blur';
import Animated, { FadeIn, FadeInUp, FadeInDown, LinearTransition } from 'react-native-reanimated';
import CountryPicker, { Flag, DARK_THEME, DEFAULT_THEME } from 'react-native-country-picker-modal';
import ModernToast from '../../../core/components/ModernToast';
import { useAuth } from '../../../core/hooks/use-auth';
import { useSecurityStore } from '../../../core/store/use-security-store';
import { supabase } from '../../../core/lib/supabase';
import { useTranslation } from 'react-i18next';
import { a11y } from '../../../core/utils/a11y';
import { SignUpRoleModal } from '../components/SignUpRoleModal';
import { AppTextInput } from '../../../core/components/ui/AppTextInput';

const { width } = Dimensions.get('window');

export function LoginScreen() {
  const [showSignUpRoleModal, setShowSignUpRoleModal] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);
  const { t } = useTranslation();
  const { colors, isDark } = useTheme();
  const { isBiometricAvailable, isBiometricEnabled, authenticate, refreshBiometricAvailability } = useSecurityStore();
  const [biometricLoading, setBiometricLoading] = useState(false);

  // Check biometric availability on mount
  React.useEffect(() => {
    refreshBiometricAvailability();
  }, []);

  const handleBiometricLogin = async () => {
    if (!isBiometricAvailable || !isBiometricEnabled) {
      showToast(t('auth.alerts.biometric_not_available') || 'Biométrie non disponible ou non activée.', 'warning');
      return;
    }
    setBiometricLoading(true);
    try {
      const success = await authenticate('Authentifiez-vous pour vous connecter.');
      if (success) {
        // Biometric auth succeeded — the auth store session check will handle navigation
        // Trigger a session check in case the user already has a valid session
        const { data: { session } } = await supabase.auth.getSession();
        if (session) {
          // Session exists, auth state change will redirect
        } else {
          showToast('Session introuvable. Connectez-vous avec votre mot de passe.', 'warning');
        }
      } else {
        showToast(t('auth.alerts.biometric_failed') || 'Authentification biométrique échouée.', 'error');
      }
    } catch (e) {
      showToast('Erreur biométrie.', 'error');
    } finally {
      setBiometricLoading(false);
    }
  };

  const {
    isLogin,
    setIsLogin,
    loading,
    showPassword,
    setShowPassword,
    userType,
    setUserType,
    setShowCountryPicker,
    countryCode,
    setCountryCode,
    callingCode,
    setCallingCode,
    formData,
    handleInputChange,
    handleAuth,
    toastRef,
    showCountryPicker,
    navigation
  } = useAuth();

  const getInputWrapperStyle = (field: 'email' | 'password') => {
    const isFocused = focusedField === field;
    return [
      styles.inputWrapper,
      {
        backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : '#F9FAFB',
        borderColor: isDark ? 'rgba(255,255,255,0.1)' : '#E5E7EB',
      },
      isFocused && [
        styles.inputWrapperFocused,
        {
          borderColor: colors.primary,
          backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : `${colors.primary}14`,
          shadowColor: colors.primary,
        },
      ],
    ];
  };

  return (
    <View style={styles.container}>
      <AppBackground variant="welcome" />
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right', 'bottom']}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <TouchableOpacity 
              onPress={() => navigation.goBack()} 
              style={[styles.backButton, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : '#FFF' }]} 
              accessibilityLabel="Retour" 
              accessibilityRole="button" 
              accessibilityHint="Retourne à l'écran précédent"
            >
              <ChevronLeft size={24} color={colors.text} />
            </TouchableOpacity>

            <Animated.View 
              entering={FadeInDown.delay(200).duration(800).springify()} 
              style={styles.logoSection}
            >
              <Logo size={100} />
              <Text style={[styles.brandTitle, { color: colors.text }]}>{t('auth.login.title')}</Text>
              <Text style={[styles.brandSubTitle, { color: colors.muted }]}>
                {t('auth.login.subtitle')}
              </Text>
            </Animated.View>

            <BlurView intensity={isDark ? 40 : 80} tint={isDark ? 'dark' : 'light'} style={styles.card}>


              <Animated.View key="login" entering={FadeIn.duration(400)} style={styles.formContainer}>
                  <View>
                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: colors.muted }]}>{t('auth.login.email_label')}</Text>
                      <Animated.View layout={LinearTransition.duration(160)} style={getInputWrapperStyle('email')}>
                        <Mail size={20} color={colors.muted} style={styles.inputIcon} />
                        <AppTextInput
                        style={[
                          styles.input,
                          { color: colors.text },
                          Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : null,
                        ]}
                        value={formData.email}
                        onChangeText={(v) => handleInputChange('email', v)}
                        onFocus={() => setFocusedField('email')}
                        onBlur={() => setFocusedField((prev) => (prev === 'email' ? null : prev))}
                        placeholder={t('auth.login.email_placeholder')}
                        placeholderTextColor={colors.muted}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        autoComplete="email"
                        textContentType="emailAddress"
                        returnKeyType="next"
                        accessibilityLabel="Adresse email"
                        accessibilityHint="Entrez votre adresse email"
                      />
                      </Animated.View>
                    </View>

                    <View style={styles.inputGroup}>
                      <Text style={[styles.label, { color: colors.muted }]}>{t('auth.login.password_label')}</Text>
                      <Animated.View layout={LinearTransition.duration(160)} style={getInputWrapperStyle('password')}>
                        <Lock size={20} color={colors.muted} style={styles.inputIcon} />
                        <AppTextInput
                          style={[
                            styles.input,
                            { color: colors.text },
                            Platform.OS === 'web' ? ({ outlineStyle: 'none' } as any) : null,
                          ]}
                          value={formData.password}
                          onChangeText={(v) => handleInputChange('password', v)}
                          onFocus={() => setFocusedField('password')}
                          onBlur={() => setFocusedField((prev) => (prev === 'password' ? null : prev))}
                          placeholder={t('auth.login.password_placeholder')}
                          placeholderTextColor={colors.muted}
                          secureTextEntry={!showPassword}
                          autoComplete="password"
                          textContentType="password"
                          returnKeyType="done"
                          onSubmitEditing={handleAuth}
                          accessibilityLabel="Mot de passe"
                          accessibilityHint="Entrez votre mot de passe"
                        />
                        <TouchableOpacity onPress={() => setShowPassword(!showPassword)} accessibilityLabel={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"} accessibilityRole="button" style={{ padding: 8 }}>
                          {showPassword ? <EyeOff size={20} color={colors.muted} /> : <Eye size={20} color={colors.muted} />}
                        </TouchableOpacity>
                      </Animated.View>
                      <TouchableOpacity 
                        onPress={() => navigation.navigate('ForgotPassword')}
                        style={styles.forgotPasswordContainer}
                        accessibilityLabel="Mot de passe oublié"
                        accessibilityRole="link"
                      >
                        <Text style={[styles.forgotPasswordText, { color: colors.primary }]}>{t('auth.login.forgot_password')}</Text>
                      </TouchableOpacity>
                    </View>

                    <TouchableOpacity 
                      onPress={handleAuth} 
                      disabled={loading} 
                      style={[styles.primaryButton, { backgroundColor: colors.primary }]}
                      accessibilityLabel={loading ? "Connexion en cours..." : "Se connecter"} 
                      accessibilityRole="button"
                      accessibilityState={{ busy: loading }}
                    >
                      {loading ? <ActivityIndicator color="#FFF" /> : <Text style={styles.buttonText}>{t('auth.login.submit')}</Text>}
                    </TouchableOpacity>

                    {/* Biometric Login Button */}
                    {isBiometricAvailable && isBiometricEnabled && (
                      <TouchableOpacity
                        onPress={handleBiometricLogin}
                        disabled={biometricLoading}
                        style={[styles.biometricButton, { borderColor: colors.border }]}
                        accessibilityLabel="Connexion biométrique"
                        accessibilityRole="button"
                      >
                        {biometricLoading ? (
                          <ActivityIndicator color={colors.primary} size="small" />
                        ) : (
                          <>
                            <Fingerprint size={20} color={colors.primary} />
                            <Text style={[styles.biometricText, { color: colors.primary }]}>
                              {t('auth.login.biometric_login') || 'Empreinte digitale'}
                            </Text>
                          </>
                        )}
                      </TouchableOpacity>
                    )}
                  </View>
              </Animated.View>
            </BlurView>
            <View style={styles.footer}>
              <Text style={[styles.footerText, { color: colors.muted }]}>
                En continuant, vous acceptez nos{' '}
                <Text style={{ color: colors.primary, fontWeight: 'bold' }}>Conditions</Text> et notre{' '}
                <Text style={{ color: colors.primary, fontWeight: 'bold' }}>Confidentialité</Text>
              </Text>
              
              <TouchableOpacity onPress={() => setShowSignUpRoleModal(true)} style={{ marginTop: 24 }}>
                <Text style={[styles.footerText, { color: colors.muted, fontSize: 14 }]}>
                  {t('auth.login.no_account')} <Text style={{ color: colors.primary, fontWeight: 'bold' }}>{t('auth.login.signup_link')}</Text>
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
        <ModernToast ref={toastRef} />
        <SignUpRoleModal
          visible={showSignUpRoleModal}
          onClose={() => setShowSignUpRoleModal(false)}
          onSelectRole={(role) => {
            setShowSignUpRoleModal(false);
            navigation.navigate('SignUp', { role });
          }}
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  authToggleContainer: { borderRadius: 20, flexDirection: 'row', height: 60, marginBottom: 32, padding: 6, position: 'relative' },
  backButton: { alignItems: 'center', borderRadius: 22, height: 44, justifyContent: 'center', marginBottom: 20, width: 44 },
  brandSubTitle: { fontSize: 14, marginTop: 4 },
  brandTitle: { fontSize: 28, fontWeight: '800' },
  buttonText: { color: '#FFF', fontSize: 16, fontWeight: '900' },
  callingCode: { fontSize: 15, fontWeight: '800' },
  card: { borderRadius: 32, overflow: 'hidden', padding: 24 },
  container: { flex: 1 },
  countryPickerTrigger: { alignItems: 'center', borderRightColor: '#E5E7EB', borderRightWidth: 1, flexDirection: 'row', gap: 8, marginRight: 12, paddingRight: 12 },
  footer: { alignItems: 'center', marginTop: 30, paddingHorizontal: 20 },
  footerText: { fontSize: 12, lineHeight: 18, textAlign: 'center' },
  forgotPasswordContainer: { alignSelf: 'flex-end', marginTop: 8 },
  forgotPasswordText: { fontSize: 14, fontWeight: '700' },
  formContainer: { width: '100%' },
  genderBtn: { alignItems: 'center', borderRadius: 16, borderWidth: 1.5, flex: 1, height: 50, justifyContent: 'center' },
  genderRow: { flexDirection: 'row', gap: 12 },
  genderText: { fontSize: 14, fontWeight: '800' },
  input: { flex: 1, fontSize: 15, fontWeight: '700' },
  inputGroup: { marginBottom: 20 },
  inputIcon: { marginRight: 12 },
  inputWrapper: { alignItems: 'center', borderRadius: 18, borderWidth: 1.5, flexDirection: 'row', height: 56, paddingHorizontal: 16 },
  inputWrapperFocused: {
    elevation: 2,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.14,
    shadowRadius: 10,
  },
  biometricButton: {
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1.5,
    flexDirection: 'row',
    gap: 10,
    height: 52,
    justifyContent: 'center',
    marginTop: 12,
  },
  biometricText: {
    fontSize: 15,
    fontWeight: '700',
  },
  label: { fontSize: 13, fontWeight: '800', letterSpacing: 0.5, marginBottom: 8, marginLeft: 4, textTransform: 'uppercase' },
  logoSection: { alignItems: 'center', marginBottom: 30 },
  primaryButton: { alignItems: 'center', borderRadius: 24, height: 64, justifyContent: 'center', marginTop: 10 },
  scrollContent: { paddingBottom: 40, paddingHorizontal: 24, paddingTop: 10 },
  toggleBtn: { alignItems: 'center', flex: 1, justifyContent: 'center', zIndex: 2 },
  toggleIndicator: { borderRadius: 16, bottom: 6, position: 'absolute', top: 6, zIndex: 1 },
  toggleText: { fontSize: 16, fontWeight: '800' },
  typeBtn: { alignItems: 'center', borderRadius: 18, borderWidth: 1.5, flex: 1, flexDirection: 'row', gap: 10, height: 56, justifyContent: 'center' },
  typeText: { fontSize: 15, fontWeight: '800' },
  userTypeContainer: { flexDirection: 'row', gap: 12, marginBottom: 24 }
});

import React, { useEffect } from 'react';
import { useRoute } from '@react-navigation/native';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { ChevronLeft, KeyRound, Mail, ShieldCheck } from 'lucide-react-native';
import { useTheme } from '../../../core/theme/ThemeContext';
import { useAuth } from '../../../core/hooks/use-auth';
import AppBackground from '../../../core/components/AppBackground';
import Logo from '../../../core/components/Logo';
import ModernToast from '../../../core/components/ModernToast';
import i18n from '../../../core/i18n';
import { a11y } from '../../../core/utils/a11y';
import { FocusableInputContainer } from '../../../core/components/ui/FocusableInputContainer';

export default function ForgotPasswordScreen() {
  const { colors, isDark } = useTheme();
  const route = useRoute<any>();
  const {
    formData,
    handleInputChange,
    handleForgotPassword,
    loading,
    toastRef,
    navigation,
  } = useAuth();

  useEffect(() => {
    const initialEmail = route.params?.email?.trim?.();
    if (initialEmail) {
      handleInputChange('email', initialEmail);
    }
    // Intentionally keyed on the route param so the field is only prefilled when navigation data changes.
  }, [route.params?.email]);

  return (
    <View style={styles.container}>
      <AppBackground variant="welcome" />
      <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right', 'bottom']}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={[styles.backButton, { backgroundColor: isDark ? 'rgba(255,255,255,0.10)' : '#FFFFFF' }]}
              {...a11y.button('Retour')}
            >
              <ChevronLeft size={24} color={colors.text} />
            </TouchableOpacity>

            <Animated.View entering={FadeInDown.delay(180).duration(700).springify()} style={styles.header}>
              <Logo size={92} />
              <View style={[styles.badge, { backgroundColor: `${colors.primary}14` }]}>
                <KeyRound size={18} color={colors.primary} />
                <Text style={[styles.badgeText, { color: colors.primary }]}>{i18n.t('auth.forgot_password.badge')}</Text>
              </View>
              <Text style={[styles.title, { color: colors.text }]}>{i18n.t('auth.forgot_password.title')}</Text>
              <Text style={[styles.subtitle, { color: colors.muted }]}>
                {i18n.t('auth.forgot_password.subtitle')}
              </Text>
            </Animated.View>

            <BlurView intensity={isDark ? 40 : 80} tint={isDark ? 'dark' : 'light'} style={styles.card}>
              <Animated.View entering={FadeInUp.delay(260).duration(600)} style={styles.form}>
                <View
                  style={[
                    styles.infoStrip,
                    {
                      backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,247,237,0.85)',
                      borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#FED7AA',
                    },
                  ]}
                >
                  <ShieldCheck size={18} color={colors.primary} />
                  <Text style={[styles.infoStripText, { color: colors.text }]}>
                    {i18n.t('auth.forgot_password.info')}
                  </Text>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={[styles.label, { color: colors.muted }]}>{i18n.t('auth.forgot_password.email_label')}</Text>
                  <FocusableInputContainer
                    left={<Mail size={20} color={colors.muted} />}
                    input={
                      <TextInput
                        style={[styles.input, { color: colors.text }]}
                        placeholder="votre@email.com"
                        placeholderTextColor={colors.muted}
                        value={formData.email}
                        onChangeText={(val) => handleInputChange('email', val)}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        {...a11y.input(i18n.t('auth.forgot_password.email_label'), i18n.t('auth.forgot_password.email_placeholder') || 'Entrez votre adresse email')}
                      />
                    }
                  />
                </View>

                <TouchableOpacity
                  style={[styles.primaryButton, { backgroundColor: colors.primary, opacity: loading ? 0.8 : 1 }]}
                  onPress={async () => { await handleForgotPassword(); }}
                  disabled={loading}
                  {...a11y.button(i18n.t('auth.forgot_password.submit'), loading ? 'Envoi en cours' : 'Envoyer le code de récupération')}
                >
                  {loading ? (
                    <ActivityIndicator color="#FFF" />
                  ) : (
                    <Text style={styles.buttonText}>{i18n.t('auth.forgot_password.submit')}</Text>
                  )}
                </TouchableOpacity>
              </Animated.View>
            </BlurView>
          </ScrollView>
        </KeyboardAvoidingView>
        <ModernToast ref={toastRef} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  backButton: {
    alignItems: 'center',
    borderRadius: 22,
    height: 44,
    justifyContent: 'center',
    marginBottom: 20,
    width: 44,
  },
  badge: {
    alignItems: 'center',
    borderRadius: 17,
    flexDirection: 'row',
    gap: 8,
    height: 34,
    marginTop: 18,
    paddingHorizontal: 12,
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '800',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '900',
  },
  card: {
    borderRadius: 32,
    overflow: 'hidden',
    padding: 24,
  },
  container: {
    flex: 1,
  },
  form: {
    width: '100%',
  },
  header: {
    alignItems: 'center',
    marginBottom: 28,
  },
  infoStrip: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    marginBottom: 22,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  infoStripText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    lineHeight: 18,
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
  },
  inputGroup: {
    marginBottom: 20,
  },
  inputIcon: {
    marginRight: 12,
  },
  inputWrapper: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1.5,
    flexDirection: 'row',
    height: 56,
    paddingHorizontal: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 8,
    marginLeft: 4,
    textTransform: 'uppercase',
  },
  primaryButton: {
    alignItems: 'center',
    borderRadius: 22,
    height: 62,
    justifyContent: 'center',
    marginTop: 10,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 40,
    paddingHorizontal: 24,
    paddingTop: 10,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 21,
    marginTop: 8,
    maxWidth: 320,
    textAlign: 'center',
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    marginTop: 18,
    textAlign: 'center',
  },
});

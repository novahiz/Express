import React from 'react';
import {
  ActivityIndicator,
  Dimensions,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { BlurView } from 'expo-blur';
import { CheckCircle2, ChevronRight, Clock3, Mail, RefreshCw } from 'lucide-react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import i18n from '../../../core/i18n';
import { a11y } from '../../../core/utils/a11y';
import { AppTextInput } from '../../../core/components/ui/AppTextInput';

const { width } = Dimensions.get('window');

interface VerificationUIProps {
  colors: any;
  isDark: boolean;
  email: string;
  otpCode: string[];
  OTP_LENGTH: number;
  inputRefs: React.MutableRefObject<Array<TextInput | null>>;
  loading: boolean;
  timer: number;
  isResendingEmail: boolean;
  handleCodeChange: (text: string, index: number) => void;
  handleKeyPress: (e: any, index: number) => void;
  handleVerify: () => void;
  handleResend: () => void;
}

export const VerificationUI: React.FC<VerificationUIProps> = ({
  colors,
  isDark,
  email,
  otpCode,
  OTP_LENGTH,
  inputRefs,
  loading,
  timer,
  isResendingEmail,
  handleCodeChange,
  handleKeyPress,
  handleVerify,
  handleResend,
}) => {
  const isIncomplete = otpCode.some((digit) => !digit);
  const countdownText = timer > 0 ? `00:${String(timer).padStart(2, '0')}` : 'Disponible';

  const otpAutofillProps = Platform.select({
    ios: { textContentType: 'oneTimeCode' as const },
    android: { autoComplete: 'sms-otp' as const },
    web: { autoComplete: 'one-time-code' as const },
    default: {},
  });

  return (
    <View style={styles.container}>
      <Animated.View entering={FadeInUp.delay(160).duration(550)} style={styles.header}>
        <View style={[styles.badge, { backgroundColor: `${colors.primary}14` }]}>
          <Mail size={24} color={colors.primary} />
        </View>
        <Text style={[styles.eyebrow, { color: colors.primary }]}>{i18n.t('auth.verification.eyebrow')}</Text>
        <Text style={[styles.title, { color: colors.text }]}>{i18n.t('auth.verification.title')}</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          {i18n.t('auth.verification.subtitle', { count: OTP_LENGTH })}
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(260).duration(600)} style={styles.content}>
        <BlurView
          intensity={isDark ? 24 : 68}
          tint={isDark ? 'dark' : 'light'}
          style={[
            styles.card,
            {
              borderColor: isDark ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.72)',
              backgroundColor: isDark ? 'rgba(17,24,39,0.42)' : 'rgba(255,255,255,0.72)',
            },
          ]}
        >
          <View
            style={[
              styles.emailPill,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,247,237,0.92)',
                borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#FED7AA',
              },
            ]}
          >
            <Mail size={15} color={colors.primary} />
            <Text style={[styles.emailText, { color: colors.text }]} numberOfLines={1}>
              {email}
            </Text>
          </View>

          <View
            style={[
              styles.infoBand,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(249,250,251,0.9)',
                borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#E5E7EB',
              },
            ]}
          >
            <View style={styles.infoCell}>
              <Clock3 size={16} color={colors.primary} />
              <Text style={[styles.infoLabel, { color: colors.muted }]}>{i18n.t('auth.verification.resend_label')}</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{countdownText}</Text>
            </View>
            <View style={[styles.infoDivider, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#E5E7EB' }]} />
            <View style={styles.infoCell}>
              <CheckCircle2 size={16} color={colors.primary} />
              <Text style={[styles.infoLabel, { color: colors.muted }]}>{i18n.t('auth.verification.format_label')}</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>{i18n.t('auth.verification.digits_format', { count: OTP_LENGTH })}</Text>
            </View>
          </View>

          <View style={styles.otpContainer}>
            {otpCode.map((digit, index) => (
              <AppTextInput
                key={index}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                style={[
                  styles.otpBox,
                  {
                    width: (width - 88 - (OTP_LENGTH - 1) * 8) / OTP_LENGTH,
                    color: colors.text,
                    backgroundColor: isDark ? 'rgba(15,23,42,0.62)' : '#FFFFFF',
                    borderColor: digit ? colors.primary : isDark ? 'rgba(255,255,255,0.10)' : '#E5E7EB',
                  },
                ]}
                value={digit}
                onChangeText={(text) => handleCodeChange(text, index)}
                onKeyPress={(e) => handleKeyPress(e, index)}
                keyboardType="number-pad"
                inputMode="numeric"
                maxLength={OTP_LENGTH}
                selectTextOnFocus
                {...a11y.input(`Code chiffre ${index + 1} sur ${OTP_LENGTH}`, `Entrez le chiffre ${index + 1} du code de vérification`)}
                {...(otpAutofillProps as any)}
              />
            ))}
          </View>

          <Text style={[styles.helpText, { color: colors.muted }]}>
            {i18n.t('auth.verification.help')}
          </Text>

          <TouchableOpacity
            onPress={handleVerify}
            disabled={loading || isIncomplete}
            style={[
              styles.verifyButton,
              { backgroundColor: colors.primary },
              (loading || isIncomplete) && styles.disabledButton,
            ]}
            {...a11y.button(i18n.t('auth.verification.submit'), loading ? 'Vérification en cours' : 'Valider le code de vérification')}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <View style={styles.buttonInner}>
                <Text style={styles.buttonText}>{i18n.t('auth.verification.submit')}</Text>
                <ChevronRight size={20} color="#FFFFFF" />
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity
            onPress={handleResend}
            disabled={timer > 0 || isResendingEmail}
            style={[
              styles.resendButton,
              {
                backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.84)',
                borderColor: isDark ? 'rgba(255,255,255,0.08)' : '#E5E7EB',
              },
              (timer > 0 || isResendingEmail) && styles.disabledResend,
            ]}
            {...a11y.button(
              timer > 0 ? `Renvoyer dans ${timer}s` : i18n.t('auth.verification.resend'),
              'Renvoyer un nouveau code de vérification'
            )}
          >
            <RefreshCw size={16} color={colors.primary} />
            <Text style={[styles.resendText, { color: colors.primary }]}>
              {isResendingEmail
                ? i18n.t('auth.verification.sending')
                : timer > 0
                  ? i18n.t('auth.verification.resend_in', { seconds: timer })
                  : i18n.t('auth.verification.resend')}
            </Text>
          </TouchableOpacity>
        </BlurView>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    borderRadius: 18,
    height: 58,
    justifyContent: 'center',
    marginBottom: 16,
    width: 58,
  },
  buttonInner: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
  card: {
    borderRadius: 32,
    borderWidth: 1,
    overflow: 'hidden',
    padding: 22,
    ...Platform.select({
      android: { elevation: 10 },
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: 0.12,
        shadowRadius: 22,
      },
    }),
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
  },
  content: {
    width: '100%',
  },
  disabledButton: {
    opacity: 0.55,
  },
  disabledResend: {
    opacity: 0.6,
  },
  emailPill: {
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    height: 48,
    paddingHorizontal: 14,
  },
  emailText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
  },
  eyebrow: {
    fontSize: 13,
    fontWeight: '800',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
    marginTop: 28,
  },
  helpText: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 18,
    textAlign: 'center',
  },
  infoBand: {
    alignItems: 'stretch',
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 16,
    paddingVertical: 10,
  },
  infoCell: {
    alignItems: 'center',
    flex: 1,
    gap: 3,
    justifyContent: 'center',
  },
  infoDivider: {
    marginVertical: 8,
    width: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
  },
  infoValue: {
    fontSize: 15,
    fontWeight: '800',
  },
  otpBox: {
    borderRadius: 16,
    borderWidth: 1.5,
    fontSize: 22,
    fontWeight: '900',
    height: 58,
    textAlign: 'center',
  },
  otpContainer: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: 24,
  },
  resendButton: {
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    height: 52,
    justifyContent: 'center',
    marginTop: 12,
  },
  resendText: {
    fontSize: 14,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    marginTop: 10,
    maxWidth: 320,
    textAlign: 'center',
  },
  title: {
    fontSize: 30,
    fontWeight: '900',
    textAlign: 'center',
  },
  verifyButton: {
    alignItems: 'center',
    borderRadius: 18,
    height: 58,
    justifyContent: 'center',
    marginTop: 22,
  },
});

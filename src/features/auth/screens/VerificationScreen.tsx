import React, { useState, useRef, useEffect } from 'react';
import { 
  View, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView,
  TouchableOpacity,
  TextInput
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ChevronLeft } from 'lucide-react-native';
import { useTheme } from '../../../core/theme/ThemeContext';
import { a11y } from '../../../core/utils/a11y';
import { RootStackParamList } from '../../../navigation/types';
import { supabase } from '../../../core/lib/supabase';
import AppBackground from '../../../core/components/AppBackground';
import ModernToast, { ToastRef } from '../../../core/components/ModernToast';
import { VerificationUI } from '../components/VerificationUI';
import { useAuthStore } from '../../../core/store/use-auth-store';
import i18n from '../../../core/i18n';
import { translateSupabaseError } from '../../../core/i18n/translate-supabase-error';
import {
  AUTH_OTP_LENGTH,
  beginPasswordRecovery,
  resendOtpCode,
  verifyOtpCode,
} from '../services/auth-flow';

const OTP_LENGTH = AUTH_OTP_LENGTH;

export const VerificationScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<any>();
  const { colors, isDark } = useTheme();
  const syncUserWithSupabase = useAuthStore((state) => state.syncUserWithSupabase);
  const beginPasswordRecoverySession = useAuthStore((state) => state.beginPasswordRecoverySession);
  const cancelPasswordRecoverySession = useAuthStore((state) => state.cancelPasswordRecoverySession);
  
  const [otpCode, setOtpCode] = useState<string[]>(new Array(OTP_LENGTH).fill(''));
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(60);
  const [isResendingEmail, setIsResendingEmail] = useState(false);
  
  const toastRef = useRef<ToastRef>(null);
  const inputRefs = useRef<Array<TextInput | null>>([]);
  
  const { email } = route.params || { email: '' };
  const isRecoveryFlow = route.params?.type === 'recovery';

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (timer > 0) {
      interval = setInterval(() => setTimer(prev => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const showToast = (msg: string, type: 'success' | 'error' | 'info' | 'warning' = 'error') => {
    toastRef.current?.show(msg, type);
  };

  const handleCodeChange = (text: string, index: number) => {
    const digits = text.replace(/\D/g, '');
    const newOtpCode = [...otpCode];

    // Allow paste or fast typing (multiple digits in one field), fill forward from current index.
    if (digits.length > 1) {
      const sliced = digits.slice(0, OTP_LENGTH - index).split('');

      sliced.forEach((char, offset) => {
        const pos = index + offset;
        if (pos < OTP_LENGTH) newOtpCode[pos] = char;
      });

      // Clear any remaining boxes after the paste span if we pasted from the middle.
      // (Prevents mixing old digits when user pastes partial code.)
      const end = Math.min(index + sliced.length, OTP_LENGTH);
      for (let i = end; i < OTP_LENGTH; i += 1) {
        // Keep existing values if user is pasting at the end and remaining should stay.
        // Only clear when we pasted starting at 0 (fresh attempt).
        if (index === 0) newOtpCode[i] = '';
      }

      setOtpCode(newOtpCode);

      const nextIndex = Math.min(index + sliced.length, OTP_LENGTH - 1);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    newOtpCode[index] = digits;
    setOtpCode(newOtpCode);

    if (digits !== '' && index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && otpCode[index] === '' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const fullCode = otpCode.join('');
    if (fullCode.length !== OTP_LENGTH) {
      showToast(i18n.t('auth.alerts.verification_code_incomplete'), 'warning');
      return;
    }

    setLoading(true);
    const { error } = isRecoveryFlow
      ? await beginPasswordRecovery(supabase, {
        email,
        token: fullCode,
        markRecovery: beginPasswordRecoverySession,
        clearRecovery: cancelPasswordRecoverySession,
      })
      : await verifyOtpCode(supabase, {
        email,
        token: fullCode,
        flow: 'signup',
      });

    setLoading(false);

    if (error) {
      showToast(translateSupabaseError(error.message), 'error');
    } else {
      if (isRecoveryFlow) {
        navigation.replace('ResetPassword');
        return;
      }

      await syncUserWithSupabase();
    }
  };

  const handleResendEmail = async () => {
    setIsResendingEmail(true);
    const { error } = await resendOtpCode(supabase, {
      email,
      flow: isRecoveryFlow ? 'recovery' : 'signup',
    });
    setIsResendingEmail(false);

    if (error) {
      showToast(translateSupabaseError(error.message), 'error');
    } else {
      setTimer(60);
      showToast(i18n.t('auth.alerts.verification_code_resent'), 'success');
    }
  };

  const uiProps = {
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
    handleResend: handleResendEmail,
  };

  return (
    <View style={styles.container}>
      <AppBackground variant="welcome" />
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={[styles.backButton, { backgroundColor: isDark ? 'rgba(255,255,255,0.1)' : '#FFF' }]}
              {...a11y.button('Retour')}
            >
              <ChevronLeft size={24} color={colors.text} />
            </TouchableOpacity>

            <VerificationUI {...uiProps} />
          </ScrollView>
        </KeyboardAvoidingView>
        <ModernToast ref={toastRef} />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  backButton: {
    alignItems: 'center',
    borderRadius: 14,
    height: 44,
    justifyContent: 'center',
    marginLeft: 20,
    marginTop: 10,
    width: 44,
  },
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  }
});

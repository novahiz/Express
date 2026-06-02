import { useState, useRef } from 'react';
import { Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { supabase } from '../lib/supabase';
import { ToastRef } from '../components/ModernToast';
import i18n from '../i18n';
import { translateSupabaseError } from '../i18n/translate-supabase-error';
import { requestPasswordRecoveryCode } from '../../features/auth/services/auth-flow';

export type UserType = 'client' | 'enterprise';

export function useAuth() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [userType, setUserType] = useState<UserType>('client');
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [countryCode, setCountryCode] = useState<any>('BJ');
  const [callingCode, setCallingCode] = useState('229');

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: '',
    phone: '',
    city: '',
    country: 'Bénin',
    gender: 'M' as 'M' | 'F' | 'O' | 'P' | '',
    ifu: '',
  });

  const toastRef = useRef<ToastRef>(null);

  const showToast = (msg: string, type: 'success' | 'error' | 'info' | 'warning' = 'error') => {
    toastRef.current?.show(msg, type);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAuth = async () => {
    if (isLogin) {
      if (!formData.email.trim() || !formData.password.trim()) {
        showToast(i18n.t('auth.alerts.fill_all_fields'), 'warning');
        return;
      }
      // Email format validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        showToast(i18n.t('auth.alerts.invalid_email_format') || 'Format email invalide.', 'warning');
        return;
      }
      setLoading(true);
      const { error } = await supabase.auth.signInWithPassword({
        email: formData.email.trim(),
        password: formData.password,
      });
      setLoading(false);
      if (error) {
        if (error.message.includes('Email not confirmed')) {
          navigation.navigate('Verification', { 
            email: formData.email.trim(),
            type: 'signup'
          });
          return;
        }
        showToast(translateSupabaseError(error.message), 'error');
      } else {
        // AppNavigator + auth store handle redirection when session updates.
        // Avoid navigating to MainTabs here because that route isn't mounted
        // until `isAuthenticated` becomes true, which can cause "action not handled"
        // errors on web/native.
      }
    } else {
      // SignUp
      const isEnterprise = userType === 'enterprise';
      
      if (!formData.fullName.trim()) {
        showToast(i18n.t(isEnterprise ? 'auth.alerts.enterprise_name_required' : 'auth.alerts.full_name_required'), 'warning');
        return;
      }
      if (!formData.email.trim()) {
        showToast(i18n.t('auth.alerts.email_required'), 'warning');
        return;
      }
      // Email format validation (signup)
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email.trim())) {
        showToast(i18n.t('auth.alerts.invalid_email_format') || 'Format email invalide.', 'warning');
        return;
      }
      if (!formData.phone.trim()) {
        showToast(i18n.t('auth.alerts.phone_required'), 'warning');
        return;
      }
      if (!formData.city.trim()) {
        showToast(i18n.t('auth.alerts.city_required'), 'warning');
        return;
      }
      if (!isEnterprise && !formData.gender) {
        showToast(i18n.t('auth.alerts.gender_required'), 'warning');
        return;
      }
      if (isEnterprise && Platform.OS === 'android' && !formData.ifu.trim()) {
        showToast(i18n.t('auth.alerts.ifu_required'), 'warning');
        return;
      }
      if (!formData.password.trim()) {
        showToast(i18n.t('auth.alerts.password_required'), 'warning');
        return;
      }
      
      const hasUppercase = /[A-Z]/.test(formData.password);
      const hasLowercase = /[a-z]/.test(formData.password);
      const hasNumber = /[0-9]/.test(formData.password);
      const isLongEnough = formData.password.length >= 8;

      if (!isLongEnough) {
        showToast(i18n.t('auth.alerts.password_min_8'), 'warning');
        return;
      }
      if (!hasUppercase) {
        showToast(i18n.t('auth.alerts.password_uppercase'), 'warning');
        return;
      }
      if (!hasLowercase) {
        showToast(i18n.t('auth.alerts.password_lowercase'), 'warning');
        return;
      }
      if (!hasNumber) {
        showToast(i18n.t('auth.alerts.password_number'), 'warning');
        return;
      }

      setLoading(true);
      const { data, error } = await supabase.auth.signUp({
        email: formData.email.trim(),
        password: formData.password,
        options: {
          data: {
            full_name: formData.fullName.trim(),
            user_type: userType,
            country: formData.country,
            city: formData.city.trim(),
            gender: userType === 'client' ? formData.gender : null,
            phone: `+${callingCode}${formData.phone.trim()}`,
            ifu: userType === 'enterprise' ? formData.ifu.trim() : null,
            role: userType,
          }
        }
      });

      setLoading(false);
      if (error) {
        const rawMessage = error.message;
        const msg = translateSupabaseError(rawMessage);
        if (rawMessage === 'User already registered' || rawMessage.includes('already registered')) {
          navigation.navigate('UserExists', {
            conflictType: 'email',
            email: formData.email.trim(),
            phone: `+${callingCode}${formData.phone.trim()}`,
          });
          return;
        }
        showToast(msg, 'error');
      } else if (data?.user) {
        navigation.navigate('Verification', { 
          email: formData.email.trim(),
          role: userType === 'enterprise' ? 'enterprise' : 'client',
          type: 'signup'
        });
      }
    }
  };

  const handleForgotPassword = async () => {
    if (!formData.email.trim()) {
      showToast(i18n.t('auth.alerts.enter_email'), 'warning');
      return { ok: false as const, reason: 'missing_email' as const };
    }

    setLoading(true);

    try {
      const result = await requestPasswordRecoveryCode(supabase, formData.email);
      setLoading(false);

      if (result.ok) {
        showToast(i18n.t('auth.alerts.recovery_code_sent'), 'success');
        navigation.navigate('Verification', {
          email: result.email,
          type: 'recovery'
        });
        return { ok: true as const };
      }

      if (result.reason === 'send_failed') {
        showToast(translateSupabaseError(result.error?.message || ''), 'error');
      }

      return result;
    } catch (error: any) {
      setLoading(false);
      showToast(translateSupabaseError(error?.message || ''), 'error');
      return { ok: false as const, reason: 'exception' as const };
    }
  };

  const handleResetPassword = async (newPassword: string) => {
    setLoading(true);
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    setLoading(false);
    if (error) {
      showToast(translateSupabaseError(error.message), 'error');
      return false;
    }

    showToast(i18n.t('auth.alerts.password_updated'), 'success');
    return true;
  };

  return {
    isLogin,
    setIsLogin,
    loading,
    showPassword,
    setShowPassword,
    userType,
    setUserType,
    showCountryPicker,
    setShowCountryPicker,
    countryCode,
    setCountryCode,
    callingCode,
    setCallingCode,
    formData,
    handleInputChange,
    handleAuth,
    handleForgotPassword,
    handleResetPassword,
    toastRef,
    showToast,
    navigation
  };
}


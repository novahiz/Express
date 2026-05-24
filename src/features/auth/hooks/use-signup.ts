import { useState, useRef } from 'react';
import { Platform } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../navigation/types';
import { supabase } from '../../../core/lib/supabase';
import { ToastRef } from '../../../core/components/ModernToast';
import i18n from '../../../core/i18n';
import { translateSupabaseError } from '../../../core/i18n/translate-supabase-error';

type Role = 'client' | 'enterprise';
export function useSignUp() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<any>();
  
  // Step 0 is the first form page, Step 1 is the second form page.
  const [step, setStep] = useState(0);
  const [role, setRole] = useState<Role>(route.params?.role || 'client');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Added for phone country picker if needed
  const [showCountryPicker, setShowCountryPicker] = useState(false);
  const [showMainCountryPicker, setShowMainCountryPicker] = useState(false);
  const [countryCode, setCountryCode] = useState<any>('BJ');
  const [callingCode, setCallingCode] = useState('229');

  const toastRef = useRef<ToastRef>(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    companyName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    city: '',
    country: 'Bénin',
    gender: 'M',
    ifu: '',
  });

  const showToast = (msg: string, type: 'success' | 'error' | 'info' | 'warning' = 'error') => {
    toastRef.current?.show(msg, type);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (step === 0) {
      if (role === 'enterprise') {
        if (!formData.companyName.trim()) {
          showToast(i18n.t('auth.alerts.signup_company_required'), 'warning');
          return;
        }
        if (!formData.country.trim()) {
          showToast(i18n.t('auth.alerts.signup_country_required'), 'warning');
          return;
        }
        if (!formData.city.trim()) {
          showToast(i18n.t('auth.alerts.signup_city_required'), 'warning');
          return;
        }
        if (!formData.ifu.trim()) {
          showToast(i18n.t('auth.alerts.signup_ifu_required'), 'warning');
          return;
        }
      } else {
        if (!formData.firstName.trim() || !formData.lastName.trim()) {
          showToast(i18n.t('auth.alerts.signup_first_last_required'), 'warning');
          return;
        }
        if (!formData.gender) {
          showToast(i18n.t('auth.alerts.gender_required'), 'warning');
          return;
        }
        if (!formData.country.trim()) {
          showToast(i18n.t('auth.alerts.signup_country_required'), 'warning');
          return;
        }
        if (!formData.city.trim()) {
          showToast(i18n.t('auth.alerts.signup_city_required'), 'warning');
          return;
        }
      }
      setStep(1);
    } else {
      if (!formData.email.trim()) {
        showToast(i18n.t('auth.alerts.signup_email_required'), 'warning');
        return;
      }
      if (!formData.phone.trim()) {
        showToast(i18n.t('auth.alerts.signup_phone_required'), 'warning');
        return;
      }
      if (!formData.password.trim()) {
        showToast(i18n.t('auth.alerts.signup_password_required'), 'warning');
        return;
      }
      
      // Password Validation Logic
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

      if (formData.password !== formData.confirmPassword) {
        showToast(i18n.t('auth.alerts.password_mismatch'), 'warning');
        return;
      }
      handleRegister();
    }
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(step - 1);
    } else {
      navigation.goBack();
    }
  };

  const handleRegister = async () => {
    setLoading(true);
    try {
      const fullPhone = `+${callingCode}${formData.phone.trim()}`;
      const fullName = role === 'enterprise' ? formData.companyName.trim() : `${formData.firstName.trim()} ${formData.lastName.trim()}`;
      
      const { data, error } = await supabase.auth.signUp({
        email: formData.email.trim(),
        password: formData.password,
        options: {
          data: {
            full_name: fullName,
            phone: fullPhone,
            role: role,
            company_name: formData.companyName.trim(),
            ifu: formData.ifu.trim(),
            city: formData.city.trim(),
            country: formData.country,
            gender: role === 'client' ? formData.gender : null,
            user_type: role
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
            phone: fullPhone,
          });
          return;
        }
        showToast(msg, 'error');
      } else if (data?.user) {
        navigation.navigate('Verification', { 
          email: formData.email.trim(),
          role,
          type: 'signup'
        });
      }
    } catch (e) {
      setLoading(false);
      showToast(i18n.t('auth.alerts.unexpected_error'));
    }
  };

  return {
    step,
    setStep,
    role,
    setRole,
    showPassword,
    setShowPassword,
    loading,
    toastRef,
    formData,
    handleInputChange,
    handleNext,
    handleBack,
    showToast,
    showCountryPicker,
    setShowCountryPicker,
    showMainCountryPicker,
    setShowMainCountryPicker,
    countryCode,
    setCountryCode,
    callingCode,
    setCallingCode
  };
}

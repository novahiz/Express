import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Lock, Eye, EyeOff, ChevronLeft, CheckCircle2 } from 'lucide-react-native';
import { useAuth } from '../../../core/hooks/use-auth';
import { useAuthStore } from '../../../core/store/use-auth-store';
import ModernToast from '../../../core/components/ModernToast';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { useTheme } from '../../../core/theme/ThemeContext';
import i18n from '../../../core/i18n';
import { FocusableInputContainer } from '../../../core/components/ui/FocusableInputContainer';

const { width } = Dimensions.get('window');

export default function ResetPasswordScreen() {
  const { colors, isDark } = useTheme();
  const completePasswordRecoverySession = useAuthStore((state) => state.completePasswordRecoverySession);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  
  const {
    handleResetPassword,
    loading,
    toastRef,
    navigation,
    showToast,
  } = useAuth();

  const onSubmit = async () => {
    if (!newPassword || !confirmPassword) {
      showToast(i18n.t('auth.reset_password.fill_all_fields'), 'warning');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast(i18n.t('auth.reset_password.password_mismatch'), 'error');
      return;
    }
    if (newPassword.length < 8) {
      showToast(i18n.t('auth.reset_password.password_min_8'), 'warning');
      return;
    }

    const success = await handleResetPassword(newPassword);
    if (success) {
      await completePasswordRecoverySession();
      setTimeout(() => {
        navigation.replace('Login');
      }, 2000);
    }
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={isDark ? ['#111827', '#000000'] : ['#FFF7ED', '#FFFFFF']}
        style={StyleSheet.absoluteFill}
      />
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
            >
              <ChevronLeft size={24} color={colors.text} />
            </TouchableOpacity>

            <Animated.View 
              entering={FadeInDown.duration(600).springify()}
              style={styles.header}
            >
              <View style={styles.iconCircle}>
                <Lock size={32} color="#FF6B00" strokeWidth={2.5} />
              </View>
              <Text style={[styles.title, { color: colors.text }]}>Nouveau mot de passe</Text>
              <Text style={[styles.subtitle, { color: colors.muted }]}>
                Choisissez un mot de passe robuste pour protéger votre compte OM Express.
              </Text>
            </Animated.View>

            <Animated.View 
              entering={FadeInUp.delay(200).duration(600).springify()}
              style={styles.form}
            >
              <View style={styles.inputWrapper}>
                <Text style={styles.inputLabel}>Nouveau mot de passe</Text>
                <FocusableInputContainer
                  height={64}
                  borderRadius={20}
                  baseStyle={{
                    backgroundColor: isDark ? '#1F2937' : '#F9FAFB',
                    borderColor: '#F3F4F6',
                    borderWidth: 1,
                  }}
                  left={<Lock size={20} color="#FF6B00" />}
                  right={
                    <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
                      {showNewPassword ? <EyeOff size={20} color="#9CA3AF" /> : <Eye size={20} color="#9CA3AF" />}
                    </TouchableOpacity>
                  }
                  input={
                    <TextInput
                      style={[styles.input, { color: colors.text }]}
                      placeholder="••••••••"
                      placeholderTextColor="#9CA3AF"
                      value={newPassword}
                      onChangeText={setNewPassword}
                      secureTextEntry={!showNewPassword}
                    />
                  }
                />
              </View>

              <View style={styles.inputWrapper}>
                <Text style={styles.inputLabel}>Confirmer le mot de passe</Text>
                <FocusableInputContainer
                  height={64}
                  borderRadius={20}
                  baseStyle={{
                    backgroundColor: isDark ? '#1F2937' : '#F9FAFB',
                    borderColor: '#F3F4F6',
                    borderWidth: 1,
                  }}
                  left={<Lock size={20} color="#FF6B00" />}
                  right={
                    <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
                      {showConfirmPassword ? <EyeOff size={20} color="#9CA3AF" /> : <Eye size={20} color="#9CA3AF" />}
                    </TouchableOpacity>
                  }
                  input={
                    <TextInput
                      style={[styles.input, { color: colors.text }]}
                      placeholder="••••••••"
                      placeholderTextColor="#9CA3AF"
                      value={confirmPassword}
                      onChangeText={setConfirmPassword}
                      secureTextEntry={!showConfirmPassword}
                    />
                  }
                />
              </View>

              <View style={styles.requirements}>
                <View style={styles.requirementRow}>
                  <CheckCircle2 size={14} color={newPassword.length >= 8 ? "#10B981" : "#D1D5DB"} />
                  <Text style={[styles.requirementText, { color: newPassword.length >= 8 ? "#059669" : "#9CA3AF" }]}>
                    Au moins 8 caractères
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.submitButton}
                onPress={onSubmit}
                disabled={loading}
              >
                <LinearGradient
                  colors={['#FF6B00', '#C2410C']}
                  style={styles.gradientButton}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.submitButtonText}>Mettre à jour le mot de passe</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>
          </ScrollView>
        </KeyboardAvoidingView>
        <ModernToast ref={toastRef} />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    alignItems: 'center',
    marginBottom: 40,
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FFEDD5',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 4,
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  form: {
    gap: 24,
  },
  inputWrapper: {
    gap: 8,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#374151',
    marginLeft: 4,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    paddingHorizontal: 16,
    height: 64,
    borderWidth: 1,
    borderColor: '#F3F4F6',
  },
  inputIcon: {
    marginRight: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
  },
  requirements: {
    marginTop: -8,
    paddingLeft: 8,
  },
  requirementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  requirementText: {
    fontSize: 13,
    fontWeight: '600',
  },
  submitButton: {
    height: 64,
    borderRadius: 22,
    overflow: 'hidden',
    marginTop: 10,
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 5,
  },
  gradientButton: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});

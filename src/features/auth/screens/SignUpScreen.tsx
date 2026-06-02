import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView, 
  Dimensions, 
  ActivityIndicator 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, ArrowRight, CheckCircle2 } from 'lucide-react-native';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import ModernToast from '../../../core/components/ModernToast';
import { useAuth } from '../hooks/use-signup';
import { a11y } from '../../../core/utils/a11y';
import { SignUpSteps } from '../components/SignUpSteps';
import CountryPicker, { DARK_THEME, DEFAULT_THEME } from 'react-native-country-picker-modal';
import { CountrySelectionModal, Country } from '../components/CountrySelectionModal';

const { width } = Dimensions.get('window');

export function SignUpScreen() {
  const { colors } = useTheme();
  const {
    step,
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
    showCountryPicker,
    setShowCountryPicker,
    showMainCountryPicker,
    setShowMainCountryPicker,
    countryCode,
    setCountryCode,
    callingCode,
    setCallingCode
  } = useSignUp();
  
  const isDark = colors.background === '#111827'; // rough check or use hook if available

  const onCountrySelect = (country: Country) => {
    handleInputChange('country', country.name);
    // Optionally update the phone calling code too if it's the same country
    setCountryCode(country.code as any);
    setCallingCode(country.callingCode);
  };

  return (
    <View style={styles.container}>
      <AppBackground variant="welcome" />
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={handleBack}
            style={styles.backBtn}
            accessibilityLabel="Retour"
            accessibilityRole="button"
          >
            <ChevronLeft size={28} color={colors.text} />
          </TouchableOpacity>
          
          <View style={styles.progressContainer}>
            {[0, 1].map((i) => (
              <View 
                key={i} 
                style={[
                  styles.progressDot, 
                  { backgroundColor: step >= i ? colors.primary : colors.border },
                  step === i && { width: 30 }
                ]} 
              />
            ))}
          </View>
        </View>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {step === 0 && (
              <Step1 
                formData={formData} 
                handleInputChange={handleInputChange} 
                role={role} 
                onCountryPress={() => setShowMainCountryPicker(true)}
              />
            )}
            {step === 1 && (
              <Step2 
                formData={formData} 
                handleInputChange={handleInputChange} 
                showPassword={showPassword} 
                setShowPassword={setShowPassword} 
                role={role}
                showCountryPicker={showCountryPicker}
                setShowCountryPicker={setShowCountryPicker}
                countryCode={countryCode}
                setCountryCode={setCountryCode}
                callingCode={callingCode}
                setCallingCode={setCallingCode}
              />
            )}

            <View style={styles.footer}>
              <TouchableOpacity
                style={[styles.nextBtn, { backgroundColor: colors.primary }]}
                onPress={handleNext}
                disabled={loading}
                {...a11y.button(loading ? 'Chargement...' : 'Continuer', 'Passer à l\'étape suivante')}
              >
                {loading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <>
                    <Text style={styles.nextBtnText}>
                      {step === 1 ? "Finaliser l'inscription" : "Continuer"}
                    </Text>
                    {step === 1 ? <CheckCircle2 size={22} color="#FFF" /> : <ArrowRight size={22} color="#FFF" />}
                  </>
                )}
              </TouchableOpacity>

              <Text style={[styles.footerInfo, { color: colors.muted }]}>
                Étape {step + 1} sur 2
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
      <ModernToast ref={toastRef} />
      
      <CountrySelectionModal
        visible={showMainCountryPicker}
        onClose={() => setShowMainCountryPicker(false)}
        onSelect={onCountrySelect}
      />

      <CountryPicker
        countryCode={countryCode as any}
        withFilter
        withFlag
        withCallingCode
        withEmoji
        onSelect={(country) => {
          setCountryCode(country.cca2 as any);
          setCallingCode(country.callingCode?.[0] || '');
          setShowCountryPicker(false);
        }}
        visible={showCountryPicker}
        onClose={() => setShowCountryPicker(false)}
        theme={isDark ? DARK_THEME : DEFAULT_THEME}
        containerButtonStyle={{ display: 'none' }}
        translation="fra"
      />
    </View>

  );
}

const styles = StyleSheet.create({
  backBtn: { alignItems: 'center', borderRadius: 22, height: 44, justifyContent: 'center', width: 44 },
  container: { flex: 1 },
  footer: { gap: 16, marginTop: 40 },
  footerInfo: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
  header: { 
    alignItems: 'center', 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    paddingBottom: 20, 
    paddingHorizontal: 24, 
    paddingTop: 12 
  },
  nextBtn: { 
    alignItems: 'center', 
    borderRadius: 24, 
    elevation: 4, 
    flexDirection: 'row', 
    gap: 12, 
    height: 64,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8
  },
  nextBtnText: { color: '#FFF', fontSize: 17, fontWeight: '800' },
  progressContainer: { flexDirection: 'row', gap: 8 },
  progressDot: { borderRadius: 3, height: 6, width: 6 },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingBottom: 40, paddingHorizontal: 24, paddingTop: 10 }
});


import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  KeyboardAvoidingView, 
  Platform, 
  ActivityIndicator 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, ArrowRight, CheckCircle } from 'lucide-react-native';
import { useTheme } from '../../../core/theme/ThemeContext';
import { a11y } from '../../../core/utils/a11y';
import AppBackground from '../../../core/components/AppBackground';
import { useOrderForm } from '../hooks/use-order-form';
import { OrderStep1, OrderStep2, OrderStep3 } from '../components/OrderSteps';

export const NewOrderScreen: React.FC = () => {
  const { colors } = useTheme();
  const {
    step,
    formData,
    handleInputChange,
    nextStep,
    prevStep,
    calculateTotal,
    handleCreateOrder,
    isSubmitting,
    addresses
  } = useOrderForm();

  return (
    <View style={styles.container}>
      <AppBackground variant="welcome" />
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right', 'bottom']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={prevStep} style={styles.backBtn} {...a11y.button('Retour')}>
            <ChevronLeft size={28} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Nouvelle Expédition</Text>
          <View style={{ width: 44 }} />
        </View>

        <View style={styles.progressBar}>
          {[1, 2, 3].map((i) => (
            <View 
              key={i} 
              style={[
                styles.progressSegment, 
                { backgroundColor: step >= i ? colors.primary : colors.border }
              ]} 
            />
          ))}
        </View>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView 
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {step === 1 && <OrderStep1 formData={formData} handleInputChange={handleInputChange} addresses={addresses} />}
            {step === 2 && <OrderStep2 formData={formData} handleInputChange={handleInputChange} />}
            {step === 3 && <OrderStep3 formData={formData} handleInputChange={handleInputChange} calculateTotal={calculateTotal} />}

            <View style={styles.footer}>
              <TouchableOpacity
                style={[styles.nextBtn, { backgroundColor: colors.primary }]}
                onPress={step === 3 ? handleCreateOrder : nextStep}
                disabled={isSubmitting}
                {...a11y.button(
                  step === 3 ? 'Confirmer la commande' : 'Continuer',
                  isSubmitting ? 'Envoi en cours' : `Étape ${step} sur 3`
                )}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <>
                    <Text style={styles.nextBtnText}>
                      {step === 3 ? "Confirmer la commande" : "Continuer"}
                    </Text>
                    {step === 3 ? <CheckCircle size={22} color="#FFF" /> : <ArrowRight size={22} color="#FFF" />}
                  </>
                )}
              </TouchableOpacity>
              
              <Text style={[styles.stepIndicator, { color: colors.muted }]}>
                Étape {step} sur 3
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  backBtn: { alignItems: 'center', borderRadius: 22, height: 44, justifyContent: 'center', width: 44 },
  container: { flex: 1 },
  footer: { gap: 16, marginTop: 40 },
  header: { 
    alignItems: 'center', 
    flexDirection: 'row', 
    justifyContent: 'space-between', 
    paddingBottom: 20, 
    paddingHorizontal: 24, 
    paddingTop: 12 
  },
  headerTitle: { fontSize: 18, fontWeight: '800' },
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
  progressBar: { flexDirection: 'row', gap: 4, height: 4, marginBottom: 24, paddingHorizontal: 24 },
  progressSegment: { borderRadius: 2, flex: 1 },
  scrollContent: { paddingBottom: 40, paddingHorizontal: 24, paddingTop: 10 },
  stepIndicator: { fontSize: 13, fontWeight: '600', textAlign: 'center' }
});


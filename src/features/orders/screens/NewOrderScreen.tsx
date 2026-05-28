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
          <TouchableOpacity onPress={prevStep} style={styles.backBtn}>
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
  container: { flex: 1 },
  header: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 24, 
    paddingTop: 12, 
    paddingBottom: 20 
  },
  headerTitle: { fontSize: 18, fontWeight: '800' },
  backBtn: { width: 44, height: 44, borderRadius: 22, justifyContent: 'center', alignItems: 'center' },
  progressBar: { flexDirection: 'row', height: 4, gap: 4, paddingHorizontal: 24, marginBottom: 24 },
  progressSegment: { flex: 1, borderRadius: 2 },
  scrollContent: { paddingHorizontal: 24, paddingTop: 10, paddingBottom: 40 },
  footer: { marginTop: 40, gap: 16 },
  nextBtn: { 
    height: 64, 
    borderRadius: 24, 
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'center', 
    gap: 12,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8
  },
  nextBtnText: { color: '#FFF', fontSize: 17, fontWeight: '800' },
  stepIndicator: { textAlign: 'center', fontSize: 13, fontWeight: '600' }
});


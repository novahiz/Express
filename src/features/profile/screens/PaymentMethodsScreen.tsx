import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Platform 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  ArrowLeft, 
  CreditCard, 
  Plus, 
  Smartphone, 
  ShieldCheck,
  CheckCircle2,
  Trash2
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';

export const PaymentMethodsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { colors, isDark } = useTheme();

  const methods = [
    { id: '1', type: 'MoMo', provider: 'MTN Benin', number: '+229 97 XX XX 01', isDefault: true },
    { id: '2', type: 'Flooz', provider: 'Moov Africa', number: '+229 95 XX XX 88', isDefault: false },
  ];

  return (
    <View style={styles.container}>
      <AppBackground variant="welcome" />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Modes de Paiement</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>Moyens de paiement enregistrés</Text>

          {methods.map((item, index) => (
            <Animated.View 
              key={item.id}
              entering={FadeInDown.delay(index * 100).duration(600)}
              style={[styles.card, { backgroundColor: isDark ? colors.card : '#F9FAFB', borderColor: colors.border }]}
            >
              <View style={[styles.cardIcon, { backgroundColor: isDark ? colors.background : '#FFFFFF' }]}>
                <Smartphone size={24} color={colors.primary} />
              </View>
              <View style={styles.cardInfo}>
                <Text style={[styles.cardName, { color: colors.text }]}>{item.provider}</Text>
                <Text style={[styles.cardNumber, { color: colors.muted }]}>{item.number}</Text>
                {item.isDefault && (
                  <View style={styles.defaultBadge}>
                    <Text style={styles.defaultText}>Par défaut</Text>
                  </View>
                )}
              </View>
              <TouchableOpacity style={styles.deleteBtn}>
                <Trash2 size={20} color={colors.muted} />
              </TouchableOpacity>
            </Animated.View>
          ))}

          <TouchableOpacity style={[styles.addButton, { borderColor: colors.border, backgroundColor: isDark ? colors.card : 'transparent' }]}>
            <Plus size={20} color={colors.primary} />
            <Text style={[styles.addButtonText, { color: colors.primary }]}>Ajouter un nouveau mode</Text>
          </TouchableOpacity>

          <View style={[styles.secureBanner, { backgroundColor: isDark ? 'rgba(16,185,129,0.14)' : '#F0FDF4' }]}>
            <ShieldCheck size={20} color="#10B981" />
            <Text style={[styles.secureText, { color: isDark ? '#86EFAC' : '#166534' }]}>Vos transactions sont sécurisées par cryptage SSL.</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  addButton: {
    alignItems: 'center',
    borderRadius: 20,
    borderStyle: 'dashed',
    borderWidth: 2,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'center',
    marginTop: 10,
    padding: 18,
  },
  addButtonText: { color: '#FF6B00', fontSize: 16, fontWeight: '700' },
  backButton: { padding: 8 },
  card: {
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 16,
    padding: 16,
  },
  cardIcon: { alignItems: 'center', borderRadius: 15, height: 50, justifyContent: 'center', width: 50 },
  cardInfo: { flex: 1, marginLeft: 15 },
  cardName: { fontSize: 16, fontWeight: '700' },
  cardNumber: { fontSize: 14, marginTop: 2 },
  container: { flex: 1 },
  defaultBadge: { alignSelf: 'flex-start', backgroundColor: '#ECFDF5', borderRadius: 6, marginTop: 6, paddingHorizontal: 8, paddingVertical: 2 },
  defaultText: { color: '#10B981', fontSize: 10, fontWeight: '700' },
  deleteBtn: { padding: 8 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 20, fontWeight: '800' },
  scrollContent: { padding: 24 },
  sectionTitle: { fontSize: 14, fontWeight: '700', marginBottom: 20, textTransform: 'uppercase' },
  secureBanner: { alignItems: 'center', borderRadius: 16, flexDirection: 'row', gap: 12, marginTop: 40, padding: 16 },
  secureText: { flex: 1, fontSize: 13, fontWeight: '500' },
});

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
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 20, fontWeight: '800' },
  backButton: { padding: 8 },
  scrollContent: { padding: 24 },
  sectionTitle: { fontSize: 14, fontWeight: '700', marginBottom: 20, textTransform: 'uppercase' },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
  },
  cardIcon: { width: 50, height: 50, borderRadius: 15, justifyContent: 'center', alignItems: 'center' },
  cardInfo: { flex: 1, marginLeft: 15 },
  cardName: { fontSize: 16, fontWeight: '700' },
  cardNumber: { fontSize: 14, marginTop: 2 },
  defaultBadge: { backgroundColor: '#ECFDF5', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6, alignSelf: 'flex-start', marginTop: 6 },
  defaultText: { color: '#10B981', fontSize: 10, fontWeight: '700' },
  deleteBtn: { padding: 8 },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 18,
    borderRadius: 20,
    borderWidth: 2,
    borderStyle: 'dashed',
    marginTop: 10,
    gap: 10,
  },
  addButtonText: { color: '#FF6B00', fontSize: 16, fontWeight: '700' },
  secureBanner: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 16, marginTop: 40, gap: 12 },
  secureText: { flex: 1, fontSize: 13, fontWeight: '500' },
});

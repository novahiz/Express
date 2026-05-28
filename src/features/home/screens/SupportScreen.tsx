import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Linking, 
  Alert,
  Dimensions
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  ChevronLeft, 
  Headset, 
  MessageCircle, 
  Phone, 
  Mail, 
  HelpCircle,
  AlertCircle,
  ChevronRight
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Animated, { FadeInUp, FadeInDown } from 'react-native-reanimated';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';

const { width } = Dimensions.get('window');

const SUPPORT_OPTIONS = [
  { id: 'chat', title: 'Chat en direct', desc: 'Discutez avec un conseiller', icon: MessageCircle, color: '#FF6B00' },
  { id: 'phone', title: 'Appeler le support', desc: 'Lun - Ven, 8h à 18h', icon: Phone, color: '#10B981' },
  { id: 'email', title: 'Email', desc: 'support@om-express.com', icon: Mail, color: '#F59E0B' },
  { id: 'faq', title: 'FAQ', desc: 'Questions fréquentes', icon: HelpCircle, color: '#8B5CF6' },
];

const FAQ_ITEMS = [
  { question: 'Comment annuler une commande ?', answer: 'Ouvrez le détail de la commande, puis appuyez sur Annuler tant que la livraison n est pas terminée.' },
  { question: 'Comment suivre mon colis ?', answer: 'Ouvrez une commande active depuis Accueil ou Commandes pour voir son statut et contacter le coursier.' },
  { question: 'Quels paiements sont acceptés ?', answer: 'Espèces, portefeuille, MTN MoMo et MOOV Money selon disponibilité plateforme.' },
];

export const SupportScreen: React.FC = () => {
  const navigation = useNavigation();
  const { colors, isDark } = useTheme();
  const [showFaq, setShowFaq] = useState(false);

  return (
    <View style={styles.container}>
      <AppBackground variant="welcome" />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.backButton, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F9FAFB' }]}
          >
            <ChevronLeft size={28} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Support & Aide</Text>
          <View style={{ width: 40 }} />
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <View style={styles.heroSection}>
            <Animated.View 
              entering={FadeInDown.duration(600).springify()}
              style={[styles.heroIcon, { backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FFEDD5' }]}
            >
              <Headset size={40} color={colors.primary} />
            </Animated.View>
            <Animated.Text 
              entering={FadeInDown.delay(100).duration(600)}
              style={[styles.heroTitle, { color: colors.text }]}
            >
              Comment pouvons-nous vous aider ?
            </Animated.Text>
            <Animated.Text 
              entering={FadeInDown.delay(200).duration(600)}
              style={[styles.heroDesc, { color: colors.muted }]}
            >
              Notre équipe est disponible 7j/7 pour vous assister dans vos courses et répondre à vos questions.
            </Animated.Text>
          </View>

          <View style={styles.optionsGrid}>
            {SUPPORT_OPTIONS.map((option, index) => (
              <Animated.View 
                key={option.id}
                entering={FadeInUp.delay(300 + index * 100).duration(600).springify()}
                style={[
                  styles.optionCard,
                  {
                    backgroundColor: isDark ? colors.card : '#F9FAFB',
                    borderColor: colors.border,
                  },
                ]}
              >
                <TouchableOpacity 
                  style={styles.optionContent}
                  onPress={() => {
                    if (option.id === 'phone') Linking.openURL('tel:+22900000000');
                    if (option.id === 'email') Linking.openURL('mailto:support@om-express.com');
                    if (option.id === 'chat') Linking.openURL('mailto:support@om-express.com?subject=Chat%20support%20OM%20Express');
                    if (option.id === 'faq') setShowFaq((value) => !value);
                  }}
                >
                  <View style={[styles.iconWrapper, { backgroundColor: `${option.color}15` }]}>
                    <option.icon size={28} color={option.color} />
                  </View>
                  <Text style={[styles.optionTitle, { color: colors.text }]}>{option.title}</Text>
                  <Text style={[styles.optionDesc, { color: colors.muted }]} numberOfLines={2}>{option.desc}</Text>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>

          {showFaq && (
            <View style={[styles.faqBox, { backgroundColor: isDark ? colors.card : '#F9FAFB', borderColor: colors.border }]}>
              {FAQ_ITEMS.map((item) => (
                <View key={item.question} style={styles.faqItem}>
                  <Text style={[styles.faqQuestion, { color: colors.text }]}>{item.question}</Text>
                  <Text style={[styles.faqAnswer, { color: colors.muted }]}>{item.answer}</Text>
                </View>
              ))}
            </View>
          )}

          <Animated.View entering={FadeInUp.delay(800).duration(600)}>
            <TouchableOpacity 
              style={[styles.emergencyButton, { backgroundColor: '#EF4444' }]}
              onPress={() => Linking.openURL('tel:+22912345678')}
            >
              <AlertCircle size={24} color="#FFF" />
              <Text style={styles.emergencyText}>Signaler un incident urgent</Text>
            </TouchableOpacity>
          </Animated.View>

          <View style={styles.footerInfo}>
            <Text style={[styles.versionText, { color: colors.muted }]}>Version 1.0.0 (Build 42)</Text>
            <Text style={[styles.copyrightText, { color: isDark ? colors.border : '#D1D5DB' }]}>© 2024 OM Express. Tous droits réservés.</Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { 
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: { 
    fontSize: 20, 
    fontWeight: '800' as any,
  },
  backButton: { 
    padding: 8,
    borderRadius: 12,
  },
  scrollContent: { 
    paddingHorizontal: 24,
    paddingBottom: 40 
  },
  heroSection: {
    alignItems: 'center',
    marginBottom: 32,
    marginTop: 16,
  },
  heroIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 2,
  },
  heroTitle: {
    fontSize: 24,
    fontWeight: '800' as any,
    textAlign: 'center',
    marginBottom: 12,
  },
  heroDesc: {
    fontSize: 15,
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 22,
    fontWeight: '500' as any,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 16,
  },
  optionCard: {
    width: (width - 64) / 2,
    borderRadius: 28,
    padding: 20,
    borderWidth: 1,
  },
  optionContent: {
    alignItems: 'center',
  },
  iconWrapper: {
    width: 56,
    height: 56,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '700' as any,
    marginBottom: 6,
    textAlign: 'center',
  },
  optionDesc: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
    fontWeight: '500' as any,
  },
  faqBox: {
    borderRadius: 20,
    borderWidth: 1,
    marginTop: 20,
    padding: 18,
    gap: 16,
  },
  faqItem: {
    gap: 6,
  },
  faqQuestion: {
    fontSize: 14,
    fontWeight: '800' as any,
  },
  faqAnswer: {
    fontSize: 13,
    lineHeight: 19,
    fontWeight: '500' as any,
  },
  emergencyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    borderRadius: 24,
    marginTop: 32,
    gap: 12,
    shadowColor: '#EF4444',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 4,
  },
  emergencyText: {
    color: '#FFF',
    fontWeight: '700' as any,
    fontSize: 16,
  },
  footerInfo: {
    marginTop: 48,
    alignItems: 'center',
  },
  versionText: {
    fontSize: 12,
    fontWeight: '600' as any,
  },
  copyrightText: {
    fontSize: 12,
    marginTop: 4,
  }
});

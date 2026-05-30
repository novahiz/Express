import React from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Linking,
  Platform
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import Animated, { 
  FadeInDown, 
  Layout,
  FadeInUp
} from 'react-native-reanimated';
import { 
  ArrowLeft, 
  MessageSquare, 
  Phone, 
  ShieldCheck, 
  BookOpen, 
  ChevronRight,
  LifeBuoy,
  MessagesSquare,
  Smartphone,
  ExternalLink
} from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useNavigation } from '@react-navigation/native';

export const LivreurSupportScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();

  const channels = [
    { 
      id: '1', 
      title: 'Chat en direct', 
      sub: 'Réponse en moins de 5 min', 
      icon: MessageSquare, 
      color: colors.primary, 
      action: () => {} 
    },
    { 
      id: '2', 
      title: 'Appel d\'urgence', 
      sub: 'Assistance immédiate 24/7', 
      icon: Phone, 
      color: '#EF4444', 
      action: () => Linking.openURL('tel:+22900000000') 
    },
    { 
      id: '3', 
      title: 'WhatsApp Support', 
      sub: 'Envoyez photos & vidéos', 
      icon: MessagesSquare, 
      color: '#34C759', 
      action: () => Linking.openURL('whatsapp://send?phone=22900000000') 
    },
    { 
      id: '4', 
      title: 'Base de connaissances', 
      sub: 'Guide complet du livreur', 
      icon: BookOpen, 
      color: '#6366F1', 
      action: () => {} 
    },
  ];

  return (
    <View style={styles.container}>
      <AppBackground />
      
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => navigation.goBack()} 
            style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F5F5F5' }]}
          >
            <ArrowLeft size={22} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Support</Text>
          <View style={{ width: 44 }} />
        </View>

        <ScrollView 
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
        >
          <Animated.View entering={FadeInUp.duration(800).springify()} style={styles.heroBox}>
            <View style={[styles.heroIconBox, { backgroundColor: colors.primary + '15' }]}>
              <LifeBuoy size={48} color={colors.primary} />
            </View>
            <Text style={[styles.heroTitle, { color: colors.text }]}>Besoin d'aide sur le terrain ?</Text>
            <Text style={[styles.heroSub, { color: colors.muted }]}>
              Nos agents de support sont mobilisés pour vous accompagner à chaque étape de vos missions.
            </Text>
          </Animated.View>

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.muted }]}>CANAUX D'ASSISTANCE</Text>
          </View>
          
          {channels.map((ch, i) => {
            const Icon = ch.icon;
            return (
              <Animated.View 
                key={ch.id} 
                entering={FadeInDown.delay(200 + i * 100).springify()}
                layout={Layout.springify()}
              >
                <TouchableOpacity 
                  style={[
                    styles.channelCard, 
                    { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.7)' }
                  ]}
                  onPress={ch.action}
                >
                  <View style={[styles.iconBox, { backgroundColor: ch.color + '15' }]}>
                    <Icon size={24} color={ch.color} />
                  </View>
                  <View style={styles.channelInfo}>
                    <Text style={[styles.channelTitle, { color: colors.text }]}>{ch.title}</Text>
                    <Text style={[styles.channelSub, { color: colors.muted }]}>{ch.sub}</Text>
                  </View>
                  <ChevronRight size={18} color={colors.muted} />
                </TouchableOpacity>
              </Animated.View>
            );
          })}

          <View style={styles.faqSection}>
            <View style={[styles.faqCard, { backgroundColor: isDark ? 'rgba(99, 102, 241, 0.1)' : 'rgba(99, 102, 241, 0.05)' }]}>
              <Smartphone size={20} color="#6366F1" />
              <View style={styles.faqContent}>
                <Text style={[styles.faqTitle, { color: colors.text }]}>Conseils de sécurité</Text>
                <Text style={[styles.faqSub, { color: colors.muted }]}>Comment assurer vos livraisons en toute sécurité.</Text>
              </View>
              <ExternalLink size={16} color="#6366F1" />
            </View>
          </View>

          <View style={styles.footer}>
            <ShieldCheck size={14} color={colors.muted} />
            <Text style={[styles.footerText, { color: colors.muted }]}>
              Protection & Support OM Express
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  backBtn: {
    alignItems: 'center',
    borderColor: 'rgba(155,161,166,0.1)',
    borderRadius: 14,
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  channelCard: {
    alignItems: 'center',
    borderColor: 'rgba(155,161,166,0.05)',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 12,
    padding: 20,
  },
  channelInfo: {
    flex: 1,
    marginLeft: 16,
  },
  channelSub: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  channelTitle: {
    fontSize: 16,
    fontWeight: '800',
  },
  container: {
    flex: 1,
  },
  faqCard: {
    alignItems: 'center',
    borderRadius: 24,
    flexDirection: 'row',
    gap: 16,
    padding: 20,
  },
  faqContent: {
    flex: 1,
  },
  faqSection: {
    marginTop: 24,
  },
  faqSub: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  faqTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    marginTop: 48,
    opacity: 0.5,
  },
  footerText: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 24,
    paddingVertical: 15,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  heroBox: {
    alignItems: 'center',
    borderRadius: 32,
    marginBottom: 40,
    paddingHorizontal: 16,
    paddingVertical: 32,
  },
  heroIconBox: {
    alignItems: 'center',
    borderRadius: 50,
    height: 100,
    justifyContent: 'center',
    marginBottom: 24,
    width: 100,
  },
  heroSub: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 22,
    marginTop: 12,
    paddingHorizontal: 20,
    textAlign: 'center',
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
    textAlign: 'center',
  },
  iconBox: {
    alignItems: 'center',
    borderRadius: 18,
    height: 54,
    justifyContent: 'center',
    width: 54,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  sectionHeader: {
    marginBottom: 20,
    marginLeft: 8,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
});


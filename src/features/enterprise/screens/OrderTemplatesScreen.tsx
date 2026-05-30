import React from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { Copy, Plus, Zap, ChevronRight, MoreVertical } from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useEnterpriseStore } from '../../../core/store/use-enterprise-store';

export const OrderTemplatesScreen: React.FC = () => {
  const navigation = useNavigation();
  const { colors, isDark } = useTheme();
  const user = useAuthStore((state) => state.user);
  const templates = useEnterpriseStore((state) => state.templates);
  const hydrateEnterpriseData = useEnterpriseStore((state) => state.hydrateEnterpriseData);
  const addTemplate = useEnterpriseStore((state) => state.addTemplate);
  const removeTemplate = useEnterpriseStore((state) => state.removeTemplate);

  React.useEffect(() => {
    if (user?.id) {
      hydrateEnterpriseData(user.id);
    }
  }, [hydrateEnterpriseData, user?.id]);

  return (
    <View style={styles.container}>
      <AppBackground />

      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={[styles.backButton, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}
          >
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>Modèles de Commandes</Text>
          <TouchableOpacity style={[styles.addBtn, { backgroundColor: '#EA580C' }]} onPress={() => user?.id && addTemplate(user.id)}>
            <Plus size={24} color="#FFF" />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Text style={[styles.description, { color: colors.muted }]}>
            Enregistrez vos configurations de livraison les plus fréquentes pour les relancer en un clic.
          </Text>

          {templates.map((tpl, index) => (
            <Animated.View
              key={tpl.id}
              entering={FadeInUp.delay(index * 100).duration(600).springify()}
              style={[
                styles.templateCard,
                {
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.6)',
                  borderColor: isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)',
                },
              ]}
            >
              <View style={styles.cardHeader}>
                <View style={[styles.iconBox, { backgroundColor: 'rgba(234, 88, 12, 0.1)' }]}>
                  <Copy size={22} color="#EA580C" />
                </View>
                <View style={styles.headerText}>
                  <Text style={[styles.tplName, { color: colors.text }]}>{tpl.name}</Text>
                  <Text style={[styles.tplType, { color: colors.muted }]}>{tpl.route_label}</Text>
                </View>
                <TouchableOpacity
                  style={styles.moreBtn}
                  onPress={() => {
                    Alert.alert('Supprimer modèle', tpl.name, [
                      { text: 'Annuler', style: 'cancel' },
                      { text: 'Supprimer', style: 'destructive', onPress: () => removeTemplate(tpl.id) },
                    ]);
                  }}
                >
                  <MoreVertical size={20} color={colors.muted} />
                </TouchableOpacity>
              </View>

              <View style={styles.detailsGrid}>
                <View style={styles.detailItem}>
                  <Ionicons name="cube-outline" size={14} color={colors.muted} />
                  <Text style={[styles.detailText, { color: colors.muted }]}>{tpl.items_label}</Text>
                </View>
                <View style={styles.detailItem}>
                  <Ionicons name="repeat-outline" size={14} color={colors.muted} />
                  <Text style={[styles.detailText, { color: colors.muted }]}>{tpl.frequency_label}</Text>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.useBtn, { backgroundColor: isDark ? 'rgba(234, 88, 12, 0.15)' : 'rgba(234, 88, 12, 0.1)' }]}
                onPress={() => (navigation as any).navigate('NewOrder', { template: tpl.id })}
              >
                <Text style={[styles.useBtnText, { color: '#EA580C' }]}>Utiliser ce modèle</Text>
                <ChevronRight size={18} color="#EA580C" />
              </TouchableOpacity>
            </Animated.View>
          ))}

          <Animated.View
            entering={FadeInUp.delay(400).duration(800)}
            style={[styles.automationHint, { backgroundColor: isDark ? 'rgba(234, 88, 12, 0.05)' : 'rgba(234, 88, 12, 0.03)' }]}
          >
            <Zap size={20} color="#EA580C" />
            <Text style={[styles.hintText, { color: colors.muted }]}>
              Astuce : Couplez ces modèles avec l'API pour automatiser vos réapprovisionnements.
            </Text>
          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  addBtn: {
    alignItems: 'center',
    borderRadius: 12,
    elevation: 4,
    height: 40,
    justifyContent: 'center',
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    width: 40,
  },
  automationHint: { alignItems: 'center', borderColor: 'rgba(234, 88, 12, 0.1)', borderRadius: 24, borderWidth: 1, flexDirection: 'row', gap: 16, marginTop: 24, padding: 20 },
  backButton: { alignItems: 'center', borderRadius: 12, height: 40, justifyContent: 'center', width: 40 },
  cardHeader: { alignItems: 'center', flexDirection: 'row', marginBottom: 16 },
  container: { flex: 1 },
  content: { padding: 20 },
  description: { fontSize: 14, fontWeight: '600', lineHeight: 22, marginBottom: 32 },
  detailItem: { alignItems: 'center', flexDirection: 'row', gap: 6 },
  detailText: { fontSize: 13, fontWeight: '700' },
  detailsGrid: { flexDirection: 'row', gap: 16, marginBottom: 20, paddingLeft: 4 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  headerText: { flex: 1, marginLeft: 16 },
  hintText: { flex: 1, fontSize: 13, fontWeight: '600', lineHeight: 18 },
  iconBox: { alignItems: 'center', borderRadius: 16, height: 48, justifyContent: 'center', width: 48 },
  moreBtn: { padding: 4 },
  safeArea: { flex: 1 },
  templateCard: { borderRadius: 28, borderWidth: 1, marginBottom: 16, padding: 20 },
  title: { fontSize: 18, fontWeight: '900', letterSpacing: -0.5 },
  tplName: { fontSize: 16, fontWeight: '800' },
  tplType: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  useBtn: { alignItems: 'center', borderRadius: 16, flexDirection: 'row', gap: 8, justifyContent: 'center', padding: 14 },
  useBtnText: { fontSize: 14, fontWeight: '900' },
});

import React, { useState } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, ScrollView, Linking, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import Animated, { FadeInUp, Layout, FadeIn } from 'react-native-reanimated';
import { FileText, CloudUpload, Search, Download, Award, RefreshCw, ChevronLeft, ShieldCheck, FileCheck, FileWarning } from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useEnterpriseStore } from '../../../core/store/use-enterprise-store';

export const DocumentsScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const user = useAuthStore((state) => state.user);
  const documents = useEnterpriseStore((state) => state.documents);
  const hydrateEnterpriseData = useEnterpriseStore((state) => state.hydrateEnterpriseData);
  const addDocumentPlaceholder = useEnterpriseStore((state) => state.addDocumentPlaceholder);
  const [activeTab, setActiveTab] = useState('all');

  React.useEffect(() => {
    if (user?.id) {
      hydrateEnterpriseData(user.id);
    }
  }, [hydrateEnterpriseData, user?.id]);

  const shareDocument = (title: string) => {
    Share.share({ title, message: `${title} - OM Express Entreprise` });
  };

  const filteredDocs =
    activeTab === 'all' ? documents : documents.filter((d) => d.doc_type.toLowerCase() === activeTab);

  return (
    <View style={styles.container}>
      <AppBackground />

      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ChevronLeft size={28} color={colors.text} />
          </TouchableOpacity>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>Documents</Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>Centre de conformité pro</Text>
          </View>
          <TouchableOpacity
            style={[styles.uploadBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }]}
            onPress={() => user?.id && addDocumentPlaceholder(user.id)}
          >
            <CloudUpload size={22} color={colors.tint} />
          </TouchableOpacity>
        </View>

        <View style={styles.tabContainer}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabBar}>
            {['all', 'contrat', 'accord', 'légal'].map((tab) => (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={[styles.tab, activeTab === tab && { backgroundColor: colors.tint, borderColor: colors.tint }]}
              >
                <Text style={[styles.tabText, { color: activeTab === tab ? '#FFF' : colors.muted }]}>
                  {tab === 'all' ? 'Tous' : tab.charAt(0).toUpperCase() + tab.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={[styles.searchBar, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)' }]}>
            <Search size={18} color={colors.muted} />
            <Text style={[styles.searchPlaceholder, { color: colors.muted }]}>Rechercher un contrat ou document...</Text>
          </View>

          {filteredDocs.map((doc, index) => (
            <Animated.View
              key={doc.id}
              entering={FadeInUp.delay(index * 100).duration(600)}
              layout={Layout.springify()}
              style={[styles.docCard, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,255,255,0.05)' }]}
            >
              <View style={[styles.iconBox, { backgroundColor: `${colors.tint}15` }]}>
                <FileText size={24} color={colors.tint} />
              </View>
              <View style={styles.docInfo}>
                <Text style={[styles.docTitle, { color: colors.text }]} numberOfLines={1}>{doc.title}</Text>
                <Text style={[styles.docMeta, { color: colors.muted }]}>{doc.doc_type} • {new Date(doc.created_at || Date.now()).toLocaleDateString()} • {doc.file_size}</Text>
              </View>
              <View style={styles.docActions}>
                <View style={[styles.statusBadge, { backgroundColor: doc.status === 'En attente' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)' }]}>
                  {doc.status === 'En attente' ? <FileWarning size={10} color="#F59E0B" /> : <FileCheck size={10} color="#10B981" />}
                  <Text style={[styles.statusText, { color: doc.status === 'En attente' ? '#F59E0B' : '#10B981' }]}>{doc.status.toUpperCase()}</Text>
                </View>
                <TouchableOpacity
                  style={[styles.downloadBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.03)' }]}
                  onPress={() => shareDocument(doc.title)}
                >
                  <Download size={16} color={colors.text} />
                </TouchableOpacity>
              </View>
            </Animated.View>
          ))}

          <Animated.View entering={FadeIn.delay(600)} style={[styles.partnershipBox, { backgroundColor: isDark ? 'rgba(234, 88, 12, 0.03)' : 'rgba(234, 88, 12, 0.05)', borderColor: `${colors.tint}20` }]}>
            <View style={styles.partnershipHeader}>
              <Award size={24} color="#F59E0B" />
              <Text style={[styles.partnershipTitle, { color: colors.text }]}>Partenariat Entreprise</Text>
            </View>
            <Text style={[styles.partnershipDesc, { color: colors.muted }]}>
              Votre statut de partenaire "Gold" vous donne accès à des tarifs préférentiels et un support prioritaire 24/7 pour toute votre flotte.
            </Text>
            <TouchableOpacity
              style={[styles.renewBtn, { backgroundColor: colors.tint }]}
              onPress={() => Linking.openURL('mailto:enterprise@om-express.com?subject=Renouvellement%20contrat%20Gold')}
            >
              <Text style={styles.renewText}>Renouveler le contrat</Text>
              <RefreshCw size={16} color="#FFF" />
            </TouchableOpacity>
          </Animated.View>

          <TouchableOpacity
            style={[styles.contactLawyer, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : '#FFF', borderColor: 'rgba(255,255,255,0.05)' }]}
            onPress={() => Linking.openURL('mailto:legal@om-express.com?subject=Assistance%20juridique%20logistique')}
          >
            <View style={[styles.contactIcon, { backgroundColor: `${colors.tint}15` }]}>
              <ShieldCheck size={20} color={colors.tint} />
            </View>
            <View>
              <Text style={[styles.contactTitle, { color: colors.text }]}>Besoin d'assistance juridique ?</Text>
              <Text style={[styles.contactSub, { color: colors.muted }]}>Parler à un conseiller logistique</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.muted} style={{ marginLeft: 'auto' }} />
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  backButton: { padding: 4 },
  contactIcon: { alignItems: 'center', borderRadius: 14, height: 44, justifyContent: 'center', width: 44 },
  contactLawyer: {
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    elevation: 2,
    flexDirection: 'row',
    gap: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  contactSub: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  contactTitle: { fontSize: 14, fontWeight: '800' },
  container: { flex: 1 },
  content: { paddingBottom: 40, paddingHorizontal: 24 },
  docActions: { alignItems: 'flex-end', gap: 10 },
  docCard: { alignItems: 'center', borderRadius: 28, borderWidth: 1, flexDirection: 'row', marginBottom: 16, padding: 16 },
  docInfo: { flex: 1, marginLeft: 16 },
  docMeta: { fontSize: 11, fontWeight: '600', marginTop: 4 },
  docTitle: { fontSize: 15, fontWeight: '800' },
  downloadBtn: { alignItems: 'center', borderRadius: 10, height: 32, justifyContent: 'center', width: 32 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  iconBox: { alignItems: 'center', borderRadius: 16, height: 50, justifyContent: 'center', width: 50 },
  partnershipBox: { borderRadius: 32, borderWidth: 1, marginBottom: 24, marginTop: 10, padding: 24 },
  partnershipDesc: { fontSize: 14, fontWeight: '500', lineHeight: 22, marginBottom: 20 },
  partnershipHeader: { alignItems: 'center', flexDirection: 'row', gap: 12, marginBottom: 12 },
  partnershipTitle: { fontSize: 18, fontWeight: '900' },
  renewBtn: { alignItems: 'center', borderRadius: 18, flexDirection: 'row', gap: 10, justifyContent: 'center', padding: 16 },
  renewText: { color: '#FFF', fontSize: 15, fontWeight: '800' },
  searchBar: {
    alignItems: 'center',
    borderColor: 'rgba(255,255,255,0.05)',
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
    padding: 16,
  },
  searchPlaceholder: { fontSize: 14, fontWeight: '500' },
  statusBadge: { alignItems: 'center', borderRadius: 8, flexDirection: 'row', gap: 4, paddingHorizontal: 8, paddingVertical: 4 },
  statusText: { fontSize: 9, fontWeight: '900' },
  subtitle: { fontSize: 13, fontWeight: '600', marginTop: 2 },
  tab: { borderColor: 'rgba(155,161,166,0.15)', borderRadius: 14, borderWidth: 1, paddingHorizontal: 18, paddingVertical: 10 },
  tabBar: { gap: 12, paddingHorizontal: 24 },
  tabContainer: { marginBottom: 20, marginTop: 10 },
  tabText: { fontSize: 14, fontWeight: '700' },
  title: { fontSize: 26, fontWeight: '900', letterSpacing: -0.5 },
  uploadBtn: { alignItems: 'center', borderRadius: 12, height: 44, justifyContent: 'center', width: 44 },
});

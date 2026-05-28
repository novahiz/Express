import React, { useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { ChevronLeft, BarChart3, Download, TrendingUp, Users, Map, FileText, ChevronRight } from 'lucide-react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNavigation } from '@react-navigation/native';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { useAdminStore } from '../../../core/store/use-admin-store';

export const AdminReportsScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const adminId = useAuthStore((state) => state.user?.id);
  const { hubCount, deliveredRevenue, ordersCount, disputeCount, users, hydrateAdminData, settings } = useAdminStore();
  const reportTypes = [
    { id: '1', title: 'Performance Hubs', desc: `${hubCount} hubs actifs`, icon: Map, color: '#007AFF' },
    { id: '2', title: 'Revenus & Commissions', desc: `${deliveredRevenue.toLocaleString('fr-FR')} FCFA livrés`, icon: TrendingUp, color: '#34C759' },
    { id: '3', title: 'Activité Livreurs', desc: `${users.filter((user) => ['agent', 'driver', 'livreur'].includes(user.user_type)).length} comptes terrain`, icon: Users, color: '#5856D6' },
    { id: '4', title: 'Analyse Litiges', desc: `${disputeCount} litiges ouverts`, icon: FileText, color: '#FF3B30' },
  ];
  const [selectedReport, setSelectedReport] = React.useState(reportTypes[0]);

  useEffect(() => {
    if (adminId) {
      hydrateAdminData(adminId);
    }
  }, [adminId, hydrateAdminData]);

  useEffect(() => {
    setSelectedReport(reportTypes[0]);
  }, [hubCount, deliveredRevenue, disputeCount, users.length]);

  const exportReport = (report = selectedReport) => {
    Share.share({
      title: report.title,
      message: `${report.title} - ${report.desc}. Volume commandes: ${ordersCount}. Commission: ${settings.commissionRate}%.`,
    });
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity style={[styles.backBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} onPress={() => navigation.goBack()}>
            <ChevronLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <View style={styles.titleContainer}>
            <BarChart3 size={20} color={colors.primary} />
            <Text style={[styles.title, { color: colors.text }]}>Centre Rapports</Text>
          </View>
          <TouchableOpacity style={styles.downloadBtn} onPress={() => exportReport()}>
            <Download size={20} color={colors.primary} />
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Text style={[styles.sectionTitle, { color: colors.muted }]}>RAPPORTS ANALYTIQUES</Text>
          {reportTypes.map((item, index) => (
            <Animated.View key={item.id} entering={FadeInDown.delay(index * 100).duration(800).springify()}>
              <TouchableOpacity activeOpacity={0.7} onPress={() => setSelectedReport(item)}>
                <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={[styles.reportCard, themedCard(isDark)]}>
                  <View style={[styles.iconBox, { backgroundColor: item.color + '15' }]}>
                    <item.icon size={22} color={item.color} />
                  </View>
                  <View style={styles.cardInfo}>
                    <Text style={[styles.cardTitle, { color: colors.text }]}>{item.title}</Text>
                    <Text style={[styles.cardDesc, { color: colors.muted }]}>{item.desc}</Text>
                  </View>
                  <ChevronRight size={20} color={colors.muted} />
                </BlurView>
              </TouchableOpacity>
            </Animated.View>
          ))}

          <View style={styles.chartPlaceholder}>
            <BlurView intensity={isDark ? 30 : 60} tint={isDark ? 'dark' : 'light'} style={styles.placeholderBlur}>
              <TrendingUp size={32} color={colors.primary} style={{ opacity: 0.5 }} />
              <Text style={[styles.placeholderTitle, { color: colors.text }]}>{selectedReport.title}</Text>
              <Text style={[styles.placeholderText, { color: colors.muted }]}>{selectedReport.desc}</Text>
            </BlurView>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const themedCard = (isDark: boolean) => ({
  borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.05)',
  backgroundColor: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.4)',
});

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingVertical: 15 },
  backBtn: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  titleContainer: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  title: { fontSize: 18, fontWeight: '900', letterSpacing: -0.5 },
  downloadBtn: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  scrollContent: { padding: 20, paddingBottom: 40 },
  sectionTitle: { fontSize: 12, fontWeight: '900', letterSpacing: 1.5, marginBottom: 20, marginTop: 10 },
  reportCard: { flexDirection: 'row', alignItems: 'center', padding: 20, borderRadius: 24, marginBottom: 16, borderWidth: 1, overflow: 'hidden' },
  iconBox: { width: 48, height: 48, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  cardInfo: { flex: 1 },
  cardTitle: { fontSize: 16, fontWeight: '800' },
  cardDesc: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  chartPlaceholder: { height: 220, borderRadius: 32, overflow: 'hidden', marginTop: 20, borderWidth: 1, borderColor: 'rgba(255,255,255,0.05)' },
  placeholderBlur: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40, gap: 15 },
  placeholderTitle: { fontSize: 16, fontWeight: '800', textAlign: 'center' },
  placeholderText: { fontSize: 13, fontWeight: '600', textAlign: 'center' },
});

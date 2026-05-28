import React from 'react';
import { StyleSheet, View, Text, ScrollView, Dimensions, TouchableOpacity, Share } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { Svg, Path, Defs, LinearGradient as SvgGradient, Stop, Circle } from 'react-native-svg';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { TrendingUp, Clock, CheckCircle, Wallet, Package, Download, ChevronLeft } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';

import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useOrderStore } from '../../../core/store/use-order-store';

const { width } = Dimensions.get('window');
const chartWidth = width - 88;
const chartHeight = 150;

export const AnalyticsScreen: React.FC = () => {
  const { colors, isDark } = useTheme();
  const navigation = useNavigation();
  const orders = useOrderStore((state) => state.orders);

  const chartData = React.useMemo(() => {
    const buckets = Array.from({ length: 7 }, () => 0);
    orders.slice(0, 28).forEach((order, index) => {
      buckets[index % 7] += order.priceValue || 0;
    });
    return buckets.some((value) => value > 0) ? buckets : [20, 45, 28, 80, 99, 43, 88];
  }, [orders]);

  const maxVal = Math.max(...chartData, 1);
  const totalAmount = orders.reduce((sum, order) => sum + (order.priceValue || 0), 0);
  const deliveredOrders = orders.filter((order) => order.status === 'delivered').length;
  const successRate = orders.length > 0 ? ((deliveredOrders / orders.length) * 100).toFixed(1) : '0.0';

  const exportReport = () => {
    Share.share({
      title: 'Rapport OM Express',
      message: `Rapport logistique: ${orders.length} commandes, ${deliveredOrders} livrées.`,
    });
  };

  const points = chartData.map((val, i) => {
    const x = (i / (chartData.length - 1)) * chartWidth;
    const y = chartHeight - (val / maxVal) * chartHeight;
    return `${x},${y}`;
  });

  const pathData = `M${points[0]} ${points.slice(1).map((p) => `L${p}`).join(' ')}`;

  return (
    <View style={styles.container}>
      <AppBackground />

      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ChevronLeft size={28} color={colors.text} />
          </TouchableOpacity>
          <View>
            <Text style={[styles.title, { color: colors.text }]}>Analytiques</Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>Performances Logistiques</Text>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <Animated.View entering={FadeInUp.delay(100).duration(800)} style={styles.summaryCard}>
            <BlurView intensity={isDark ? 30 : 60} style={[styles.glass, { borderColor: isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)' }]}>
              <Text style={[styles.summaryLabel, { color: colors.muted }]}>EXPÉDITIONS TOTALES (AVRIL)</Text>
              <Text style={[styles.summaryValue, { color: colors.text }]}>{totalAmount.toLocaleString('fr-FR')} FCFA</Text>
              <View style={[styles.trendRow, { backgroundColor: 'rgba(16, 185, 129, 0.1)' }]}>
                <TrendingUp size={14} color="#10B981" />
                <Text style={styles.trendText}>{deliveredOrders} livrées</Text>
              </View>
            </BlurView>
          </Animated.View>

          <Animated.View entering={FadeInUp.delay(300).duration(800)} style={[styles.chartContainer, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,255,255,0.05)' }]}>
            <View style={styles.chartHeader}>
              <Text style={[styles.chartTitle, { color: colors.text }]}>Activité Hebdomadaire</Text>
              <TouchableOpacity onPress={exportReport}>
                <Text style={{ color: colors.tint, fontWeight: '700' }}>Détails</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.chartWrapper}>
              <Svg width={chartWidth} height={chartHeight}>
                <Defs>
                  <SvgGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                    <Stop offset="0" stopColor={colors.tint} stopOpacity="0.4" />
                    <Stop offset="1" stopColor={colors.tint} stopOpacity="0" />
                  </SvgGradient>
                </Defs>
                <Path d={`${pathData} L${chartWidth},${chartHeight} L0,${chartHeight} Z`} fill="url(#grad)" />
                <Path d={pathData} fill="none" stroke={colors.tint} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
                {chartData.map((val, i) => {
                  const x = (i / (chartData.length - 1)) * chartWidth;
                  const y = chartHeight - (val / maxVal) * chartHeight;
                  return <Circle key={i} cx={x} cy={y} r="4" fill={colors.tint} stroke={isDark ? '#0B0E14' : '#FFF'} strokeWidth="2" />;
                })}
              </Svg>
            </View>
            <View style={styles.xAxis}>
              {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((d) => (
                <Text key={d} style={[styles.xLabel, { color: colors.muted }]}>{d}</Text>
              ))}
            </View>
          </Animated.View>

          <View style={styles.kpiGrid}>
            <KpiTile icon={<CheckCircle size={20} color="#10B981" />} label="Taux de réussite" value={`${successRate}%`} color="#10B981" delay={500} />
            <KpiTile icon={<Clock size={20} color={colors.tint} />} label="Temps moyen" value="42 min" color={colors.tint} delay={600} />
            <KpiTile icon={<Wallet size={20} color="#F59E0B" />} label="Économies" value={`${Math.round(totalAmount * 0.12).toLocaleString('fr-FR')} F`} color="#F59E0B" delay={700} />
            <KpiTile icon={<Package size={20} color="#3B82F6" />} label="Volume/Mois" value={`${orders.length}`} color="#3B82F6" delay={800} />
          </View>

          <TouchableOpacity style={[styles.exportBtn, { backgroundColor: colors.tint }]} onPress={exportReport}>
            <Download size={20} color="#FFF" />
            <Text style={styles.exportBtnText}>Exporter le rapport complet</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
};

const KpiTile = ({ icon, label, value, color, delay }: any) => {
  const { colors, isDark } = useTheme();
  return (
    <Animated.View entering={FadeInUp.delay(delay).duration(600).springify()} style={[styles.kpiTile, { backgroundColor: isDark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.7)', borderColor: 'rgba(255,255,255,0.05)' }]}>
      <View style={[styles.kpiIcon, { backgroundColor: `${color}15` }]}>{icon}</View>
      <Text style={[styles.kpiLabel, { color: colors.muted }]}>{label}</Text>
      <Text style={[styles.kpiValue, { color: colors.text }]}>{value}</Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 24, paddingBottom: 40 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 20, paddingVertical: 15 },
  backButton: { padding: 4 },
  title: { fontSize: 28, fontWeight: '900', letterSpacing: -1 },
  subtitle: { fontSize: 14, fontWeight: '600', marginTop: 2 },
  summaryCard: { height: 150, borderRadius: 32, overflow: 'hidden', marginBottom: 24 },
  glass: { flex: 1, padding: 24, justifyContent: 'center', borderWidth: 1 },
  summaryLabel: { fontSize: 11, fontWeight: '900', letterSpacing: 1.5 },
  summaryValue: { fontSize: 34, fontWeight: '900', marginTop: 6 },
  trendRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 10, alignSelf: 'flex-start', gap: 6 },
  trendText: { fontSize: 12, color: '#10B981', fontWeight: '800' },
  chartContainer: { padding: 20, borderRadius: 32, marginBottom: 24, borderWidth: 1 },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  chartTitle: { fontSize: 17, fontWeight: '800' },
  chartWrapper: { height: 150, alignItems: 'center' },
  xAxis: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 5, marginTop: 15 },
  xLabel: { fontSize: 11, fontWeight: '700' },
  kpiGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 32 },
  kpiTile: { width: (width - 64) / 2, padding: 20, borderRadius: 28, marginBottom: 16, borderWidth: 1 },
  kpiIcon: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 14 },
  kpiLabel: { fontSize: 12, fontWeight: '700', marginBottom: 6 },
  kpiValue: { fontSize: 20, fontWeight: '900' },
  exportBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', padding: 18, borderRadius: 22, gap: 12, shadowColor: '#EA580C', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.2, shadowRadius: 15, elevation: 6 },
  exportBtnText: { color: '#FFF', fontSize: 15, fontWeight: '900' },
});

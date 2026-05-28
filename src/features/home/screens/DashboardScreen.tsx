import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { 
  Search, 
  Zap, 
  ShoppingBag, 
  PlusSquare, 
  Package, 
  Clock, 
  MapPin,
  ChevronRight,
  User
} from 'lucide-react-native';
import { useTheme } from '../../../core/theme/ThemeContext';
import { Card } from '../../../core/components/Card';
import AppBackground from '../../../core/components/AppBackground';
import Animated, { FadeInUp } from 'react-native-reanimated';
import { AppTextInput } from '../../../core/components/ui/AppTextInput';

const { width } = Dimensions.get('window');

const CATEGORIES = [
  { id: '1', name: 'Coursier', icon: Zap, color: '#FF6B00' },
  { id: '2', name: 'Pharmacie', icon: PlusSquare, color: '#10B981' },
  { id: '3', name: 'Shopping', icon: ShoppingBag, color: '#3B82F6' },
  { id: '4', name: 'Gros Colis', icon: Package, color: '#8B5CF6' },
];

export default function DashboardScreen() {
  const { colors, isDark } = useTheme();

  return (
    <SafeAreaView style={[styles.container]}>
      <AppBackground variant="welcome" />
      <View style={styles.innerContent}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        
        {/* Header Section */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.muted }]}>Bonjour,</Text>
            <Text style={[styles.userName, { color: colors.text }]}>NovaHiz 👋</Text>
          </View>
          <TouchableOpacity 
            style={[styles.profileButton, { backgroundColor: isDark ? '#1A1A1A' : '#F0F0F0' }]}
          >
            <User color={colors.text} size={24} />
          </TouchableOpacity>
        </View>

        {/* Search Bar */}
        <Animated.View entering={FadeInUp.delay(200)}>
          <View style={[styles.searchContainer, { backgroundColor: isDark ? '#1A1A1A' : '#F0F0F0' }]}>
            <Search color={colors.muted} size={20} />
            <AppTextInput
              placeholder="Où livrer à Parakou ?"
              placeholderTextColor={colors.muted}
              style={[styles.searchInput, { color: colors.text }]}
            />
          </View>
        </Animated.View>

        {/* Active Order Card (Variant B Feature) */}
        <Animated.View entering={FadeInUp.delay(400)}>
          <Card style={styles.activeOrderCard}>
            <View style={styles.orderHeader}>
              <View style={[styles.statusBadge, { backgroundColor: colors.tint + '20' }]}>
                <View style={[styles.statusDot, { backgroundColor: colors.tint }]} />
                <Text style={[styles.statusText, { color: colors.tint }]}>En cours de livraison</Text>
              </View>
              <Text style={[styles.orderTime, { color: colors.muted }]}>15 min restants</Text>
            </View>
            
            <View style={styles.orderProgressContainer}>
              <View style={[styles.progressBar, { backgroundColor: isDark ? '#333' : '#E0E0E0' }]}>
                <View style={[styles.progressFill, { backgroundColor: colors.tint, width: '65%' }]} />
              </View>
              <View style={styles.progressIcons}>
                <MapPin size={16} color={colors.tint} />
                <Zap size={16} color={colors.muted} />
                <ShoppingBag size={16} color={colors.muted} />
              </View>
            </View>

            <View style={styles.orderFooter}>
              <Text style={[styles.orderLabel, { color: colors.text }]}>Repas de "Le Gourmet"</Text>
              <TouchableOpacity>
                <ChevronRight size={20} color={colors.muted} />
              </TouchableOpacity>
            </View>
          </Card>
        </Animated.View>

        {/* Categories Grid (2x2) */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Nos Services</Text>
        </View>

        <View style={styles.grid}>
          {CATEGORIES.map((cat, index) => (
            <Animated.View key={cat.id} entering={FadeInUp.delay(600 + index * 100)} style={styles.gridItem}>
              <TouchableOpacity 
                style={[
                  styles.categoryCard, 
                  { backgroundColor: isDark ? '#1A1A1A' : '#FFFFFF' }
                ]}
              >
                <View style={[styles.iconContainer, { backgroundColor: cat.color + '15' }]}>
                  <cat.icon color={cat.color} size={28} />
                </View>
                <Text style={[styles.categoryName, { color: colors.text }]}>{cat.name}</Text>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>

        {/* Recent Shops */}
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Récemment visités</Text>
          <TouchableOpacity>
            <Text style={[styles.viewAll, { color: colors.tint }]}>Voir tout</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
          {['Le Gourmet', 'Pharmacie Alafia', 'Super U'].map((shop, i) => (
            <Animated.View key={i} entering={FadeInUp.delay(800 + i * 100)}>
              <TouchableOpacity style={[styles.shopCard, { backgroundColor: isDark ? '#1A1A1A' : '#FFFFFF' }]}>
                <View style={[styles.shopImagePlaceholder, { backgroundColor: colors.tint + '10' }]}>
                  <ShoppingBag color={colors.tint} size={30} />
                </View>
                <Text style={[styles.shopName, { color: colors.text }]}>{shop}</Text>
                <View style={styles.shopMeta}>
                  <Clock size={12} color={colors.muted} />
                  <Text style={[styles.shopTime, { color: colors.muted }]}> 20-30 min</Text>
                </View>
              </TouchableOpacity>
            </Animated.View>
          ))}
        </ScrollView>

      </ScrollView>
      </View>
      </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  innerContent: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 100,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  greeting: {
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    height: 55,
    borderRadius: 20,
    marginBottom: 25,
  },
  searchInput: {
    flex: 1,
    marginLeft: 10,
    fontSize: 16,
    fontFamily: 'Inter_400Regular',
  },
  activeOrderCard: {
    padding: 20,
    marginBottom: 30,
    borderRadius: 30, // Style Variant 3
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  orderTime: {
    fontSize: 12,
  },
  orderProgressContainer: {
    marginBottom: 15,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressIcons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 2,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  orderLabel: {
    fontSize: 15,
    fontWeight: '600',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    fontFamily: 'Outfit_700Bold',
  },
  viewAll: {
    fontSize: 14,
    fontWeight: '600',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 25,
  },
  gridItem: {
    width: (width - 50) / 2,
    marginBottom: 15,
  },
  categoryCard: {
    padding: 20,
    borderRadius: 30,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '600',
  },
  horizontalScroll: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  shopCard: {
    width: 140,
    padding: 12,
    borderRadius: 25,
    marginRight: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 1,
  },
  shopImagePlaceholder: {
    width: '100%',
    height: 80,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  shopName: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  shopMeta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  shopTime: {
    fontSize: 11,
  },
});


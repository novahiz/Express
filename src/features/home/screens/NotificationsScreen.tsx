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
  Bell, 
  Package, 
  Tag, 
  Info,
  Check
} from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';

export const NotificationsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { colors, isDark } = useTheme();

  const notifications = [
    { 
      id: '1', 
      title: 'Commande Livrée', 
      desc: 'Votre colis #REF-1092 a été livré avec succès.', 
      time: 'Il y a 2h', 
      type: 'package',
      isUnread: true 
    },
    { 
      id: '2', 
      title: 'Promotion Week-end', 
      desc: 'Profitez de -15% sur toutes vos courses ce samedi !', 
      time: 'Il y a 5h', 
      type: 'promo',
      isUnread: false 
    },
    { 
      id: '3', 
      title: 'Mise à jour système', 
      desc: 'L\'application a été mise à jour pour plus de rapidité.', 
      time: 'Hier', 
      type: 'info',
      isUnread: false 
    },
  ];

  const getIcon = (type: string) => {
    switch (type) {
      case 'package': return <Package size={20} color={colors.primary} />;
      case 'promo': return <Tag size={20} color="#10B981" />;
      default: return <Info size={20} color={colors.primary} />;
    }
  };

  return (
    <View style={styles.container}>
      <AppBackground variant="welcome" />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
            <ArrowLeft size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.headerTitle, { color: colors.text }]}>Notifications</Text>
          <TouchableOpacity>
            <Text style={styles.markRead}>Tout lire</Text>
          </TouchableOpacity>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          {notifications.map((item, index) => (
            <Animated.View 
              key={item.id}
              entering={FadeInRight.delay(index * 100).duration(500)}
              style={[
                styles.notifCard,
                {
                  backgroundColor: isDark ? colors.card : '#F9FAFB',
                  borderColor: colors.border,
                },
                item.isUnread && {
                  backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FFF7ED',
                  borderColor: isDark ? 'rgba(255,140,51,0.28)' : '#FED7AA',
                },
              ]}
            >
              <View
                style={[
                  styles.iconContainer,
                  { backgroundColor: item.isUnread ? (isDark ? colors.card : '#FFFFFF') : isDark ? colors.background : '#F9FAFB' },
                ]}
              >
                {getIcon(item.type)}
              </View>
              <View style={styles.notifInfo}>
                <View style={styles.notifHeader}>
                  <Text style={[styles.notifTitle, { fontWeight: item.isUnread ? '800' : '600', color: colors.text }]}>{item.title}</Text>
                  <Text style={[styles.notifTime, { color: colors.muted }]}>{item.time}</Text>
                </View>
                <Text style={[styles.notifDesc, { color: colors.muted }]} numberOfLines={2}>{item.desc}</Text>
              </View>
              {item.isUnread && <View style={styles.unreadDot} />}
            </Animated.View>
          ))}
          
          {notifications.length === 0 && (
            <View style={styles.emptyState}>
              <Bell size={48} color={colors.border} />
              <Text style={[styles.emptyText, { color: colors.muted }]}>Aucune notification pour le moment.</Text>
            </View>
          )}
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
  markRead: { color: '#FF6B00', fontWeight: '700', fontSize: 14 },
  scrollContent: { padding: 16 },
  notifCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 24,
    marginBottom: 12,
    borderWidth: 1,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 2,
  },
  notifInfo: { flex: 1, marginLeft: 16 },
  notifHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 },
  notifTitle: { fontSize: 15 },
  notifTime: { fontSize: 11 },
  notifDesc: { fontSize: 13, lineHeight: 18 },
  unreadDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#FF6B00', marginLeft: 8 },
  emptyState: { alignItems: 'center', marginTop: 100 },
  emptyText: { marginTop: 16, fontSize: 14 },
});

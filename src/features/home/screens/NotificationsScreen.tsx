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
  backButton: { padding: 8 },
  container: { flex: 1 },
  emptyState: { alignItems: 'center', marginTop: 100 },
  emptyText: { fontSize: 14, marginTop: 16 },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  headerTitle: { fontSize: 20, fontWeight: '800' },
  iconContainer: {
    alignItems: 'center',
    borderRadius: 14,
    elevation: 2,
    height: 44,
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    width: 44,
  },
  markRead: { color: '#FF6B00', fontSize: 14, fontWeight: '700' },
  notifCard: {
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 12,
    padding: 16,
  },
  notifDesc: { fontSize: 13, lineHeight: 18 },
  notifHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  notifInfo: { flex: 1, marginLeft: 16 },
  notifTime: { fontSize: 11 },
  notifTitle: { fontSize: 15 },
  scrollContent: { padding: 16 },
  unreadDot: { backgroundColor: '#FF6B00', borderRadius: 4, height: 8, marginLeft: 8, width: 8 },
});

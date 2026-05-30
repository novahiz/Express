import React, { useState } from 'react';
import { 
  StyleSheet, 
  View, 
  Text, 
  TouchableOpacity, 
  ScrollView, 
  Platform,
  Dimensions,
  ActivityIndicator,
  Share,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import * as Clipboard from 'expo-clipboard';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { CloudUpload, CheckCircle2, AlertCircle, ArrowRight, Download, FileSpreadsheet } from 'lucide-react-native';

import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAuthStore } from '../../../core/store/use-auth-store';
import { supabase } from '../../../core/lib/supabase';

const { width } = Dimensions.get('window');

interface BulkItem {
  id: string;
  recipient: string;
  destination: string;
  weight: string;
  type: string;
  status: 'valid' | 'error' | 'pending';
}

export const BulkOrdersScreen: React.FC = () => {
  const navigation = useNavigation();
  const { colors, isDark } = useTheme();
  const user = useAuthStore((state) => state.user);
  
  const [items, setItems] = useState<BulkItem[]>([
    { id: '1', recipient: 'SODECO SA', destination: 'Parakou', weight: '25kg', type: 'Textile', status: 'valid' },
    { id: '2', recipient: 'Générale de Transport', destination: 'Bohicon', weight: '120kg', type: 'Pièces', status: 'valid' },
    { id: '3', recipient: 'Inconnu', destination: '', weight: '5kg', type: 'Colis', status: 'error' },
  ]);

  const [isImporting, setIsImporting] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const parseClipboardCsv = (raw: string): BulkItem[] => {
    const rows = raw
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    if (rows.length <= 1) {
      return [];
    }

    const [, ...dataRows] = rows;
    return dataRows.map((row, index) => {
      const [recipient = '', destination = '', weight = '', type = 'Colis'] = row.split(',').map((part) => part.trim());
      const isValid = recipient.length > 0 && destination.length > 0 && weight.length > 0;
      return {
        id: `${Date.now()}-${index}`,
        recipient,
        destination,
        weight,
        type,
        status: isValid ? 'valid' : 'error',
      };
    });
  };

  const handleClipboardImport = async () => {
    setIsImporting(true);
    try {
      const raw = await Clipboard.getStringAsync();
      const parsed = parseClipboardCsv(raw);
      if (parsed.length === 0) {
        Alert.alert('Import impossible', 'Copiez un CSV valide puis réessayez.');
        return;
      }
      setItems(parsed);
    } finally {
      setIsImporting(false);
    }
  };

  const validItems = items.filter((item) => item.status === 'valid');
  const hasErrors = items.some((item) => item.status === 'error');
  const downloadTemplate = () => {
    Share.share({
      title: 'Modele import commandes',
      message: 'recipient,destination,weight,type\nSODECO SA,Parakou,25kg,Textile',
    });
  };

  const submitBulkOrders = async () => {
    if (!user?.id) {
      Alert.alert('Session requise', 'Reconnectez-vous puis réessayez.');
      return;
    }

    if (hasErrors || validItems.length === 0) {
      Alert.alert('Correction requise', 'Corrigez les lignes invalides avant confirmation.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = validItems.map((item) => ({
        user_id: user.id,
        service: 'Bulk',
        status: 'pending',
        payment_status: 'pending',
        payment_method: 'cash',
        payment_time: 'at_delivery',
        pickup_address: user.city || 'Entrepôt entreprise',
        delivery_address: item.destination,
        recipient_name: item.recipient,
        recipient_phone: '+22900000000',
        delivery_contact_name: item.recipient,
        delivery_contact_phone: '+22900000000',
        item_type: item.type,
        items_description: `${item.type} - ${item.weight}`,
        weight: item.weight,
        price_value: 4500,
        price: 4500,
        progress: 0,
      }));

      const { error } = await supabase.from('orders').insert(payload);
      if (error) throw error;

      Alert.alert('Import validé', `${validItems.length} commandes créées.`);
      (navigation as any).navigate('Orders');
    } catch (error) {
      Alert.alert('Erreur', 'Création lot impossible.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppBackground />
      
      <SafeAreaView edges={['top']} style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity 
            onPress={() => navigation.goBack()} 
            style={[styles.backButton, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}
          >
            <Ionicons name="arrow-back" size={24} color={colors.text} />
          </TouchableOpacity>
          <Text style={[styles.title, { color: colors.text }]}>Commandes Groupées</Text>
          <TouchableOpacity
            style={[styles.helpButton, { backgroundColor: isDark ? 'rgba(234, 88, 12, 0.1)' : 'rgba(234, 88, 12, 0.05)' }]}
            onPress={() => Alert.alert('Format attendu', 'Colonnes: recipient, destination, weight, type. Destination obligatoire.')}
          >
            <Ionicons name="help-circle-outline" size={24} color="#EA580C" />
          </TouchableOpacity>
        </View>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          {/* Import Zone */}
          <Animated.View entering={FadeInUp.duration(600).springify()}>
            <TouchableOpacity 
              style={[
                styles.importZone, 
                { 
                  borderColor: isDark ? 'rgba(234, 88, 12, 0.3)' : 'rgba(234, 88, 12, 0.2)',
                  backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.5)'
                }
              ]} 
              onPress={handleClipboardImport}
              disabled={isImporting}
            >
              {isImporting ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator size="large" color="#EA580C" />
                  <Text style={[styles.loadingText, { color: colors.text }]}>Analyse du fichier en cours...</Text>
                </View>
              ) : (
                <>
                  <LinearGradient
                    colors={['rgba(234, 88, 12, 0.15)', 'rgba(234, 88, 12, 0.05)']}
                    style={styles.importIcon}
                  >
                    <CloudUpload size={32} color="#EA580C" />
                  </LinearGradient>
                  <Text style={[styles.importTitle, { color: colors.text }]}>Importer CSV depuis presse-papiers</Text>
                  <Text style={[styles.importSubtitle, { color: colors.muted }]}>Copiez vos lignes CSV puis cliquez ici</Text>
                  
                  <TouchableOpacity style={styles.templateButton} onPress={downloadTemplate}>
                    <Download size={14} color="#EA580C" />
                    <Text style={styles.templateLink}>Télécharger le modèle</Text>
                  </TouchableOpacity>
                </>
              )}
            </TouchableOpacity>
          </Animated.View>

          {/* Validation Header */}
          <View style={styles.gridHeader}>
            <View style={styles.gridTitleContainer}>
              <FileSpreadsheet size={16} color={colors.muted} />
              <Text style={[styles.gridTitle, { color: colors.muted }]}>LISTE DE VALIDATION</Text>
            </View>
            <Text style={[styles.gridCount, { color: colors.muted }]}>{validItems.length}/{items.length} lignes valides</Text>
          </View>

          {/* Validation List */}
          {items.map((item, index) => (
            <Animated.View 
              key={item.id} 
              entering={FadeInDown.delay(100 * index).duration(600).springify()}
            >
              <BlurView intensity={isDark ? 20 : 40} tint={isDark ? 'dark' : 'light'} style={styles.gridRow}>
                <View style={[styles.statusIndicator, { backgroundColor: item.status === 'valid' ? '#10B981' : '#EF4444' }]} />
                <View style={styles.rowContent}>
                  <View style={styles.primaryInfo}>
                    <Text style={[styles.recipientName, { color: colors.text }]} numberOfLines={1}>
                      {item.recipient || '---'}
                    </Text>
                    <Text style={[styles.destinationLabel, { color: colors.muted }]} numberOfLines={1}>
                      {item.destination || 'Destination manquante'}
                    </Text>
                  </View>
                  <View style={styles.secondaryInfo}>
                    <View style={[styles.tag, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]}>
                      <Text style={[styles.tagText, { color: colors.text }]}>{item.weight}</Text>
                    </View>
                    <Text style={[styles.typeText, { color: colors.muted }]}>{item.type}</Text>
                  </View>
                </View>
                <View style={styles.rowAction}>
                  {item.status === 'valid' ? (
                    <CheckCircle2 size={20} color="#10B981" />
                  ) : (
                    <AlertCircle size={20} color="#EF4444" />
                  )}
                </View>
              </BlurView>
            </Animated.View>
          ))}
        </ScrollView>
      </SafeAreaView>

      {/* Action Footer */}
      <BlurView intensity={80} tint={isDark ? 'dark' : 'light'} style={styles.footer}>
        <View style={styles.summaryRow}>
          <View>
            <Text style={[styles.totalLabel, { color: colors.muted }]}>Total Estimé</Text>
            <Text style={[styles.totalAmount, { color: colors.text }]}>{(validItems.length * 4500).toLocaleString('fr-FR')} FCFA</Text>
          </View>
          <TouchableOpacity 
            style={[styles.processButton, { backgroundColor: '#EA580C' }]}
            disabled={hasErrors || isSubmitting}
            onPress={submitBulkOrders}
          >
            <Text style={styles.processButtonText}>{isSubmitting ? 'Envoi...' : 'Confirmer l\'envoi'}</Text>
            <ArrowRight size={18} color="#FFF" />
          </TouchableOpacity>
        </View>
      </BlurView>
    </View>
  );
};

const styles = StyleSheet.create({
  backButton: {
    alignItems: 'center',
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  container: {
    flex: 1,
  },
  destinationLabel: {
    fontSize: 13,
    fontWeight: '600',
    marginTop: 2,
  },
  footer: {
    borderTopColor: 'rgba(255, 255, 255, 0.05)',
    borderTopWidth: 1,
    bottom: 0,
    left: 0,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    position: 'absolute',
    right: 0,
  },
  gridCount: {
    fontSize: 12,
    fontWeight: '700',
  },
  gridHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  gridRow: {
    alignItems: 'center',
    borderColor: 'rgba(255,255,255,0.05)',
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'row',
    marginBottom: 12,
    overflow: 'hidden',
    padding: 18,
  },
  gridTitle: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1.2,
  },
  gridTitleContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  helpButton: {
    alignItems: 'center',
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  importIcon: {
    alignItems: 'center',
    borderRadius: 24,
    height: 72,
    justifyContent: 'center',
    marginBottom: 16,
    width: 72,
  },
  importSubtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  importTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
  },
  importZone: {
    alignItems: 'center',
    borderRadius: 32,
    borderStyle: 'dashed',
    borderWidth: 2,
    marginBottom: 32,
    padding: 32,
  },
  loadingContainer: {
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: '700',
    marginTop: 16,
  },
  primaryInfo: {
    flex: 1,
    marginRight: 12,
  },
  processButton: {
    alignItems: 'center',
    borderRadius: 18,
    elevation: 5,
    flexDirection: 'row',
    gap: 10,
    paddingHorizontal: 24,
    paddingVertical: 14,
    shadowColor: '#EA580C',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
  },
  processButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '900',
  },
  recipientName: {
    fontSize: 16,
    fontWeight: '800',
  },
  rowAction: {
    padding: 4,
  },
  rowContent: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 150,
  },
  secondaryInfo: {
    alignItems: 'flex-end',
    marginRight: 12,
  },
  statusIndicator: {
    borderRadius: 2,
    height: 32,
    marginRight: 16,
    width: 4,
  },
  summaryRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  tag: {
    borderRadius: 8,
    marginBottom: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '800',
  },
  templateButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 6,
  },
  templateLink: {
    color: '#EA580C',
    fontSize: 14,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: -0.5,
  },
  totalAmount: {
    fontSize: 22,
    fontWeight: '900',
  },
  totalLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 0.5,
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  typeText: {
    fontSize: 12,
    fontWeight: '600',
  },
});


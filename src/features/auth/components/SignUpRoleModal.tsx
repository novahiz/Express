import React from 'react';
import { Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { Building2, UserRound, X } from 'lucide-react-native';
import { useTheme } from '../../../core/theme/ThemeContext';

type Role = 'client' | 'enterprise';

type SignUpRoleModalProps = {
  visible: boolean;
  onClose: () => void;
  onSelectRole: (role: Role) => void;
};

export function SignUpRoleModal({ visible, onClose, onSelectRole }: SignUpRoleModalProps) {
  const { colors, isDark } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <BlurView intensity={28} tint="dark" style={StyleSheet.absoluteFill} />

        <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: colors.text }]}>Créer un compte</Text>
            <TouchableOpacity
              onPress={onClose}
              style={[styles.closeBtn, { backgroundColor: isDark ? 'rgba(255,255,255,0.08)' : '#F3F4F6' }]}
              activeOpacity={0.8}
            >
              <X size={18} color={colors.muted} />
            </TouchableOpacity>
          </View>

          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Choisissez le type de compte qui vous correspond.
          </Text>

          <TouchableOpacity
            style={[styles.roleButton, { borderColor: colors.border, backgroundColor: isDark ? colors.background : colors.card }]}
            onPress={() => onSelectRole('client')}
            activeOpacity={0.9}
          >
            <View style={[styles.roleIconWrap, { backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FFF7ED' }]}>
              <UserRound size={20} color="#EA580C" />
            </View>
            <View style={styles.roleTextWrap}>
              <Text style={[styles.roleTitle, { color: colors.text }]}>Client particulier</Text>
              <Text style={[styles.roleDesc, { color: colors.muted }]}>Pour envoyer et suivre vos livraisons.</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.roleButton, { borderColor: colors.border, backgroundColor: isDark ? colors.background : colors.card }]}
            onPress={() => onSelectRole('enterprise')}
            activeOpacity={0.9}
          >
            <View style={[styles.roleIconWrap, { backgroundColor: isDark ? 'rgba(255,140,51,0.14)' : '#FFF7ED' }]}>
              <Building2 size={20} color="#EA580C" />
            </View>
            <View style={styles.roleTextWrap}>
              <Text style={[styles.roleTitle, { color: colors.text }]}>Entreprise</Text>
              <Text style={[styles.roleDesc, { color: colors.muted }]}>Pour vos opérations et besoins professionnels.</Text>
            </View>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    borderWidth: 1,
    maxWidth: 420,
    padding: 20,
    width: '100%',
  },
  closeBtn: {
    alignItems: 'center',
    borderRadius: 16,
    height: 32,
    justifyContent: 'center',
    width: 32,
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  overlay: {
    alignItems: 'center',
    backgroundColor: 'rgba(17, 24, 39, 0.36)',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  roleButton: {
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: 10,
    paddingHorizontal: 12,
    paddingVertical: 14,
  },
  roleDesc: {
    fontSize: 12,
    marginTop: 2,
  },
  roleIconWrap: {
    alignItems: 'center',
    borderRadius: 12,
    height: 40,
    justifyContent: 'center',
    marginRight: 10,
    width: 40,
  },
  roleTextWrap: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
  },
});

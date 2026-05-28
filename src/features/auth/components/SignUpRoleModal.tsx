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
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.36)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    fontSize: 14,
    marginBottom: 16,
  },
  roleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 12,
    marginTop: 10,
  },
  roleIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  roleTextWrap: {
    flex: 1,
  },
  roleTitle: {
    fontSize: 15,
    fontWeight: '800',
  },
  roleDesc: {
    fontSize: 12,
    marginTop: 2,
  },
});

import React from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Camera, X } from 'lucide-react-native';
import { useTheme } from '../../../core/theme/ThemeContext';
import { ProfileGender } from '../../../core/utils/profile-avatar';
import { UserRole } from '../../../core/types/database';

interface AvatarPickerModalProps {
  visible: boolean;
  role?: UserRole;
  gender?: ProfileGender;
  isSaving: boolean;
  onClose: () => void;
  onPickPhoto: () => void;
  onSelectAvatar: (avatarUrl: string) => void;
}

export const AvatarPickerModal: React.FC<AvatarPickerModalProps> = ({
  visible,
  role: _role = 'client',
  gender: _gender,
  isSaving,
  onClose,
  onPickPhoto,
  onSelectAvatar: _onSelectAvatar,
}) => {
  const { colors, isDark } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          style={[
            styles.sheet,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.header}>
            <Text style={[styles.title, { color: colors.text }]}>Photo de profil</Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Fermer"
              style={[styles.closeButton, { backgroundColor: isDark ? 'rgba(255,255,255,0.06)' : '#F3F4F6' }]}
              onPress={onClose}
              disabled={isSaving}
            >
              <X size={18} color={colors.text} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.uploadButton, { backgroundColor: colors.primary }]}
            onPress={onPickPhoto}
            disabled={isSaving}
          >
            {isSaving ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Camera size={18} color="#FFFFFF" />
                <Text style={styles.uploadText}>Uploader une photo</Text>
              </>
            )}
          </TouchableOpacity>

          <Text style={[styles.sectionLabel, { color: colors.muted }]}>
            Les avatars sont maintenant geres via les photos enregistrees en base.
          </Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: 'rgba(0,0,0,0.45)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  closeButton: {
    alignItems: 'center',
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 18,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 12,
    textTransform: 'uppercase',
  },
  sheet: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1,
    padding: 20,
    paddingBottom: 28,
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
  },
  uploadButton: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'row',
    gap: 10,
    height: 54,
    justifyContent: 'center',
    marginBottom: 20,
  },
  uploadText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '900',
  },
});

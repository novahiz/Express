import React, { useState, useEffect } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, Modal, Dimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withRepeat, 
  withTiming, 
  withSequence 
} from 'react-native-reanimated';
import { useTheme } from '../theme/ThemeContext';

const { width, height } = Dimensions.get('window');
const SCAN_AREA_SIZE = width * 0.7;

interface ScannerModalProps {
  visible: boolean;
  onClose: () => void;
  onScan: (data: string) => void;
}

export default function ScannerModal({ visible, onClose, onScan }: ScannerModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const { colors, isDark } = useTheme();
  
  const laserY = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      laserY.value = withRepeat(
        withSequence(
          withTiming(SCAN_AREA_SIZE, { duration: 1500 }),
          withTiming(0, { duration: 1500 })
        ),
        -1
      );
    }
  }, [visible]);

  const laserStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: laserY.value }],
  }));

  if (!visible) return null;

  const handleBarCodeScanned = ({ data }: { data: string }) => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    onScan(data);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.container}>
        {!permission?.granted ? (
          <View style={[styles.permissionContainer, { backgroundColor: colors.background }]}>
            <Ionicons name="camera-outline" size={64} color={colors.tint} />
            <Text style={[styles.permissionText, { color: colors.text }]}>
              Accès à la caméra requis pour scanner les colis
            </Text>
            <TouchableOpacity 
              style={[styles.permissionBtn, { backgroundColor: colors.tint }]}
              onPress={requestPermission}
            >
              <Text style={styles.permissionBtnText}>Autoriser la caméra</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
              <Text style={{ color: colors.text, opacity: 0.6 }}>Annuler</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={StyleSheet.absoluteFill}>
            <CameraView
              style={StyleSheet.absoluteFill}
              onBarcodeScanned={handleBarCodeScanned}
              barcodeScannerSettings={{
                barcodeTypes: ['qr', 'ean13', 'code128', 'pdf417'],
              }}
            />
            <View style={styles.overlay}>
              <View style={styles.unfocusedContainer} />
              <View style={styles.middleRow}>
                <View style={styles.unfocusedContainer} />
                <View style={[styles.focusedContainer, { borderColor: colors.tint }]}>
                  {/* Laser Line */}
                  <Animated.View style={[styles.laser, laserStyle, { backgroundColor: colors.error, shadowColor: colors.error }]} />
                  
                  {/* Corner Borders */}
                  <View style={[styles.corner, styles.topLeft, { borderLeftColor: colors.tint, borderTopColor: colors.tint }]} />
                  <View style={[styles.corner, styles.topRight, { borderRightColor: colors.tint, borderTopColor: colors.tint }]} />
                  <View style={[styles.corner, styles.bottomLeft, { borderLeftColor: colors.tint, borderBottomColor: colors.tint }]} />
                  <View style={[styles.corner, styles.bottomRight, { borderRightColor: colors.tint, borderBottomColor: colors.tint }]} />
                </View>
                <View style={styles.unfocusedContainer} />
              </View>
              <View style={styles.unfocusedContainer}>
                <Text style={styles.hintText}>Placez le code-barres dans le cadre</Text>
                <TouchableOpacity style={styles.bottomCloseBtn} onPress={onClose}>
                  <Ionicons name="close-circle" size={64} color="white" />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  bottomCloseBtn: {
    marginTop: 40,
  },
  bottomLeft: { bottom: 0, left: 0 },
  bottomRight: { bottom: 0, right: 0 },
  closeBtn: {
    marginTop: 20,
    padding: 10,
  },
  container: {
    flex: 1,
  },
  corner: {
    borderWidth: 4,
    height: 30,
    position: 'absolute',
    width: 30,
  },
  focusedContainer: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    height: SCAN_AREA_SIZE,
    overflow: 'hidden',
    width: SCAN_AREA_SIZE,
  },
  hintText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '500',
    marginTop: 20,
  },
  laser: {
    height: 2,
    position: 'absolute',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 1,
    shadowRadius: 10,
    width: '100%',
    zIndex: 10,
  },
  middleRow: {
    flexDirection: 'row',
    height: SCAN_AREA_SIZE,
  },
  overlay: {
    backgroundColor: 'rgba(0,0,0,0.5)',
    flex: 1,
  },
  permissionBtn: {
    borderRadius: 20,
    paddingHorizontal: 30,
    paddingVertical: 15,
  },
  permissionBtnText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  permissionContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  permissionText: {
    fontSize: 18,
    fontWeight: '500',
    marginVertical: 20,
    textAlign: 'center',
  },
  topLeft: { left: 0, top: 0 },
  topRight: { right: 0, top: 0 },
  unfocusedContainer: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
});

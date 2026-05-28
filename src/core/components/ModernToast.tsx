import React, { forwardRef, useImperativeHandle, useState } from 'react';
import { Dimensions, Platform, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { BlurView } from 'expo-blur';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react-native';
import { useTheme } from '../theme/ThemeContext';
import i18n from '../i18n';

const { width } = Dimensions.get('window');

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastRef {
  show: (message: string, type?: ToastType) => void;
}

const ModernToast = forwardRef<ToastRef, {}>((_, ref) => {
  const { colors, isDark } = useTheme();
  const [message, setMessage] = useState('');
  const [type, setType] = useState<ToastType>('info');
  const [visible, setVisible] = useState(false);

  const translateY = useSharedValue(-150);
  const opacity = useSharedValue(0);
  const scale = useSharedValue(0.92);
  const progress = useSharedValue(0);
  const colorValue = useSharedValue(colors.info);

  const getAccentColor = (toastType: ToastType) => {
    switch (toastType) {
      case 'success':
        return colors.success;
      case 'error':
        return colors.error;
      case 'warning':
        return colors.warning;
      default:
        return colors.info;
    }
  };

  const getLabel = (toastType: ToastType) => {
    switch (toastType) {
      case 'success':
        return i18n.t('common.toast.success');
      case 'error':
        return i18n.t('common.toast.error');
      case 'warning':
        return i18n.t('common.toast.warning');
      default:
        return i18n.t('common.toast.info');
    }
  };

  const hide = () => {
    progress.value = withTiming(0, { duration: 250 });
    opacity.value = withTiming(0, { duration: 250 });
    scale.value = withTiming(0.94, { duration: 250 });
    translateY.value = withSpring(-150, { damping: 16, stiffness: 110 }, () => {
      runOnJS(setVisible)(false);
    });
  };

  useImperativeHandle(ref, () => ({
    show: (msg, toastType = 'info') => {
      const accent = getAccentColor(toastType);
      colorValue.value = accent;
      setMessage(msg);
      setType(toastType);
      setVisible(true);

      progress.value = 0;
      opacity.value = withTiming(1, { duration: 280 });
      scale.value = withSpring(1, { damping: 12, stiffness: 100 });
      translateY.value = withSpring(60, { damping: 13, stiffness: 95 });
      progress.value = withTiming(1, { duration: 4000 });

      setTimeout(() => {
        hide();
      }, 4000);
    },
  }));

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progress.value * 100}%`,
    backgroundColor: colorValue.value,
  }));

  if (!visible) return null;

  const accentColor = getAccentColor(type);
  const isAndroid = Platform.OS === 'android';

  const getIcon = (iconColor?: string) => {
    const color = iconColor ?? accentColor;
    switch (type) {
      case 'success':
        return <CheckCircle2 size={22} color={color} />;
      case 'error':
        return <AlertCircle size={22} color={color} />;
      case 'warning':
        return <AlertTriangle size={22} color={color} />;
      default:
        return <Info size={22} color={color} />;
    }
  };

  if (isAndroid) {
    return (
      <Animated.View pointerEvents="box-none" style={[styles.container, animatedStyle]}>
        <View
          style={[
            styles.androidToast,
            {
              backgroundColor: isDark ? '#111827' : '#FFFFFF',
              borderColor: isDark ? 'rgba(255,255,255,0.12)' : '#E5E7EB',
            },
          ]}
        >
          <View style={[styles.androidStatusBar, { backgroundColor: accentColor }]} />
          <View style={[styles.androidIconContainer, { backgroundColor: accentColor }]}>
            {getIcon('#FFFFFF')}
          </View>
          <View style={styles.androidTextContainer}>
            <Text style={[styles.androidTypeText, { color: accentColor }]}>{getLabel(type)}</Text>
            <Text style={[styles.androidMessage, { color: colors.text }]} numberOfLines={3}>
              {message}
            </Text>
          </View>
          <TouchableOpacity onPress={hide} style={styles.androidCloseBtn}>
            <X size={17} color={colors.muted} />
          </TouchableOpacity>
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View pointerEvents="box-none" style={[styles.container, animatedStyle]}>
      <BlurView
        intensity={isDark ? 40 : 60}
        tint={isDark ? 'dark' : 'light'}
        style={[
          styles.toast,
          {
            borderColor: accentColor,
            backgroundColor: isDark ? `${accentColor}15` : `${accentColor}10`,
          },
        ]}
      >
        <View style={styles.content}>
          <View style={[styles.iconContainer, { backgroundColor: `${accentColor}20` }]}>{getIcon()}</View>
          <View style={styles.textContainer}>
            <Text style={[styles.typeText, { color: accentColor }]}>{getLabel(type)}</Text>
            <Text style={[styles.message, { color: colors.text }]} numberOfLines={2}>
              {message}
            </Text>
          </View>
          <TouchableOpacity onPress={hide} style={styles.closeBtn}>
            <X size={16} color={colors.muted} />
          </TouchableOpacity>
        </View>
        <View style={styles.progressContainer}>
          <Animated.View style={[styles.progressBar, progressStyle]} />
        </View>
      </BlurView>
    </Animated.View>
  );
});

ModernToast.displayName = 'ModernToast';

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    zIndex: 9999,
    paddingHorizontal: 20,
  },
  toast: {
    flexDirection: 'column',
    borderRadius: 24,
    borderWidth: 1,
    minWidth: width * 0.85,
    maxWidth: width * 0.95,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 14,
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  typeText: {
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 2,
  },
  message: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
  },
  closeBtn: {
    padding: 4,
    marginLeft: 8,
  },
  progressContainer: {
    height: 3,
    width: '100%',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  progressBar: {
    height: '100%',
  },
  androidToast: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
    width: width * 0.92,
    minHeight: 78,
    borderRadius: 18,
    borderWidth: 1,
    paddingVertical: 14,
    paddingLeft: 18,
    paddingRight: 10,
    overflow: 'hidden',
    elevation: 12,
  },
  androidStatusBar: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 6,
  },
  androidIconContainer: {
    width: 42,
    height: 42,
    borderRadius: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  androidTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  androidTypeText: {
    fontSize: 12,
    fontWeight: '900',
    textTransform: 'uppercase',
    marginBottom: 3,
  },
  androidMessage: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 19,
  },
  androidCloseBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
});

export default ModernToast;

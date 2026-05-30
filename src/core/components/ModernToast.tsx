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
  androidCloseBtn: {
    alignItems: 'center',
    borderRadius: 17,
    height: 34,
    justifyContent: 'center',
    marginLeft: 6,
    width: 34,
  },
  androidIconContainer: {
    alignItems: 'center',
    borderRadius: 13,
    height: 42,
    justifyContent: 'center',
    marginRight: 12,
    width: 42,
  },
  androidMessage: {
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 19,
  },
  androidStatusBar: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    top: 0,
    width: 6,
  },
  androidTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  androidToast: {
    alignItems: 'center',
    borderRadius: 18,
    borderWidth: 1,
    elevation: 12,
    flexDirection: 'row',
    minHeight: 78,
    overflow: 'hidden',
    paddingLeft: 18,
    paddingRight: 10,
    paddingVertical: 14,
    position: 'relative',
    width: width * 0.92,
  },
  androidTypeText: {
    fontSize: 12,
    fontWeight: '900',
    marginBottom: 3,
    textTransform: 'uppercase',
  },
  closeBtn: {
    marginLeft: 8,
    padding: 4,
  },
  container: {
    alignItems: 'center',
    left: 0,
    paddingHorizontal: 20,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 9999,
  },
  content: {
    alignItems: 'center',
    flexDirection: 'row',
    padding: 16,
  },
  iconContainer: {
    alignItems: 'center',
    borderRadius: 14,
    height: 44,
    justifyContent: 'center',
    marginRight: 14,
    width: 44,
  },
  message: {
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
  },
  progressBar: {
    height: '100%',
  },
  progressContainer: {
    backgroundColor: 'rgba(0,0,0,0.05)',
    height: 3,
    width: '100%',
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  toast: {
    borderRadius: 24,
    borderWidth: 1,
    flexDirection: 'column',
    maxWidth: width * 0.95,
    minWidth: width * 0.85,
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
  typeText: {
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
    marginBottom: 2,
    textTransform: 'uppercase',
  },
});

export default ModernToast;

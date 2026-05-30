import React from 'react';
import { ActivityIndicator, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from '../theme/ThemeContext';
import { useSecurityStore } from '../store/use-security-store';

export default function BiometricGuard({ children }: { children: React.ReactNode }) {
  const { colors } = useTheme();
  const isBiometricEnabled = useSecurityStore((state) => state.isBiometricEnabled);
  const authenticate = useSecurityStore((state) => state.authenticate);
  const refreshBiometricAvailability = useSecurityStore((state) => state.refreshBiometricAvailability);

  const [isUnlocked, setIsUnlocked] = React.useState(!isBiometricEnabled);
  const [isBusy, setIsBusy] = React.useState(isBiometricEnabled);

  React.useEffect(() => {
    let isMounted = true;

    const run = async () => {
      if (!isBiometricEnabled) {
        if (isMounted) {
          setIsUnlocked(true);
          setIsBusy(false);
        }
        return;
      }

      setIsBusy(true);
      const isAvailable = await refreshBiometricAvailability();

      if (!isAvailable) {
        if (isMounted) {
          setIsUnlocked(true);
          setIsBusy(false);
        }
        return;
      }

      const success = await authenticate('Déverrouillez zone sensible.');
      if (isMounted) {
        setIsUnlocked(success);
        setIsBusy(false);
      }
    };

    run();

    return () => {
      isMounted = false;
    };
  }, [authenticate, isBiometricEnabled, refreshBiometricAvailability]);

  if (!isBiometricEnabled || isUnlocked) {
    return <>{children}</>;
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }]}>
        {isBusy ? <ActivityIndicator color={colors.primary} /> : null}
        <Text style={[styles.title, { color: colors.text }]}>Accès protégé</Text>
        <Text style={[styles.description, { color: colors.muted }]}>
          Validation biométrique requise.
        </Text>
        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={async () => {
            setIsBusy(true);
            const success = await authenticate('Déverrouillez zone sensible.');
            setIsUnlocked(success);
            setIsBusy(false);
          }}
          disabled={isBusy}
        >
          <Text style={styles.buttonText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 16,
    marginTop: 8,
    minWidth: 160,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },
  buttonText: {
    color: '#FFFFFF',
    fontWeight: '800',
    textAlign: 'center',
  },
  card: {
    alignItems: 'center',
    borderRadius: 24,
    borderWidth: 1,
    gap: 12,
    padding: 24,
  },
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
  },
});

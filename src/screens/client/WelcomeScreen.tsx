import React from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ImageBackground, 
  Dimensions,
  SafeAreaView
} from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Button } from '../../components/Button';
import { Spacing, Typography } from '../../constants/Layout';
import { StatusBar } from 'expo-status-bar';

const { width, height } = Dimensions.get('window');

export const WelcomeScreen: React.FC = () => {
  const { colors, isDark } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      
      {/* Hero Section */}
      <View style={styles.heroContainer}>
        {/* Placeholder for a premium illustration or image */}
        <View style={[styles.illustrationPlaceholder, { backgroundColor: colors.backgroundSecondary }]}>
          <Text style={{ color: colors.muted }}>[Illustration Premium de Livraison]</Text>
        </View>
      </View>

      <View style={styles.footer}>
        <Text style={[styles.title, { color: colors.text }]}>
          ParaQuick
        </Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          La livraison rvolutionnaire  Parakou. Rapide, scurise et fiable.
        </Text>

        <View style={styles.buttonContainer}>
          <Button 
            title="Commencer" 
            onPress={() => console.log('Get Started')} 
            size="lg"
            style={styles.mainButton}
          />
          <Button 
            title="Se connecter" 
            onPress={() => console.log('Login')} 
            variant="outline"
            size="lg"
          />
        </View>

        <Text style={[styles.terms, { color: colors.muted }]}>
          En continuant, vous acceptez nos Conditions d'utilisation
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  heroContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  illustrationPlaceholder: {
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: Spacing.borderRadius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.05)',
  },
  footer: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xl,
    borderTopLeftRadius: Spacing.borderRadius.lg,
    borderTopRightRadius: Spacing.borderRadius.lg,
  },
  title: {
    fontSize: Typography.sizes.h1,
    fontWeight: Typography.weights.bold as any,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  subtitle: {
    fontSize: Typography.sizes.md,
    textAlign: 'center',
    marginBottom: Spacing.xl,
    lineHeight: 24,
  },
  buttonContainer: {
    gap: Spacing.md,
  },
  mainButton: {
    shadowColor: '#FF6B00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  terms: {
    fontSize: Typography.sizes.xs,
    textAlign: 'center',
    marginTop: Spacing.lg,
  },
});

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, SafeAreaView, useColorScheme } from 'react-native';
import { AlertTriangle, RefreshCcw } from 'lucide-react-native';
import { Colors } from '../constants/Colors';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
  }

  private handleReset = () => {
    this.setState({ hasError: false });
  };

  public render() {
    if (this.state.hasError) {
      return <ErrorFallback onReset={this.handleReset} />;
    }

    return this.props.children;
  }
}

const ErrorFallback = ({ onReset }: { onReset: () => void }) => {
  const scheme = useColorScheme();
  const isDark = scheme === 'dark';
  const colors = Colors[isDark ? 'dark' : 'light'];

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: isDark ? colors.background : '#F9FAFB' }]}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <AlertTriangle size={64} color="#FF3B30" />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>Oups ! Quelque chose s'est mal passé.</Text>
        <Text style={[styles.subtitle, { color: colors.muted }]}>
          L'application a rencontré une erreur inattendue. Nos équipes ont été notifiées.
        </Text>
        <TouchableOpacity style={[styles.button, { backgroundColor: isDark ? colors.card : '#111827' }]} onPress={onReset}>
          <RefreshCcw size={20} color="#FFF" style={styles.buttonIcon} />
          <Text style={styles.buttonText}>Recharger l'application</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

export default function ErrorBoundaryWithTheme(props: Props) {
  return <ErrorBoundary {...props} />;
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingVertical: 16
  },
  buttonIcon: {
    marginRight: 10
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700'
  },
  container: {
    flex: 1,
  },
  content: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 30
  },
  iconContainer: {
    backgroundColor: '#FF3B3015',
    borderRadius: 32,
    marginBottom: 24,
    padding: 20
  },
  subtitle: {
    color: '#6B7280',
    fontSize: 16,
    lineHeight: 24,
    marginBottom: 32,
    textAlign: 'center'
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    marginBottom: 12,
    textAlign: 'center'
  }
});

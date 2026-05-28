import 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ThemeProvider } from './src/core/theme/ThemeContext';
import AppNavigator from './src/navigation/AppNavigator';
import { ErrorBoundary } from './src/core/components/ErrorBoundary';
import './src/core/i18n';

import { OfflineBanner } from './src/core/components/ui/OfflineBanner';

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <SafeAreaProvider>
          <AppNavigator />
          <OfflineBanner />
        </SafeAreaProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;

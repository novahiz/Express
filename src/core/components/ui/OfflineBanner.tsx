import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, Platform } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import Animated, { FadeInUp, FadeOutUp } from 'react-native-reanimated';
import { WifiOff } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export const OfflineBanner = () => {
  const [isOffline, setIsOffline] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    const removeNetInfoSubscription = NetInfo.addEventListener((state) => {
      const offline = !(state.isConnected && state.isInternetReachable !== false);
      setIsOffline(offline);
    });

    return () => removeNetInfoSubscription();
  }, []);

  if (!isOffline) return null;

  return (
    <Animated.View 
      entering={FadeInUp} 
      exiting={FadeOutUp}
      pointerEvents="none"
      style={[
        styles.container, 
        { paddingTop: Platform.OS === 'ios' ? insets.top : 10 }
      ]}
    >
      <View style={styles.content}>
        <WifiOff size={16} color="#FFF" />
        <Text style={styles.text}>Connexion perdue. Mode hors-ligne activé.</Text>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#EF4444',
    left: 0,
    paddingBottom: 10,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 9999,
  },
  content: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
  },
  text: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '700',
  },
});

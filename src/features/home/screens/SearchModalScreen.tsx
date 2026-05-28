import React, { useMemo, useState } from 'react';
import { StyleSheet, View, FlatList, TouchableOpacity, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Search as SearchIcon, X, History, ChevronRight, Navigation, Frown } from 'lucide-react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, { FadeInDown, Layout } from 'react-native-reanimated';
import { useTheme } from '../../../core/theme/ThemeContext';
import AppBackground from '../../../core/components/AppBackground';
import { useAddressStore } from '../../../core/store/use-address-store';
import { useLocationStore } from '../../../core/store/use-location-store';
import { AppTextInput } from '../../../core/components/ui/AppTextInput';

interface LocationResult {
  place_id: string;
  display_name: string;
}

const STATIC_LOCATIONS = [
  'Titirou, Parakou, Bénin',
  'Banikanni, Parakou, Bénin',
  'Mairie de Parakou, Parakou, Bénin',
  'Albarika, Parakou, Bénin',
  'Akpakpa, Cotonou, Bénin',
  'Porto-Novo, Bénin',
];

export const SearchModalScreen: React.FC = () => {
  const navigation = useNavigation();
  const { colors, isDark } = useTheme();
  const addresses = useAddressStore((state) => state.addresses);
  const { recentSearches, setDestination, pushRecentSearch } = useLocationStore();
  const [query, setQuery] = useState('');

  const results = useMemo(() => {
    const addressPool = [
      ...STATIC_LOCATIONS,
      ...addresses.map((address) => `${address.name}, ${address.address}`),
      ...recentSearches,
    ];
    const uniquePool = [...new Set(addressPool)];
    if (query.trim().length < 2) return [];
    return uniquePool
      .filter((entry) => entry.toLowerCase().includes(query.toLowerCase()))
      .slice(0, 12)
      .map((entry, index) => ({ place_id: `${index}-${entry}`, display_name: entry }));
  }, [addresses, query, recentSearches]);

  const handleSelect = (item: LocationResult) => {
    setDestination(item.display_name);
    pushRecentSearch(item.display_name);
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <AppBackground variant="welcome" />
      <SafeAreaView edges={['top']} style={{ flex: 1 }}>
        <View style={styles.header}>
          <View style={[styles.searchBar, { backgroundColor: isDark ? 'rgba(255,255,255,0.05)' : '#F5F5F5' }]}>
            <SearchIcon size={20} color={colors.primary} style={styles.searchIcon} />
            <AppTextInput
              autoFocus
              placeholder="Entrez une destination..."
              placeholderTextColor={colors.muted}
              style={[styles.input, { color: colors.text }]}
              value={query}
              onChangeText={setQuery}
              selectionColor={colors.primary}
            />
            {query.length > 0 ? (
              <TouchableOpacity onPress={() => setQuery('')}>
                <X size={18} color={colors.muted} />
              </TouchableOpacity>
            ) : null}
          </View>

          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelBtn}>
            <Text style={[styles.cancelText, { color: colors.text }]}>Annuler</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={results}
          keyExtractor={(item) => item.place_id}
          contentContainerStyle={styles.list}
          keyboardShouldPersistTaps="handled"
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeInDown.delay(index * 40).springify()} layout={Layout.springify()}>
              <TouchableOpacity style={[styles.resultItem, { borderBottomColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)' }]} onPress={() => handleSelect(item)}>
                <View style={[styles.iconContainer, { backgroundColor: colors.primary + '10' }]}>
                  <Navigation size={18} color={colors.primary} />
                </View>
                <View style={styles.resultTextContainer}>
                  <Text style={[styles.resultName, { color: colors.text }]} numberOfLines={2}>
                    {item.display_name}
                  </Text>
                </View>
                <ChevronRight size={16} color={colors.muted} />
              </TouchableOpacity>
            </Animated.View>
          )}
          ListEmptyComponent={() =>
            query.length >= 2 ? (
              <View style={styles.emptyContainer}>
                <View style={[styles.emptyIconBox, { backgroundColor: colors.muted + '10' }]}>
                  <Frown size={40} color={colors.muted} />
                </View>
                <Text style={[styles.emptyText, { color: colors.text }]}>Aucun résultat trouvé</Text>
                <Text style={[styles.emptySub, { color: colors.muted }]}>Essayez autre quartier ou ville.</Text>
              </View>
            ) : (
              <View style={styles.recentSection}>
                <View style={styles.sectionHeader}>
                  <History size={16} color={colors.muted} />
                  <Text style={[styles.sectionTitle, { color: colors.muted }]}>RECHERCHES RÉCENTES</Text>
                </View>
                {recentSearches.length === 0 ? (
                  <Text style={[styles.recentEmpty, { color: colors.muted }]}>Aucune recherche récente.</Text>
                ) : (
                  recentSearches.map((entry) => (
                    <TouchableOpacity key={entry} style={styles.recentItem} onPress={() => handleSelect({ place_id: entry, display_name: entry })}>
                      <Text style={[styles.recentText, { color: colors.text }]}>{entry}</Text>
                    </TouchableOpacity>
                  ))
                )}
              </View>
            )
          }
        />
      </SafeAreaView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 15, gap: 12 },
  searchBar: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 15, height: 52, borderRadius: 16, borderWidth: 1, borderColor: 'rgba(155,161,166,0.1)' },
  searchIcon: { marginRight: 12 },
  input: { flex: 1, fontSize: 16, fontWeight: '600', padding: 0 },
  cancelBtn: { paddingVertical: 8 },
  cancelText: { fontSize: 15, fontWeight: '700' },
  list: { paddingHorizontal: 20, paddingBottom: 40 },
  resultItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 18, borderBottomWidth: 1 },
  iconContainer: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginRight: 16 },
  resultTextContainer: { flex: 1 },
  resultName: { fontSize: 15, fontWeight: '700', letterSpacing: -0.2 },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', marginTop: 80, paddingHorizontal: 40 },
  emptyIconBox: { width: 80, height: 80, borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyText: { fontSize: 18, fontWeight: '900' },
  emptySub: { fontSize: 14, fontWeight: '600', textAlign: 'center', marginTop: 8, opacity: 0.6 },
  recentSection: { marginTop: 20 },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 15, marginLeft: 4 },
  sectionTitle: { fontSize: 11, fontWeight: '900', letterSpacing: 1.2 },
  recentEmpty: { fontSize: 14, fontWeight: '600', textAlign: 'center', marginTop: 20, opacity: 0.5 },
  recentItem: { paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: 'rgba(155,161,166,0.08)' },
  recentText: { fontSize: 14, fontWeight: '600' },
});

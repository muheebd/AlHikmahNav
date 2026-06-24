import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, TextInput, FlatList,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors, FontSizes, Spacing } from '../theme/colors';
import { useBuildings } from '../hooks/useBuildings';
import { Building, BuildingCategory, RootStackParamList } from '../types';

const CATEGORIES: BuildingCategory[] = [
  'Academic', 'Administrative', 'Lecture Theatre', 'Library',
  'Mosque', 'Hostel', 'Cafeteria', 'Clinic', 'Sports', 'Security',
];

const CATEGORY_ICONS: Record<string, any> = {
  Academic: 'book-outline',
  Administrative: 'business-outline',
  'Lecture Theatre': 'videocam-outline',
  Library: 'library-outline',
  Mosque: 'moon-outline',
  Hostel: 'home-outline',
  Cafeteria: 'restaurant-outline',
  Clinic: 'medical-outline',
  Sports: 'football-outline',
  Security: 'shield-outline',
};

export default function SearchScreen() {
  const { buildings, loading, search, getByCategory } = useBuildings();
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<BuildingCategory | null>(null);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const results: Building[] = query.trim()
    ? search(query)
    : activeCategory
    ? getByCategory(activeCategory)
    : buildings;

  const handleCategoryPress = (cat: BuildingCategory) => {
    setActiveCategory(activeCategory === cat ? null : cat);
    setQuery('');
  };

  const renderBuilding = ({ item }: { item: Building }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => navigation.navigate('BuildingDetail', { building: item })}
    >
      <View style={styles.cardIcon}>
        <Ionicons
          name={CATEGORY_ICONS[item.category] || 'business-outline'}
          size={26}
          color={Colors.primary}
        />
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardName}>{item.name}</Text>
        <Text style={styles.cardCategory}>{item.category}</Text>
        <Text style={styles.cardServices} numberOfLines={1}>
          {item.services.slice(0, 3).join(' • ')}
        </Text>
        {item.nicknames?.length > 0 && (
          <View style={styles.nicknamesRow}>
            {item.nicknames.slice(0, 3).map((n) => (
              <View key={n} style={styles.nicknameBadge}>
                <Text style={styles.nicknameText}>{n}</Text>
              </View>
            ))}
          </View>
        )}
      </View>
      <Ionicons name="chevron-forward" size={18} color={Colors.grayLight} />
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      {/* Search bar */}
      <View style={styles.searchHeader}>
        <Text style={styles.title}>Find a Location</Text>
        <View style={styles.searchBar}>
          <Ionicons name="search-outline" size={20} color={Colors.gray} />
          <TextInput
            style={styles.input}
            value={query}
            onChangeText={setQuery}
            placeholder='Search: "LT1", "clinic", "I want to eat"...'
            placeholderTextColor={Colors.gray}
            autoCorrect={false}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery('')}>
              <Ionicons name="close-circle" size={18} color={Colors.gray} />
            </TouchableOpacity>
          )}
        </View>

        {/* Category chips */}
        <FlatList
          data={CATEGORIES}
          horizontal
          showsHorizontalScrollIndicator={false}
          keyExtractor={(item) => item}
          contentContainerStyle={styles.chipsRow}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[styles.chip, activeCategory === item && styles.chipActive]}
              onPress={() => handleCategoryPress(item)}
            >
              <Ionicons
                name={CATEGORY_ICONS[item]}
                size={14}
                color={activeCategory === item ? Colors.white : Colors.primary}
              />
              <Text style={[styles.chipText, activeCategory === item && styles.chipTextActive]}>
                {item}
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>

      {/* Results */}
      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={results}
          keyExtractor={(item) => item.id}
          renderItem={renderBuilding}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="search-outline" size={60} color={Colors.grayLight} />
              <Text style={styles.emptyText}>No results found</Text>
              <Text style={styles.emptySubtext}>Try a different name or nickname</Text>
            </View>
          }
          ListHeaderComponent={
            <Text style={styles.resultCount}>
              {results.length} location{results.length !== 1 ? 's' : ''} found
            </Text>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.grayBg },
  searchHeader: { backgroundColor: Colors.white, paddingBottom: Spacing.sm, elevation: 3, shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4 },
  title: { fontSize: FontSizes.xxl, fontWeight: '800', color: Colors.black, paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, paddingBottom: Spacing.sm },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.grayBg, borderRadius: 14,
    paddingHorizontal: Spacing.md, paddingVertical: 12,
    marginHorizontal: Spacing.lg, marginBottom: Spacing.sm,
    borderWidth: 1.5, borderColor: Colors.border,
  },
  input: { flex: 1, fontSize: FontSizes.md, color: Colors.black },
  chipsRow: { paddingHorizontal: Spacing.lg, gap: 8, paddingBottom: Spacing.sm },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderWidth: 1.5, borderColor: Colors.primary, borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  chipActive: { backgroundColor: Colors.primary },
  chipText: { fontSize: FontSizes.xs, fontWeight: '600', color: Colors.primary },
  chipTextActive: { color: Colors.white },
  list: { padding: Spacing.lg, gap: Spacing.sm },
  resultCount: { fontSize: FontSizes.sm, color: Colors.gray, marginBottom: Spacing.sm },
  card: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.white, borderRadius: 16,
    padding: Spacing.md, gap: Spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  cardIcon: {
    width: 52, height: 52, borderRadius: 14,
    backgroundColor: Colors.primary + '12',
    justifyContent: 'center', alignItems: 'center',
  },
  cardBody: { flex: 1 },
  cardName: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.black, marginBottom: 2 },
  cardCategory: { fontSize: FontSizes.xs, color: Colors.primary, fontWeight: '600', marginBottom: 2 },
  cardServices: { fontSize: FontSizes.xs, color: Colors.gray, marginBottom: 4 },
  nicknamesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  nicknameBadge: { backgroundColor: Colors.grayBg, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 },
  nicknameText: { fontSize: 10, color: Colors.gray },
  empty: { alignItems: 'center', paddingTop: 60, gap: Spacing.sm },
  emptyText: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.gray },
  emptySubtext: { fontSize: FontSizes.sm, color: Colors.grayLight },
});

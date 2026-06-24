import React from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors, FontSizes, Spacing } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import { useBuildings } from '../hooks/useBuildings';
import { Building, BuildingCategory, RootStackParamList } from '../types';

const CATEGORIES: { label: string; value: BuildingCategory; icon: any; color: string }[] = [
  { label: 'Academic', value: 'Academic', icon: 'book-outline', color: '#3B82F6' },
  { label: 'Admin', value: 'Administrative', icon: 'business-outline', color: '#8B5CF6' },
  { label: 'Theatre', value: 'Lecture Theatre', icon: 'videocam-outline', color: '#EC4899' },
  { label: 'Library', value: 'Library', icon: 'library-outline', color: '#F59E0B' },
  { label: 'Mosque', value: 'Mosque', icon: 'moon-outline', color: '#10B981' },
  { label: 'Hostel', value: 'Hostel', icon: 'home-outline', color: '#6366F1' },
  { label: 'Cafeteria', value: 'Cafeteria', icon: 'restaurant-outline', color: '#F97316' },
  { label: 'Clinic', value: 'Clinic', icon: 'medical-outline', color: '#EF4444' },
];

export default function HomeScreen() {
  const { user, logout } = useAuth();
  const { buildings, loading, getLandmarks } = useBuildings();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const landmarks = getLandmarks();

  const greeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{greeting()},</Text>
            <Text style={styles.userName}>
              {user?.displayName || user?.email?.split('@')[0] || 'Student'} 👋
            </Text>
          </View>
          <TouchableOpacity
            style={styles.profileBtn}
            onPress={() => navigation.navigate('Profile' as any)}
          >
            <View style={styles.profileInitial}>
              <Text style={styles.profileInitialText}>
                {user?.displayName?.charAt(0).toUpperCase() ||
                  user?.email?.charAt(0).toUpperCase() || 'S'}
              </Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Search Bar Shortcut */}
        <TouchableOpacity
          style={styles.searchBar}
          onPress={() => navigation.getParent()?.navigate('Search')}
        >
          <Ionicons name="search-outline" size={20} color={Colors.gray} />
          <Text style={styles.searchPlaceholder}>Search buildings, rooms...</Text>
        </TouchableOpacity>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickRow}>
            {[
              { icon: 'map-outline', label: 'Campus Map', tab: 'Map' },
              { icon: 'time-outline', label: 'Room Status', tab: 'Rooms' },
              { icon: 'chatbubble-outline', label: 'Ask AI', tab: 'Chat' },
              { icon: 'navigate-outline', label: 'Directions', tab: 'Map' },
            ].map((action) => (
              <TouchableOpacity
                key={action.label}
                style={styles.quickBtn}
                onPress={() => navigation.getParent()?.navigate(action.tab as any)}
              >
                <View style={styles.quickIcon}>
                  <Ionicons name={action.icon as any} size={22} color={Colors.primary} />
                </View>
                <Text style={styles.quickLabel}>{action.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Categories */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Browse by Category</Text>
          <View style={styles.categoriesGrid}>
            {CATEGORIES.map((cat) => (
              <TouchableOpacity
                key={cat.value}
                style={styles.catCard}
                onPress={() =>
                  navigation.getParent()?.navigate('Search', { category: cat.value })
                }
              >
                <View style={[styles.catIcon, { backgroundColor: cat.color + '20' }]}>
                  <Ionicons name={cat.icon} size={24} color={cat.color} />
                </View>
                <Text style={styles.catLabel}>{cat.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Landmarks */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Key Landmarks</Text>
            <TouchableOpacity
              onPress={() => navigation.getParent()?.navigate('Search' as any)}
            >
              <Text style={styles.seeAll}>See all</Text>
            </TouchableOpacity>
          </View>
          {loading ? (
            <Text style={styles.loadingText}>Loading buildings...</Text>
          ) : landmarks.length === 0 ? (
            <View style={styles.emptyLandmarks}>
              <Ionicons name="business-outline" size={40} color={Colors.grayLight} />
              <Text style={styles.emptyText}>No buildings yet</Text>
              <Text style={styles.emptySubText}>
                {user?.role === 'admin'
                  ? 'Go to Admin Panel → Seed to add campus data'
                  : 'Campus data will appear here soon'}
              </Text>
            </View>
          ) : (
            <FlatList
              data={landmarks}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.landmarkCard}
                  onPress={() => navigation.navigate('BuildingDetail', { building: item })}
                >
                  <View style={styles.landmarkImage}>
                    <Ionicons name="business" size={40} color={Colors.primary} />
                  </View>
                  <View style={styles.landmarkInfo}>
                    <Text style={styles.landmarkName} numberOfLines={2}>
                      {item.name}
                    </Text>
                    <View style={styles.landmarkBadge}>
                      <Text style={styles.landmarkCategory}>{item.category}</Text>
                    </View>
                  </View>
                </TouchableOpacity>
              )}
              contentContainerStyle={{ paddingHorizontal: Spacing.lg, gap: Spacing.md }}
            />
          )}
        </View>

        {/* Admin shortcut */}
        {user?.role === 'admin' && (
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.adminBtn}
              onPress={() => navigation.navigate('AdminPanel')}
            >
              <Ionicons name="settings-outline" size={20} color={Colors.white} />
              <Text style={styles.adminBtnText}>Open Admin Panel</Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.grayBg },
  header: {
    backgroundColor: Colors.primary,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingTop: Spacing.md, paddingBottom: Spacing.xl,
  },
  greeting: { color: 'rgba(255,255,255,0.8)', fontSize: FontSizes.sm },
  userName: { color: Colors.white, fontSize: FontSizes.xxl, fontWeight: '800' },
  profileBtn: { padding: 4 },
  profileInitial: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)',
  },
  profileInitialText: {
    color: Colors.white, fontSize: FontSizes.lg, fontWeight: '800',
  },
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.white, borderRadius: 14,
    paddingHorizontal: Spacing.md, paddingVertical: 14,
    marginHorizontal: Spacing.lg, marginTop: -20,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1, shadowRadius: 8, elevation: 5,
  },
  searchPlaceholder: { color: Colors.gray, fontSize: FontSizes.md },
  section: { paddingTop: Spacing.lg },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm,
  },
  sectionTitle: {
    fontSize: FontSizes.lg, fontWeight: '700', color: Colors.black,
    paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm,
  },
  seeAll: { color: Colors.primary, fontSize: FontSizes.sm, fontWeight: '600' },
  quickRow: {
    flexDirection: 'row', justifyContent: 'space-around',
    paddingHorizontal: Spacing.lg,
  },
  quickBtn: { alignItems: 'center', gap: 6 },
  quickIcon: {
    width: 56, height: 56, borderRadius: 16,
    backgroundColor: Colors.white, justifyContent: 'center', alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 4, elevation: 3,
  },
  quickLabel: { fontSize: FontSizes.xs, color: Colors.gray, fontWeight: '500' },
  categoriesGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: Spacing.lg, gap: Spacing.sm,
  },
  catCard: {
    width: '22%', alignItems: 'center', gap: 6,
    backgroundColor: Colors.white, borderRadius: 14, padding: Spacing.sm,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 3, elevation: 2,
  },
  catIcon: { width: 44, height: 44, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  catLabel: { fontSize: 10, color: Colors.black, fontWeight: '600', textAlign: 'center' },
  landmarkCard: {
    width: 160, backgroundColor: Colors.white, borderRadius: 16, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08, shadowRadius: 4, elevation: 3,
  },
  landmarkImage: {
    height: 100, backgroundColor: Colors.primary + '15',
    justifyContent: 'center', alignItems: 'center',
  },
  landmarkInfo: { padding: Spacing.sm },
  landmarkName: { fontSize: FontSizes.sm, fontWeight: '700', color: Colors.black, marginBottom: 4 },
  landmarkBadge: {
    backgroundColor: Colors.primary + '15', borderRadius: 6,
    paddingHorizontal: 6, paddingVertical: 2, alignSelf: 'flex-start',
  },
  landmarkCategory: { fontSize: 10, color: Colors.primary, fontWeight: '600' },
  loadingText: {
    textAlign: 'center', color: Colors.gray,
    fontSize: FontSizes.sm, paddingVertical: Spacing.lg,
  },
  emptyLandmarks: {
    alignItems: 'center', paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg, gap: Spacing.sm,
  },
  emptyText: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.gray },
  emptySubText: { fontSize: FontSizes.sm, color: Colors.grayLight, textAlign: 'center' },
  adminBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: Colors.primaryDark, borderRadius: 14,
    paddingVertical: 14, marginHorizontal: Spacing.lg,
  },
  adminBtnText: { color: Colors.white, fontSize: FontSizes.md, fontWeight: '700' },
});
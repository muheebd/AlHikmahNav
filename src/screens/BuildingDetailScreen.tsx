import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Linking,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Colors, FontSizes, Spacing } from '../theme/colors';
import { RootStackParamList } from '../types';

type Route = RouteProp<RootStackParamList, 'BuildingDetail'>;

export default function BuildingDetailScreen() {
  const navigation = useNavigation();
  const {
    params: { building },
  } = useRoute<Route>();

  const openDirections = () => {
    const url = Platform.select({
      ios: `maps://app?daddr=${building.latitude},${building.longitude}&dirflg=w`,
      android: `google.navigation:q=${building.latitude},${building.longitude}&mode=w`,
    });
    if (url)
      Linking.openURL(url).catch(() =>
        Linking.openURL(
          `https://www.google.com/maps/dir/?api=1&destination=${building.latitude},${building.longitude}`,
        ),
      );
  };

  const viewOnMap = () => {
    navigation.goBack();
    setTimeout(() => {
      navigation.getParent()?.navigate('Main', {
        screen: 'Map',
        params: { building },
      });
    }, 300);
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Hero */}
      <View style={styles.hero}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={22} color={Colors.white} />
        </TouchableOpacity>
        <View style={styles.heroIcon}>
          <Ionicons name="business" size={60} color={Colors.white} />
        </View>
        <Text style={styles.heroName}>{building.name}</Text>
        <View style={styles.heroBadge}>
          <Text style={styles.heroBadgeText}>{building.category}</Text>
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Action buttons */}
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.actionBtn} onPress={openDirections}>
            <Ionicons name="navigate" size={22} color={Colors.white} />
            <Text style={styles.actionBtnText}>Directions</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionBtn, styles.actionBtnOutline]}
            onPress={viewOnMap}
          >
            <Ionicons name="map-outline" size={22} color={Colors.primary} />
            <Text style={[styles.actionBtnText, { color: Colors.primary }]}>
              View on Map
            </Text>
          </TouchableOpacity>
        </View>

        {/* Description */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>About</Text>
          <Text style={styles.description}>{building.description}</Text>
        </View>

        {/* Services */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Services & Facilities</Text>
          <View style={styles.servicesList}>
            {building.services.map((service) => (
              <View key={service} style={styles.serviceItem}>
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color={Colors.success}
                />
                <Text style={styles.serviceText}>{service}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Nicknames */}
        {building.nicknames?.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Also Known As</Text>
            <View style={styles.nicknamesRow}>
              {building.nicknames.map((n) => (
                <View key={n} style={styles.nicknameBadge}>
                  <Text style={styles.nicknameText}>{n}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Location info */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Location Details</Text>
          <View style={styles.infoRow}>
            <Ionicons name="layers-outline" size={18} color={Colors.gray} />
            <Text style={styles.infoText}>
              {building.floor} floor{building.floor > 1 ? 's' : ''}
            </Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="location-outline" size={18} color={Colors.gray} />
            <Text style={styles.infoText}>
              {building.latitude.toFixed(4)}°N, {building.longitude.toFixed(4)}
              °E
            </Text>
          </View>
          {building.isLandmark && (
            <View style={styles.infoRow}>
              <Ionicons name="star" size={18} color={Colors.warning} />
              <Text style={styles.infoText}>Key campus landmark</Text>
            </View>
          )}
        </View>

        <View style={{ height: Spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.grayBg },
  hero: {
    backgroundColor: Colors.primary,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    paddingBottom: Spacing.xl,
    alignItems: 'center',
  },
  backBtn: {
    position: 'absolute',
    top: Spacing.md,
    left: Spacing.lg,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  heroIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  heroName: {
    fontSize: FontSizes.xl,
    fontWeight: '800',
    color: Colors.white,
    textAlign: 'center',
    marginBottom: Spacing.sm,
  },
  heroBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  heroBadgeText: {
    color: Colors.white,
    fontSize: FontSizes.sm,
    fontWeight: '600',
  },
  content: { flex: 1, padding: Spacing.lg },
  actionsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    borderRadius: 14,
    paddingVertical: 14,
  },
  actionBtnOutline: {
    backgroundColor: Colors.white,
    borderWidth: 1.5,
    borderColor: Colors.primary,
  },
  actionBtnText: {
    color: Colors.white,
    fontSize: FontSizes.md,
    fontWeight: '700',
  },
  card: {
    backgroundColor: Colors.white,
    borderRadius: 16,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  cardTitle: {
    fontSize: FontSizes.md,
    fontWeight: '700',
    color: Colors.black,
    marginBottom: Spacing.sm,
  },
  description: { fontSize: FontSizes.md, color: Colors.gray, lineHeight: 22 },
  servicesList: { gap: 10 },
  serviceItem: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  serviceText: { fontSize: FontSizes.md, color: Colors.black },
  nicknamesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  nicknameBadge: {
    backgroundColor: Colors.primary + '15',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  nicknameText: {
    fontSize: FontSizes.sm,
    color: Colors.primary,
    fontWeight: '600',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 8,
  },
  infoText: { fontSize: FontSizes.md, color: Colors.gray },
});

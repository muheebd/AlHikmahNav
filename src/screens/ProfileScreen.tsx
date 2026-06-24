import React from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Colors, FontSizes, Spacing } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const navigation = useNavigation();

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Sign Out', style: 'destructive', onPress: logout },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>My Profile</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Avatar */}
      <View style={styles.avatarSection}>
        <View style={styles.avatarCircle}>
          <Text style={styles.avatarText}>
            {user?.displayName?.charAt(0).toUpperCase() || 'S'}
          </Text>
        </View>
        <Text style={styles.name}>{user?.displayName || 'Student'}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>
            {user?.role?.toUpperCase() || 'STUDENT'}
          </Text>
        </View>
      </View>

      {/* Details */}
      <View style={styles.detailsCard}>
        {[
          { icon: 'person-outline', label: 'Full Name', value: user?.displayName },
          { icon: 'mail-outline', label: 'Email', value: user?.email },
          { icon: 'card-outline', label: 'Matric Number', value: user?.matricNumber || 'Not set' },
          { icon: 'business-outline', label: 'Faculty', value: user?.faculty || 'Not set' },
          { icon: 'shield-outline', label: 'Role', value: user?.role },
        ].map((item) => (
          <View key={item.label} style={styles.detailRow}>
            <Ionicons name={item.icon as any} size={20} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.detailLabel}>{item.label}</Text>
              <Text style={styles.detailValue}>{item.value}</Text>
            </View>
          </View>
        ))}
      </View>

      {/* Sign Out */}
      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color={Colors.danger} />
        <Text style={styles.logoutText}>Sign Out</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.grayBg },
  header: {
    backgroundColor: Colors.primary,
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', padding: Spacing.lg,
  },
  headerTitle: { color: Colors.white, fontSize: FontSizes.lg, fontWeight: '700' },
  avatarSection: { backgroundColor: Colors.primary, alignItems: 'center', paddingBottom: Spacing.xl },
  avatarCircle: {
    width: 90, height: 90, borderRadius: 45,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center', alignItems: 'center', marginBottom: Spacing.sm,
  },
  avatarText: { color: Colors.white, fontSize: 40, fontWeight: '800' },
  name: { color: Colors.white, fontSize: FontSizes.xl, fontWeight: '800' },
  email: { color: 'rgba(255,255,255,0.8)', fontSize: FontSizes.sm, marginTop: 4 },
  roleBadge: {
    backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20,
    paddingHorizontal: 14, paddingVertical: 4, marginTop: Spacing.sm,
  },
  roleText: { color: Colors.white, fontSize: FontSizes.xs, fontWeight: '700' },
  detailsCard: {
    backgroundColor: Colors.white, borderRadius: 16,
    margin: Spacing.lg, padding: Spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  detailRow: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  detailLabel: { fontSize: FontSizes.xs, color: Colors.gray },
  detailValue: { fontSize: FontSizes.md, color: Colors.black, fontWeight: '600' },
  logoutBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: Spacing.sm, marginHorizontal: Spacing.lg,
    borderWidth: 1.5, borderColor: Colors.danger,
    borderRadius: 14, paddingVertical: 14,
  },
  logoutText: { color: Colors.danger, fontSize: FontSizes.md, fontWeight: '700' },
});
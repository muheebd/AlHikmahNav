import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ScrollView, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors, FontSizes, Spacing } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import { UserRole, RootStackParamList } from '../types';

type Props = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Register'>;
};

const roles: { label: string; value: UserRole; icon: any }[] = [
  { label: 'Student', value: 'student', icon: 'school-outline' },
  { label: 'Staff', value: 'staff', icon: 'briefcase-outline' },
  { label: 'Visitor', value: 'visitor', icon: 'person-outline' },
];

export default function RegisterScreen({ navigation }: Props) {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('student');
  const [matricNumber, setMatricNumber] = useState('');
  const [faculty, setFaculty] = useState('');
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    setLoading(true);
    try {
      await register({
        email: email.trim(),
        password,
        displayName: name,
        role,
        matricNumber,
        faculty,
      });
      // Navigation handled automatically by AppNavigator
    } catch (err: any) {
      Alert.alert('Registration Failed', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          {/* Header */}
          <View style={styles.topBar}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Ionicons name="arrow-back" size={24} color={Colors.white} />
            </TouchableOpacity>
            <Text style={styles.topTitle}>Create Account</Text>
            <View style={{ width: 24 }} />
          </View>

          <View style={styles.card}>
            <Text style={styles.heading}>Join Al-Hikmah Navigator</Text>

            {/* Role selector */}
            <Text style={styles.label}>I am a...</Text>
            <View style={styles.roleRow}>
              {roles.map((r) => (
                <TouchableOpacity
                  key={r.value}
                  style={[styles.roleBtn, role === r.value && styles.roleBtnActive]}
                  onPress={() => setRole(r.value)}
                >
                  <Ionicons
                    name={r.icon}
                    size={20}
                    color={role === r.value ? Colors.white : Colors.primary}
                  />
                  <Text style={[styles.roleText, role === r.value && styles.roleTextActive]}>
                    {r.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Fields */}
            {[
              { label: 'Full Name *', value: name, setter: setName, placeholder: 'Your full name', icon: 'person-outline', keyboard: 'default' as const },
              { label: 'Email Address *', value: email, setter: setEmail, placeholder: 'you@alhikmah.edu.ng', icon: 'mail-outline', keyboard: 'email-address' as const },
              { label: 'Password *', value: password, setter: setPassword, placeholder: 'Min 6 characters', icon: 'lock-closed-outline', keyboard: 'default' as const, secure: true },
            ].map((field) => (
              <View style={styles.inputGroup} key={field.label}>
                <Text style={styles.label}>{field.label}</Text>
                <View style={styles.inputRow}>
                  <Ionicons name={field.icon as any} size={20} color={Colors.gray} />
                  <TextInput
                    style={styles.input}
                    value={field.value}
                    onChangeText={field.setter}
                    placeholder={field.placeholder}
                    keyboardType={field.keyboard}
                    autoCapitalize="none"
                    secureTextEntry={field.secure}
                    placeholderTextColor={Colors.grayLight}
                  />
                </View>
              </View>
            ))}

            {role === 'student' && (
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Matric Number</Text>
                <View style={styles.inputRow}>
                  <Ionicons name="card-outline" size={20} color={Colors.gray} />
                  <TextInput
                    style={styles.input}
                    value={matricNumber}
                    onChangeText={setMatricNumber}
                    placeholder="e.g. 22/03CMP029"
                    autoCapitalize="characters"
                    placeholderTextColor={Colors.grayLight}
                  />
                </View>
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Faculty / Department</Text>
              <View style={styles.inputRow}>
                <Ionicons name="business-outline" size={20} color={Colors.gray} />
                <TextInput
                  style={styles.input}
                  value={faculty}
                  onChangeText={setFaculty}
                  placeholder="e.g. Computing, Engineering & Technology"
                  placeholderTextColor={Colors.grayLight}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[styles.button, loading && { opacity: 0.7 }]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={Colors.white} />
              ) : (
                <Text style={styles.buttonText}>Create Account</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.loginLink}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.loginLinkText}>
                Already have an account?{' '}
                <Text style={{ color: Colors.primary, fontWeight: '700' }}>Sign In</Text>
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.primary },
  scroll: { flexGrow: 1 },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  topTitle: { color: Colors.white, fontSize: FontSizes.lg, fontWeight: '700' },
  card: {
    backgroundColor: Colors.white, borderTopLeftRadius: 28, borderTopRightRadius: 28,
    padding: Spacing.lg, flex: 1, minHeight: 600,
  },
  heading: { fontSize: FontSizes.xl, fontWeight: '800', color: Colors.black, marginBottom: Spacing.md },
  label: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.black, marginBottom: 6 },
  roleRow: { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.md },
  roleBtn: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6,
    borderWidth: 1.5, borderColor: Colors.primary, borderRadius: 10, paddingVertical: 10,
  },
  roleBtnActive: { backgroundColor: Colors.primary },
  roleText: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.primary },
  roleTextActive: { color: Colors.white },
  inputGroup: { marginBottom: Spacing.md },
  inputRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: 12,
    paddingHorizontal: Spacing.md, paddingVertical: 12, backgroundColor: Colors.grayBg,
  },
  input: { flex: 1, fontSize: FontSizes.md, color: Colors.black },
  button: {
    backgroundColor: Colors.primary, borderRadius: 14,
    paddingVertical: 16, alignItems: 'center', marginTop: Spacing.sm,
  },
  buttonText: { color: Colors.white, fontSize: FontSizes.lg, fontWeight: '700' },
  loginLink: { alignItems: 'center', marginTop: Spacing.md, paddingBottom: Spacing.lg },
  loginLinkText: { fontSize: FontSizes.sm, color: Colors.gray },
});
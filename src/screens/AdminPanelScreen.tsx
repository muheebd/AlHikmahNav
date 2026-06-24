import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput,
  TouchableOpacity, Alert, ActivityIndicator, Switch,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { doc, updateDoc, addDoc, collection } from 'firebase/firestore';
import { useNavigation } from '@react-navigation/native';
import { db } from '../firebase/config';
import { seedDatabase } from '../firebase/seed';
import { Colors, FontSizes, Spacing } from '../theme/colors';
import { useBuildings } from '../hooks/useBuildings';

export default function AdminPanelScreen() {
  const navigation = useNavigation();
  const { buildings } = useBuildings();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<'buildings' | 'rooms' | 'seed'>('buildings');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDescription, setEditDescription] = useState('');

  // New room form
  const [newRoom, setNewRoom] = useState({ name: '', buildingId: '', capacity: '', floor: '1' });
  // New schedule form
  const [newSchedule, setNewSchedule] = useState({
    roomId: '', course: '', lecturer: '', day: '1', startHour: '8', endHour: '10',
  });

  const handleUpdateDescription = async (buildingId: string) => {
    if (!editDescription.trim()) return;
    setLoading(true);
    try {
      await updateDoc(doc(db, 'buildings', buildingId), { description: editDescription });
      Alert.alert('Success', 'Building description updated!');
      setEditingId(null);
    } catch (err) {
      Alert.alert('Error', 'Failed to update. Check your permissions.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddRoom = async () => {
    if (!newRoom.name || !newRoom.buildingId) {
      Alert.alert('Error', 'Room name and building are required');
      return;
    }
    setLoading(true);
    try {
      await addDoc(collection(db, 'rooms'), {
        name: newRoom.name,
        buildingId: newRoom.buildingId,
        capacity: parseInt(newRoom.capacity) || 30,
        floor: parseInt(newRoom.floor) || 1,
      });
      Alert.alert('Success', 'Room added!');
      setNewRoom({ name: '', buildingId: '', capacity: '', floor: '1' });
    } catch (err) {
      Alert.alert('Error', 'Failed to add room.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddSchedule = async () => {
    if (!newSchedule.roomId || !newSchedule.course) {
      Alert.alert('Error', 'Room and course name are required');
      return;
    }
    setLoading(true);
    try {
      await addDoc(collection(db, 'schedules'), {
        roomId: newSchedule.roomId,
        course: newSchedule.course,
        lecturer: newSchedule.lecturer,
        day: parseInt(newSchedule.day),
        startHour: parseFloat(newSchedule.startHour),
        endHour: parseFloat(newSchedule.endHour),
      });
      Alert.alert('Success', 'Schedule added!');
      setNewSchedule({ roomId: '', course: '', lecturer: '', day: '1', startHour: '8', endHour: '10' });
    } catch (err) {
      Alert.alert('Error', 'Failed to add schedule.');
    } finally {
      setLoading(false);
    }
  };

  const handleSeedDatabase = async () => {
    Alert.alert(
      'Seed Database',
      'This will add all campus buildings and sample data to Firestore. Proceed?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Seed Now',
          onPress: async () => {
            setLoading(true);
            try {
              await seedDatabase();
              Alert.alert('Success', 'Database seeded successfully!');
            } catch (err: any) {
              Alert.alert('Error', err.message);
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Admin Panel</Text>
        <View style={{ width: 24 }} />
      </View>

      {/* Tabs */}
      <View style={styles.tabs}>
        {(['buildings', 'rooms', 'seed'] as const).map((tab) => (
          <TouchableOpacity
            key={tab}
            style={[styles.tab, activeTab === tab && styles.tabActive]}
            onPress={() => setActiveTab(tab)}
          >
            <Text style={[styles.tabText, activeTab === tab && styles.tabTextActive]}>
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
        {/* BUILDINGS TAB */}
        {activeTab === 'buildings' && (
          <View>
            <Text style={styles.sectionTitle}>Edit Building Info</Text>
            {buildings.map((b) => (
              <View key={b.id} style={styles.card}>
                <Text style={styles.buildingName}>{b.name}</Text>
                <Text style={styles.buildingCategory}>{b.category}</Text>
                {editingId === b.id ? (
                  <>
                    <TextInput
                      style={styles.textArea}
                      value={editDescription}
                      onChangeText={setEditDescription}
                      multiline
                      numberOfLines={4}
                      placeholder="Enter new description..."
                    />
                    <View style={styles.editBtns}>
                      <TouchableOpacity style={styles.cancelBtn} onPress={() => setEditingId(null)}>
                        <Text style={styles.cancelBtnText}>Cancel</Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        style={styles.saveBtn}
                        onPress={() => handleUpdateDescription(b.id)}
                        disabled={loading}
                      >
                        {loading ? <ActivityIndicator color={Colors.white} size="small" /> : <Text style={styles.saveBtnText}>Save</Text>}
                      </TouchableOpacity>
                    </View>
                  </>
                ) : (
                  <TouchableOpacity
                    style={styles.editBtn}
                    onPress={() => { setEditingId(b.id); setEditDescription(b.description); }}
                  >
                    <Ionicons name="pencil-outline" size={14} color={Colors.primary} />
                    <Text style={styles.editBtnText}>Edit Description</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        )}

        {/* ROOMS TAB */}
        {activeTab === 'rooms' && (
          <View>
            <Text style={styles.sectionTitle}>Add New Room</Text>
            <View style={styles.card}>
              {[
                { label: 'Room Name *', key: 'name', placeholder: 'e.g. CS103' },
                { label: 'Building ID *', key: 'buildingId', placeholder: 'e.g. faculty-computing' },
                { label: 'Capacity', key: 'capacity', placeholder: '60' },
                { label: 'Floor', key: 'floor', placeholder: '1' },
              ].map((field) => (
                <View key={field.key} style={styles.formGroup}>
                  <Text style={styles.formLabel}>{field.label}</Text>
                  <TextInput
                    style={styles.formInput}
                    value={(newRoom as any)[field.key]}
                    onChangeText={(v) => setNewRoom((prev) => ({ ...prev, [field.key]: v }))}
                    placeholder={field.placeholder}
                    keyboardType={['capacity', 'floor'].includes(field.key) ? 'numeric' : 'default'}
                  />
                </View>
              ))}
              <TouchableOpacity style={styles.submitBtn} onPress={handleAddRoom} disabled={loading}>
                {loading ? <ActivityIndicator color={Colors.white} size="small" /> : <Text style={styles.submitBtnText}>Add Room</Text>}
              </TouchableOpacity>
            </View>

            <Text style={[styles.sectionTitle, { marginTop: Spacing.md }]}>Add Timetable Entry</Text>
            <View style={styles.card}>
              {[
                { label: 'Room ID *', key: 'roomId', placeholder: 'e.g. room-cs101' },
                { label: 'Course Name *', key: 'course', placeholder: 'e.g. CSC 201 - Data Structures' },
                { label: 'Lecturer', key: 'lecturer', placeholder: 'e.g. Dr. Aliyu' },
                { label: 'Day (0=Sun, 1=Mon...)', key: 'day', placeholder: '1' },
                { label: 'Start Hour (24h)', key: 'startHour', placeholder: '8' },
                { label: 'End Hour (24h)', key: 'endHour', placeholder: '10' },
              ].map((field) => (
                <View key={field.key} style={styles.formGroup}>
                  <Text style={styles.formLabel}>{field.label}</Text>
                  <TextInput
                    style={styles.formInput}
                    value={(newSchedule as any)[field.key]}
                    onChangeText={(v) => setNewSchedule((prev) => ({ ...prev, [field.key]: v }))}
                    placeholder={field.placeholder}
                    keyboardType={['day', 'startHour', 'endHour'].includes(field.key) ? 'numeric' : 'default'}
                  />
                </View>
              ))}
              <TouchableOpacity style={styles.submitBtn} onPress={handleAddSchedule} disabled={loading}>
                {loading ? <ActivityIndicator color={Colors.white} size="small" /> : <Text style={styles.submitBtnText}>Add Schedule</Text>}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* SEED TAB */}
        {activeTab === 'seed' && (
          <View>
            <Text style={styles.sectionTitle}>Database Setup</Text>
            <View style={styles.card}>
              <Text style={styles.seedInfo}>
                Use this to populate Firestore with all Al-Hikmah campus buildings, rooms, and sample timetable data.{'\n\n'}
                ⚠️ Only run this once when setting up the app for the first time.
              </Text>
              <TouchableOpacity
                style={[styles.submitBtn, { backgroundColor: Colors.primaryDark }]}
                onPress={handleSeedDatabase}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator color={Colors.white} size="small" />
                ) : (
                  <>
                    <Ionicons name="cloud-upload-outline" size={18} color={Colors.white} />
                    <Text style={styles.submitBtnText}>Seed Campus Data</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        <View style={{ height: 60 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.grayBg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: Colors.primary, paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
  },
  headerTitle: { color: Colors.white, fontSize: FontSizes.lg, fontWeight: '700' },
  tabs: { flexDirection: 'row', backgroundColor: Colors.white, borderBottomWidth: 1, borderBottomColor: Colors.border },
  tab: { flex: 1, paddingVertical: 14, alignItems: 'center' },
  tabActive: { borderBottomWidth: 2, borderBottomColor: Colors.primary },
  tabText: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.gray },
  tabTextActive: { color: Colors.primary },
  content: { flex: 1, padding: Spacing.md },
  sectionTitle: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.black, marginBottom: Spacing.sm },
  card: {
    backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.md, marginBottom: Spacing.sm,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  buildingName: { fontSize: FontSizes.md, fontWeight: '700', color: Colors.black },
  buildingCategory: { fontSize: FontSizes.xs, color: Colors.primary, marginBottom: 8 },
  textArea: {
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: 10,
    padding: Spacing.sm, fontSize: FontSizes.sm, color: Colors.black, minHeight: 80, marginBottom: 8,
  },
  editBtns: { flexDirection: 'row', gap: 8 },
  cancelBtn: { flex: 1, borderWidth: 1.5, borderColor: Colors.border, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  cancelBtnText: { color: Colors.gray, fontWeight: '600' },
  saveBtn: { flex: 1, backgroundColor: Colors.primary, borderRadius: 10, paddingVertical: 10, alignItems: 'center' },
  saveBtnText: { color: Colors.white, fontWeight: '700' },
  editBtn: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  editBtnText: { fontSize: FontSizes.sm, color: Colors.primary, fontWeight: '600' },
  formGroup: { marginBottom: Spacing.sm },
  formLabel: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.black, marginBottom: 4 },
  formInput: {
    borderWidth: 1.5, borderColor: Colors.border, borderRadius: 10,
    paddingHorizontal: Spacing.md, paddingVertical: 10,
    fontSize: FontSizes.md, color: Colors.black, backgroundColor: Colors.grayBg,
  },
  submitBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    backgroundColor: Colors.primary, borderRadius: 12, paddingVertical: 14, marginTop: 4,
  },
  submitBtnText: { color: Colors.white, fontSize: FontSizes.md, fontWeight: '700' },
  seedInfo: { fontSize: FontSizes.md, color: Colors.gray, lineHeight: 22, marginBottom: Spacing.md },
});

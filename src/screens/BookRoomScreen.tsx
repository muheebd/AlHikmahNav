import React, { useState } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, Alert, ActivityIndicator, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { Colors, FontSizes, Spacing } from '../theme/colors';
import { useAuth } from '../hooks/useAuth';
import { useRooms } from '../hooks/useRooms';
import { useBookings } from '../hooks/useBookings';
import { RootStackParamList } from '../types';

type Route = RouteProp<RootStackParamList, 'BookRoom'>;

export default function BookRoomScreen() {
  const navigation = useNavigation();
  const route = useRoute<Route>();
  const { user } = useAuth();
  const { rooms } = useRooms();
  const { addBooking } = useBookings();

  const [selectedRoomId, setSelectedRoomId] = useState(
    route.params?.room?.id || ''
  );
  const [courseName, setCourseName] = useState('');
  const [lecturerName, setLecturerName] = useState(
    user?.displayName || ''
  );
  const [date, setDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [loading, setLoading] = useState(false);
  const [showRoomPicker, setShowRoomPicker] = useState(false);

  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);

  const validateTime = (time: string) => {
    return /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/.test(time);
  };

  const handleBook = async () => {
    if (!selectedRoomId) {
      Alert.alert('Error', 'Please select a room');
      return;
    }
    if (!courseName.trim()) {
      Alert.alert('Error', 'Please enter the course/class name');
      return;
    }
    if (!lecturerName.trim()) {
      Alert.alert('Error', 'Please enter lecturer name');
      return;
    }
    if (!validateTime(startTime)) {
      Alert.alert('Error', 'Please enter valid start time (HH:MM)');
      return;
    }
    if (!validateTime(endTime)) {
      Alert.alert('Error', 'Please enter valid end time (HH:MM)');
      return;
    }
    if (startTime >= endTime) {
      Alert.alert('Error', 'End time must be after start time');
      return;
    }

    setLoading(true);
    try {
      await addBooking({
        roomId: selectedRoomId,
        roomName: selectedRoom?.name || '',
        buildingName: selectedRoom?.buildingId || '',
        courseName: courseName.trim(),
        lecturerName: lecturerName.trim(),
        date,
        startTime,
        endTime,
        status: 'active',
        createdBy: user?.uid || '',
        createdAt: new Date(),
      });
      Alert.alert(
        'Room Booked! ✅',
        `${selectedRoom?.name} has been booked for ${courseName} from ${startTime} to ${endTime}`,
        [{ text: 'OK', onPress: () => navigation.goBack() }]
      );
    } catch (err) {
      Alert.alert('Error', 'Failed to book room. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.white} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book a Room</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        style={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Info banner */}
        <View style={styles.infoBanner}>
          <Ionicons name="information-circle" size={20} color={Colors.primary} />
          <Text style={styles.infoText}>
            Book a lecture room ahead of time. The room status will update automatically for all users.
          </Text>
        </View>

        {/* Room selector */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Select Room</Text>
          <TouchableOpacity
            style={styles.roomSelector}
            onPress={() => setShowRoomPicker(!showRoomPicker)}
          >
            <Ionicons name="business-outline" size={20} color={Colors.primary} />
            <Text style={[styles.roomSelectorText, !selectedRoom && { color: Colors.gray }]}>
              {selectedRoom ? selectedRoom.name : 'Tap to select a room...'}
            </Text>
            <Ionicons
              name={showRoomPicker ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={Colors.gray}
            />
          </TouchableOpacity>

          {showRoomPicker && (
            <View style={styles.roomList}>
              {rooms.map((room) => (
                <TouchableOpacity
                  key={room.id}
                  style={[
                    styles.roomOption,
                    selectedRoomId === room.id && styles.roomOptionActive,
                  ]}
                  onPress={() => {
                    setSelectedRoomId(room.id);
                    setShowRoomPicker(false);
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={[
                      styles.roomOptionName,
                      selectedRoomId === room.id && { color: Colors.white },
                    ]}>
                      {room.name}
                    </Text>
                    <Text style={[
                      styles.roomOptionCap,
                      selectedRoomId === room.id && { color: 'rgba(255,255,255,0.8)' },
                    ]}>
                      Capacity: {room.capacity}
                    </Text>
                  </View>
                  {selectedRoomId === room.id && (
                    <Ionicons name="checkmark-circle" size={20} color={Colors.white} />
                  )}
                </TouchableOpacity>
              ))}
            </View>
          )}
        </View>

        {/* Booking details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Booking Details</Text>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Course / Class Name *</Text>
            <View style={styles.inputRow}>
              <Ionicons name="book-outline" size={18} color={Colors.gray} />
              <TextInput
                style={styles.input}
                value={courseName}
                onChangeText={setCourseName}
                placeholder="e.g. CSC 201 - Data Structures"
                placeholderTextColor={Colors.gray}
              />
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Lecturer Full Name *</Text>
            <View style={styles.inputRow}>
              <Ionicons name="person-outline" size={18} color={Colors.gray} />
              <TextInput
                style={styles.input}
                value={lecturerName}
                onChangeText={setLecturerName}
                placeholder="e.g. Dr. Aliyu Mohammed"
                placeholderTextColor={Colors.gray}
              />
            </View>
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Date *</Text>
            <View style={styles.inputRow}>
              <Ionicons name="calendar-outline" size={18} color={Colors.gray} />
              <TextInput
                style={styles.input}
                value={date}
                onChangeText={setDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={Colors.gray}
              />
            </View>
          </View>

          <View style={styles.timeRow}>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.label}>Start Time *</Text>
              <View style={styles.inputRow}>
                <Ionicons name="time-outline" size={18} color={Colors.gray} />
                <TextInput
                  style={styles.input}
                  value={startTime}
                  onChangeText={setStartTime}
                  placeholder="08:00"
                  placeholderTextColor={Colors.gray}
                  keyboardType="numbers-and-punctuation"
                />
              </View>
            </View>
            <View style={styles.timeSeparator}>
              <Text style={styles.timeSeparatorText}>to</Text>
            </View>
            <View style={[styles.formGroup, { flex: 1 }]}>
              <Text style={styles.label}>End Time *</Text>
              <View style={styles.inputRow}>
                <Ionicons name="time-outline" size={18} color={Colors.gray} />
                <TextInput
                  style={styles.input}
                  value={endTime}
                  onChangeText={setEndTime}
                  placeholder="10:00"
                  placeholderTextColor={Colors.gray}
                  keyboardType="numbers-and-punctuation"
                />
              </View>
            </View>
          </View>

          {/* Quick time buttons */}
          <Text style={styles.quickLabel}>Quick times:</Text>
          <View style={styles.quickTimes}>
            {[
              { start: '08:00', end: '10:00' },
              { start: '10:00', end: '12:00' },
              { start: '12:00', end: '14:00' },
              { start: '14:00', end: '16:00' },
              { start: '16:00', end: '18:00' },
            ].map((t) => (
              <TouchableOpacity
                key={t.start}
                style={styles.quickTimeBtn}
                onPress={() => { setStartTime(t.start); setEndTime(t.end); }}
              >
                <Text style={styles.quickTimeBtnText}>{t.start}–{t.end}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Summary */}
        {selectedRoom && courseName && startTime && endTime && (
          <View style={styles.summaryCard}>
            <Text style={styles.summaryTitle}>Booking Summary</Text>
            <View style={styles.summaryRow}>
              <Ionicons name="business-outline" size={16} color={Colors.primary} />
              <Text style={styles.summaryText}>{selectedRoom.name}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Ionicons name="book-outline" size={16} color={Colors.primary} />
              <Text style={styles.summaryText}>{courseName}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Ionicons name="person-outline" size={16} color={Colors.primary} />
              <Text style={styles.summaryText}>{lecturerName}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Ionicons name="time-outline" size={16} color={Colors.primary} />
              <Text style={styles.summaryText}>{date} • {startTime} – {endTime}</Text>
            </View>
          </View>
        )}

        <TouchableOpacity
          style={[styles.bookBtn, loading && { opacity: 0.7 }]}
          onPress={handleBook}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color={Colors.white} />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={22} color={Colors.white} />
              <Text style={styles.bookBtnText}>Confirm Booking</Text>
            </>
          )}
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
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
  content: { flex: 1, padding: Spacing.md },
  infoBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 10,
    backgroundColor: Colors.primary + '15', borderRadius: 12,
    padding: Spacing.md, marginBottom: Spacing.md,
    borderLeftWidth: 3, borderLeftColor: Colors.primary,
  },
  infoText: { flex: 1, fontSize: FontSizes.sm, color: Colors.primary, lineHeight: 20 },
  card: {
    backgroundColor: Colors.white, borderRadius: 16,
    padding: Spacing.md, marginBottom: Spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  cardTitle: {
    fontSize: FontSizes.md, fontWeight: '700',
    color: Colors.black, marginBottom: Spacing.md,
  },
  roomSelector: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1.5, borderColor: Colors.border,
    borderRadius: 12, padding: Spacing.md,
    backgroundColor: Colors.grayBg,
  },
  roomSelectorText: { flex: 1, fontSize: FontSizes.md, color: Colors.black },
  roomList: { marginTop: Spacing.sm, gap: 6 },
  roomOption: {
    flexDirection: 'row', alignItems: 'center',
    borderWidth: 1.5, borderColor: Colors.border,
    borderRadius: 10, padding: Spacing.sm,
  },
  roomOptionActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  roomOptionName: { fontSize: FontSizes.md, fontWeight: '600', color: Colors.black },
  roomOptionCap: { fontSize: FontSizes.xs, color: Colors.gray },
  formGroup: { marginBottom: Spacing.md },
  label: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.black, marginBottom: 6 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    borderWidth: 1.5, borderColor: Colors.border,
    borderRadius: 12, paddingHorizontal: Spacing.md,
    paddingVertical: 12, backgroundColor: Colors.grayBg,
  },
  input: { flex: 1, fontSize: FontSizes.md, color: Colors.black },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  timeSeparator: { paddingTop: 24 },
  timeSeparatorText: { color: Colors.gray, fontWeight: '600' },
  quickLabel: {
    fontSize: FontSizes.xs, color: Colors.gray,
    fontWeight: '600', marginBottom: 8,
  },
  quickTimes: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickTimeBtn: {
    borderWidth: 1.5, borderColor: Colors.primary,
    borderRadius: 20, paddingHorizontal: 10, paddingVertical: 5,
  },
  quickTimeBtnText: { fontSize: FontSizes.xs, color: Colors.primary, fontWeight: '600' },
  summaryCard: {
    backgroundColor: Colors.primary + '10',
    borderRadius: 14, padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1.5, borderColor: Colors.primary + '30',
  },
  summaryTitle: {
    fontSize: FontSizes.md, fontWeight: '700',
    color: Colors.primary, marginBottom: Spacing.sm,
  },
  summaryRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 6 },
  summaryText: { fontSize: FontSizes.sm, color: Colors.black },
  bookBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, backgroundColor: Colors.primary, borderRadius: 14,
    paddingVertical: 16, marginBottom: Spacing.md,
  },
  bookBtnText: { color: Colors.white, fontSize: FontSizes.lg, fontWeight: '700' },
});
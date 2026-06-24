import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList,
  TouchableOpacity, ActivityIndicator, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Colors, FontSizes, Spacing } from '../theme/colors';
import { useRooms } from '../hooks/useRooms';
import { useBookings } from '../hooks/useBookings';
import { useAuth } from '../hooks/useAuth';
import { RoomWithStatus, RoomStatus, RootStackParamList } from '../types';

const STATUS_CONFIG: Record<RoomStatus, { color: string; bg: string; icon: any }> = {
  Available: { color: Colors.available, bg: '#10B98115', icon: 'checkmark-circle' },
  'In Use': { color: Colors.inUse, bg: '#EF444415', icon: 'close-circle' },
  Upcoming: { color: Colors.upcoming, bg: '#F59E0B15', icon: 'time' },
};

const FILTERS: (RoomStatus | 'All')[] = ['All', 'Available', 'In Use', 'Upcoming'];

export default function RoomsScreen() {
  const { loading: roomsLoading, getRoomsWithStatus, rooms } = useRooms();
  const { loading: bookingsLoading, getActiveBooking, getUpcomingBooking, markAsCompleted, bookings } = useBookings();
  const { user } = useAuth();
  const [filter, setFilter] = useState<RoomStatus | 'All'>('All');
  const [roomsWithStatus, setRoomsWithStatus] = useState<RoomWithStatus[]>([]);
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const isStaff = user?.role === 'staff' || user?.role === 'admin';

  useEffect(() => {
    const update = () => {
      const baseRooms = getRoomsWithStatus();
      // Override with real bookings
      const updated = baseRooms.map((room) => {
        const activeBooking = getActiveBooking(room.id);
        const upcomingBooking = getUpcomingBooking(room.id);

        if (activeBooking) {
          return {
            ...room,
            status: 'In Use' as RoomStatus,
            currentSchedule: {
              id: activeBooking.id,
              roomId: room.id,
              course: activeBooking.courseName,
              lecturer: activeBooking.lecturerName,
              day: new Date().getDay(),
              startHour: parseInt(activeBooking.startTime.split(':')[0]),
              endHour: parseInt(activeBooking.endTime.split(':')[0]),
            },
          };
        }
        if (upcomingBooking) {
          return {
            ...room,
            status: 'Upcoming' as RoomStatus,
            nextSchedule: {
              id: upcomingBooking.id,
              roomId: room.id,
              course: upcomingBooking.courseName,
              lecturer: upcomingBooking.lecturerName,
              day: new Date().getDay(),
              startHour: parseInt(upcomingBooking.startTime.split(':')[0]),
              endHour: parseInt(upcomingBooking.endTime.split(':')[0]),
            },
          };
        }
        return room;
      });
      setRoomsWithStatus(updated);
    };

    if (!roomsLoading && !bookingsLoading) {
      update();
      const interval = setInterval(update, 30_000);
      return () => clearInterval(interval);
    }
  }, [roomsLoading, bookingsLoading, bookings, rooms]);

  const filtered = filter === 'All'
    ? roomsWithStatus
    : roomsWithStatus.filter((r) => r.status === filter);

  const counts = {
    Available: roomsWithStatus.filter((r) => r.status === 'Available').length,
    'In Use': roomsWithStatus.filter((r) => r.status === 'In Use').length,
    Upcoming: roomsWithStatus.filter((r) => r.status === 'Upcoming').length,
  };

  const handleMarkAvailable = (roomId: string) => {
    const activeBooking = getActiveBooking(roomId);
    if (!activeBooking) return;

    Alert.alert(
      'Mark Room as Available?',
      `This will mark ${activeBooking.roomName} as available for other users.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Mark Available ✅',
          onPress: async () => {
            await markAsCompleted(activeBooking.id);
          },
        },
      ]
    );
  };

  const renderRoom = ({ item }: { item: RoomWithStatus }) => {
    const cfg = STATUS_CONFIG[item.status];
    const activeBooking = getActiveBooking(item.id);
    const isMyBooking = activeBooking?.createdBy === user?.uid;

    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View style={{ flex: 1 }}>
            <Text style={styles.roomName}>{item.name}</Text>
            <Text style={styles.roomCap}>
              <Ionicons name="people-outline" size={13} color={Colors.gray} /> Capacity: {item.capacity}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: cfg.bg }]}>
            <Ionicons name={cfg.icon} size={14} color={cfg.color} />
            <Text style={[styles.statusText, { color: cfg.color }]}>{item.status}</Text>
          </View>
        </View>

        {item.status === 'In Use' && item.currentSchedule && (
          <View style={[styles.scheduleBox, { borderLeftColor: Colors.inUse }]}>
            <Ionicons name="book-outline" size={14} color={Colors.inUse} />
            <View style={{ flex: 1 }}>
              <Text style={styles.scheduleCourse}>{item.currentSchedule.course}</Text>
              <Text style={styles.scheduleDetail}>
                {item.currentSchedule.lecturer} • Ends {item.currentSchedule.endHour}:00
              </Text>
            </View>
          </View>
        )}

        {item.status === 'Upcoming' && item.nextSchedule && (
          <View style={[styles.scheduleBox, { borderLeftColor: Colors.upcoming }]}>
            <Ionicons name="time-outline" size={14} color={Colors.upcoming} />
            <View style={{ flex: 1 }}>
              <Text style={styles.scheduleCourse}>{item.nextSchedule.course}</Text>
              <Text style={styles.scheduleDetail}>
                Starts at {item.nextSchedule.startHour}:00 — {item.nextSchedule.lecturer}
              </Text>
            </View>
          </View>
        )}

        {item.status === 'Available' && (
          <Text style={styles.availableText}>✅ Room is free — no bookings right now</Text>
        )}

        {/* Action buttons */}
        <View style={styles.cardActions}>
          {/* Mark Available button — shown to the lecturer who booked */}
          {item.status === 'In Use' && (isMyBooking || isStaff) && (
            <TouchableOpacity
              style={styles.markAvailableBtn}
              onPress={() => handleMarkAvailable(item.id)}
            >
              <Ionicons name="checkmark-circle-outline" size={16} color={Colors.success} />
              <Text style={styles.markAvailableBtnText}>I've Left — Mark Available</Text>
            </TouchableOpacity>
          )}

          {/* Book button — shown to staff/admin only */}
          {isStaff && item.status !== 'In Use' && (
            <TouchableOpacity
              style={styles.bookBtn}
              onPress={() => navigation.navigate('BookRoom', { room: item })}
            >
              <Ionicons name="calendar-outline" size={16} color={Colors.white} />
              <Text style={styles.bookBtnText}>Book This Room</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    );
  };

  const loading = roomsLoading || bookingsLoading;

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Lecture Room Status</Text>
          <Text style={styles.subtitle}>Real-time availability</Text>
        </View>
        <View style={styles.headerRight}>
          <View style={styles.liveIndicator}>
            <View style={styles.liveDot} />
            <Text style={styles.liveText}>LIVE</Text>
          </View>
          {isStaff && (
            <TouchableOpacity
              style={styles.addBookingBtn}
              onPress={() => navigation.navigate('BookRoom', {})}
            >
              <Ionicons name="add" size={20} color={Colors.white} />
              <Text style={styles.addBookingBtnText}>Book</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Summary cards */}
      <View style={styles.summaryRow}>
        {(['Available', 'In Use', 'Upcoming'] as RoomStatus[]).map((s) => (
          <View key={s} style={[styles.summaryCard, { borderTopColor: STATUS_CONFIG[s].color }]}>
            <Text style={[styles.summaryCount, { color: STATUS_CONFIG[s].color }]}>
              {counts[s]}
            </Text>
            <Text style={styles.summaryLabel}>{s}</Text>
          </View>
        ))}
      </View>

      {/* Filter tabs */}
      <View style={styles.filterRow}>
        {FILTERS.map((f) => (
          <TouchableOpacity
            key={f}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}
            onPress={() => setFilter(f)}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f} ({f === 'All' ? roomsWithStatus.length : counts[f as RoomStatus]})
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 60 }} />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          renderItem={renderRoom}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="checkmark-circle-outline" size={60} color={Colors.grayLight} />
              <Text style={styles.emptyText}>No rooms with this status</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.grayBg },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: Spacing.lg, paddingVertical: Spacing.md,
    backgroundColor: Colors.white,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  title: { fontSize: FontSizes.xl, fontWeight: '800', color: Colors.black },
  subtitle: { fontSize: FontSizes.xs, color: Colors.gray, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  liveIndicator: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.available },
  liveText: { fontSize: FontSizes.xs, fontWeight: '700', color: Colors.available },
  addBookingBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    backgroundColor: Colors.primary, borderRadius: 20,
    paddingHorizontal: 12, paddingVertical: 6,
  },
  addBookingBtnText: { color: Colors.white, fontSize: FontSizes.sm, fontWeight: '700' },
  summaryRow: {
    flexDirection: 'row', gap: Spacing.sm,
    padding: Spacing.md, backgroundColor: Colors.white,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  summaryCard: {
    flex: 1, alignItems: 'center', backgroundColor: Colors.grayBg,
    borderRadius: 12, padding: Spacing.sm, borderTopWidth: 3,
  },
  summaryCount: { fontSize: FontSizes.xxl, fontWeight: '800' },
  summaryLabel: { fontSize: FontSizes.xs, color: Colors.gray, fontWeight: '500' },
  filterRow: {
    flexDirection: 'row', paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm, gap: 6, backgroundColor: Colors.white,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  filterBtn: {
    paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20,
    borderWidth: 1.5, borderColor: Colors.border,
  },
  filterBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  filterText: { fontSize: FontSizes.xs, fontWeight: '600', color: Colors.gray },
  filterTextActive: { color: Colors.white },
  list: { padding: Spacing.md, gap: Spacing.sm },
  card: {
    backgroundColor: Colors.white, borderRadius: 16, padding: Spacing.md,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06, shadowRadius: 4, elevation: 2,
  },
  cardTop: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'flex-start', marginBottom: 8,
  },
  roomName: { fontSize: FontSizes.lg, fontWeight: '700', color: Colors.black },
  roomCap: { fontSize: FontSizes.sm, color: Colors.gray, marginTop: 2 },
  statusBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4,
    borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4,
  },
  statusText: { fontSize: FontSizes.xs, fontWeight: '700' },
  scheduleBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: Colors.grayBg, borderRadius: 10,
    padding: Spacing.sm, marginBottom: 8,
    borderLeftWidth: 3,
  },
  scheduleCourse: { fontSize: FontSizes.sm, fontWeight: '600', color: Colors.black },
  scheduleDetail: { fontSize: FontSizes.xs, color: Colors.gray, marginTop: 1 },
  availableText: { fontSize: FontSizes.sm, color: Colors.success, marginBottom: 8 },
  cardActions: { gap: 8 },
  markAvailableBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, borderWidth: 1.5, borderColor: Colors.success,
    borderRadius: 10, paddingVertical: 10,
    backgroundColor: Colors.success + '10',
  },
  markAvailableBtnText: {
    color: Colors.success, fontSize: FontSizes.sm, fontWeight: '700',
  },
  bookBtn: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 6, backgroundColor: Colors.primary,
    borderRadius: 10, paddingVertical: 10,
  },
  bookBtnText: { color: Colors.white, fontSize: FontSizes.sm, fontWeight: '700' },
  empty: { alignItems: 'center', paddingTop: 60, gap: Spacing.sm },
  emptyText: { fontSize: FontSizes.lg, fontWeight: '600', color: Colors.gray },
});
import { useState, useEffect } from 'react';
import { collection, onSnapshot, query } from 'firebase/firestore';
import { db } from '../firebase/config';
import { Room, Schedule, RoomWithStatus, RoomStatus } from '../types';

const getRoomStatus = (
  roomId: string,
  schedules: Schedule[]
): { status: RoomStatus; current?: Schedule; next?: Schedule } => {
  const now = new Date();
  const currentDay = now.getDay();
  const currentHour = now.getHours() + now.getMinutes() / 60;

  const roomSchedules = schedules.filter((s) => s.roomId === roomId && s.day === currentDay);

  const current = roomSchedules.find(
    (s) => s.startHour <= currentHour && currentHour < s.endHour
  );

  if (current) return { status: 'In Use', current };

  const next = roomSchedules
    .filter((s) => s.startHour > currentHour)
    .sort((a, b) => a.startHour - b.startHour)[0];

  if (next && next.startHour - currentHour <= 1) {
    return { status: 'Upcoming', next };
  }

  return { status: 'Available', next };
};

export const useRooms = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubRooms = onSnapshot(collection(db, 'rooms'), (snap) => {
      setRooms(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Room)));
    });
    const unsubSchedules = onSnapshot(collection(db, 'schedules'), (snap) => {
      setSchedules(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Schedule)));
      setLoading(false);
    });
    return () => {
      unsubRooms();
      unsubSchedules();
    };
  }, []);

  const getRoomsWithStatus = (): RoomWithStatus[] => {
    return rooms.map((room) => {
      const { status, current, next } = getRoomStatus(room.id, schedules);
      return {
        ...room,
        status,
        currentSchedule: current,
        nextSchedule: next,
      };
    });
  };

  return { rooms, schedules, loading, getRoomsWithStatus };
};

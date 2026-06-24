import { useState, useEffect } from 'react';
import {
  collection, onSnapshot, addDoc,
  updateDoc, doc, query, orderBy
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { Booking } from '../types';

export const useBookings = () => {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
    const unsub = onSnapshot(q, (snap) => {
      const data = snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      })) as Booking[];
      setBookings(data);
      setLoading(false);
    });
    return unsub;
  }, []);

  const addBooking = async (booking: Omit<Booking, 'id'>) => {
    await addDoc(collection(db, 'bookings'), booking);
  };

  const markAsCompleted = async (bookingId: string) => {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status: 'completed',
    });
  };

  const getBookingsForRoom = (roomId: string): Booking[] => {
    const today = new Date().toISOString().split('T')[0];
    return bookings.filter(
      (b) => b.roomId === roomId && b.date === today && b.status !== 'completed'
    );
  };

  const getActiveBooking = (roomId: string): Booking | undefined => {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const today = now.toISOString().split('T')[0];

    return bookings.find(
      (b) =>
        b.roomId === roomId &&
        b.date === today &&
        b.startTime <= currentTime &&
        b.endTime > currentTime &&
        b.status === 'active'
    );
  };

  const getUpcomingBooking = (roomId: string): Booking | undefined => {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const today = now.toISOString().split('T')[0];

    return bookings
      .filter(
        (b) =>
          b.roomId === roomId &&
          b.date === today &&
          b.startTime > currentTime &&
          b.status !== 'completed'
      )
      .sort((a, b) => a.startTime.localeCompare(b.startTime))[0];
  };

  return {
    bookings,
    loading,
    addBooking,
    markAsCompleted,
    getBookingsForRoom,
    getActiveBooking,
    getUpcomingBooking,
  };
};
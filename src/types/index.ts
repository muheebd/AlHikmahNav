export type UserRole = 'student' | 'staff' | 'visitor' | 'admin';

export interface User {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  matricNumber?: string;
  staffId?: string;
  faculty?: string;
  photoURL?: string;
  createdAt: Date;
}

export interface Building {
  id: string;
  name: string;
  nicknames: string[];
  category: BuildingCategory;
  description: string;
  services: string[];
  latitude: number;
  longitude: number;
  imageUrl: string;
  floor: number;
  isLandmark: boolean;
}

export type BuildingCategory =
  | 'Academic'
  | 'Administrative'
  | 'Lecture Theatre'
  | 'Library'
  | 'Mosque'
  | 'Hostel'
  | 'Cafeteria'
  | 'Clinic'
  | 'Sports'
  | 'Security'
  | 'Shop';

export interface Room {
  id: string;
  name: string;
  buildingId: string;
  capacity: number;
  floor: number;
}

export interface Schedule {
  id: string;
  roomId: string;
  course: string;
  lecturer: string;
  day: number;
  startHour: number;
  endHour: number;
}

export type RoomStatus = 'Available' | 'In Use' | 'Upcoming';

export interface RoomWithStatus extends Room {
  status: RoomStatus;
  currentSchedule?: Schedule;
  nextSchedule?: Schedule;
  buildingName?: string;
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
  buildingRef?: Building;
}

export interface Booking {
  id: string;
  roomId: string;
  roomName: string;
  buildingName: string;
  courseName: string;
  lecturerName: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'active' | 'completed' | 'upcoming';
  createdBy: string;
  createdAt: Date;
}

export type RootStackParamList = {
  Onboarding: undefined;
  Login: undefined;
  Register: undefined;
  Main: { screen?: string; params?: { building?: Building } } | undefined;
  Profile: undefined;
  BuildingDetail: { building: Building };
  RoomDetail: { room: RoomWithStatus };
  AdminPanel: undefined;
  BookRoom: { room?: RoomWithStatus };
};

export type TabParamList = {
  Home: undefined;
  Map: { building?: Building } | undefined;
  Search: undefined;
  Rooms: undefined;
  Chat: undefined;
};

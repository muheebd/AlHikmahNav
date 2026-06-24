import { db } from './config';
import { collection, doc, setDoc, addDoc } from 'firebase/firestore';

// Run this ONCE to seed your Firestore with campus data
// Usage: import and call seedDatabase() from a dev screen

export const seedDatabase = async () => {
  console.log('Seeding database...');

  // ── BUILDINGS ──────────────────────────────────────────────
  const buildings = [
    {
      id: 'senate-building',
      name: 'Senate Building',
      nicknames: ['senate', 'admin', 'main building'],
      category: 'Administrative',
      description: 'The main administrative hub of Al-Hikmah University, housing the Vice-Chancellor\'s office, Senate Chamber, and key administrative units.',
      services: ['Vice-Chancellor Office', 'Senate Chamber', 'Bursary', 'Registry', 'Student Affairs'],
      latitude: 8.4966,
      longitude: 4.5426,
      imageUrl: '',
      floor: 2,
      isLandmark: true,
    },
    {
      id: 'faculty-computing',
      name: 'Faculty of Computing, Engineering & Technology',
      nicknames: ['FACET', 'computing faculty', 'engineering block', 'CMP building'],
      category: 'Academic',
      description: 'Home to the Departments of Computer Science, Electrical Engineering, and related programs.',
      services: ['Computer Science Dept', 'Electrical Engineering Dept', 'Computer Labs', 'Staff Offices'],
      latitude: 8.4972,
      longitude: 4.5431,
      imageUrl: '',
      floor: 3,
      isLandmark: true,
    },
    {
      id: 'central-library',
      name: 'Central Library',
      nicknames: ['library', 'lib', 'reading room', 'LIB'],
      category: 'Library',
      description: 'The university\'s main library with extensive academic resources, reading rooms, and digital access.',
      services: ['Physical Books', 'Digital Library', 'Reading Rooms', 'Printing', 'Research Assistance'],
      latitude: 8.4969,
      longitude: 4.5420,
      imageUrl: '',
      floor: 2,
      isLandmark: true,
    },
    {
      id: 'lt1',
      name: 'Lecture Theatre 1',
      nicknames: ['LT1', 'lecture theatre 1', 'main theatre', 'big hall'],
      category: 'Lecture Theatre',
      description: 'The largest lecture theatre on campus, seating up to 500 students.',
      services: ['Lectures', 'Seminars', 'Events'],
      latitude: 8.4963,
      longitude: 4.5428,
      imageUrl: '',
      floor: 1,
      isLandmark: true,
    },
    {
      id: 'lt2',
      name: 'Lecture Theatre 2',
      nicknames: ['LT2', 'lecture theatre 2'],
      category: 'Lecture Theatre',
      description: 'A medium-sized lecture theatre seating up to 300 students.',
      services: ['Lectures', 'Seminars'],
      latitude: 8.4961,
      longitude: 4.5430,
      imageUrl: '',
      floor: 1,
      isLandmark: false,
    },
    {
      id: 'cafeteria-main',
      name: 'Main Cafeteria',
      nicknames: ['cafeteria', 'canteen', 'food', 'restaurant', 'caf', 'eat'],
      category: 'Cafeteria',
      description: 'The main student cafeteria serving breakfast, lunch, and dinner daily.',
      services: ['Breakfast', 'Lunch', 'Dinner', 'Snacks', 'Drinks'],
      latitude: 8.4958,
      longitude: 4.5422,
      imageUrl: '',
      floor: 1,
      isLandmark: false,
    },
    {
      id: 'mosque-main',
      name: 'Central Mosque',
      nicknames: ['mosque', 'masjid', 'jumat mosque', 'prayer ground'],
      category: 'Mosque',
      description: 'The main mosque for daily prayers, Jumat, and Islamic programs on campus.',
      services: ['Daily Prayers', 'Jumat Prayer', 'Islamic Programs'],
      latitude: 8.4975,
      longitude: 4.5425,
      imageUrl: '',
      floor: 1,
      isLandmark: true,
    },
    {
      id: 'hostel-male',
      name: 'Male Hostel (Block A & B)',
      nicknames: ['male hostel', 'boys hostel', 'block A', 'block B', 'hostel'],
      category: 'Hostel',
      description: 'Male student accommodation blocks A and B with rooms and common facilities.',
      services: ['Student Rooms', 'Bathrooms', 'Common Room', 'Security'],
      latitude: 8.4955,
      longitude: 4.5415,
      imageUrl: '',
      floor: 3,
      isLandmark: false,
    },
    {
      id: 'hostel-female',
      name: 'Female Hostel (Block C & D)',
      nicknames: ['female hostel', 'girls hostel', 'block C', 'block D', "ladies' hostel"],
      category: 'Hostel',
      description: 'Female student accommodation blocks C and D.',
      services: ['Student Rooms', 'Bathrooms', 'Common Room', 'Security'],
      latitude: 8.4953,
      longitude: 4.5418,
      imageUrl: '',
      floor: 3,
      isLandmark: false,
    },
    {
      id: 'health-center',
      name: 'University Health Centre',
      nicknames: ['clinic', 'hospital', 'health center', 'sick bay', 'medical'],
      category: 'Clinic',
      description: 'Provides basic health care services to students and staff.',
      services: ['Consultations', 'First Aid', 'Pharmacy', 'Emergency Care'],
      latitude: 8.4967,
      longitude: 4.5410,
      imageUrl: '',
      floor: 1,
      isLandmark: false,
    },
    {
      id: 'sports-complex',
      name: 'Sports Complex',
      nicknames: ['sports', 'field', 'pitch', 'stadium', 'gym'],
      category: 'Sports',
      description: 'Multi-purpose sports complex with football pitch, basketball court, and gymnasium.',
      services: ['Football Pitch', 'Basketball Court', 'Gymnasium', 'Athletics Track'],
      latitude: 8.4948,
      longitude: 4.5435,
      imageUrl: '',
      floor: 1,
      isLandmark: false,
    },
    {
      id: 'student-affairs',
      name: 'Student Affairs Office',
      nicknames: ['student affairs', 'SA', 'student services', 'SUG'],
      category: 'Administrative',
      description: 'Handles student welfare, clubs, societies, and general student services.',
      services: ['Student Welfare', 'Clubs & Societies', 'ID Cards', 'Complaints'],
      latitude: 8.4970,
      longitude: 4.5422,
      imageUrl: '',
      floor: 1,
      isLandmark: false,
    },
    {
      id: 'security-post',
      name: 'Security Post (Main Gate)',
      nicknames: ['gate', 'main gate', 'security', 'entrance'],
      category: 'Security',
      description: 'Main entrance gate and security control post.',
      services: ['Campus Entry/Exit', '24hr Security', 'Visitor Registration'],
      latitude: 8.4945,
      longitude: 4.5420,
      imageUrl: '',
      floor: 1,
      isLandmark: true,
    },
  ];

  for (const building of buildings) {
    await setDoc(doc(db, 'buildings', building.id), building);
  }
  console.log('Buildings seeded ✓');

  // ── LECTURE ROOMS ─────────────────────────────────────────
  const rooms = [
    { id: 'room-cs101', name: 'CS101', buildingId: 'faculty-computing', capacity: 60, floor: 1 },
    { id: 'room-cs102', name: 'CS102', buildingId: 'faculty-computing', capacity: 60, floor: 1 },
    { id: 'room-cs201', name: 'CS201', buildingId: 'faculty-computing', capacity: 80, floor: 2 },
    { id: 'room-cs202', name: 'CS202', buildingId: 'faculty-computing', capacity: 80, floor: 2 },
    { id: 'room-lt1-main', name: 'LT1 Main Hall', buildingId: 'lt1', capacity: 500, floor: 1 },
    { id: 'room-lt2-main', name: 'LT2 Main Hall', buildingId: 'lt2', capacity: 300, floor: 1 },
    { id: 'room-senate-hall', name: 'Senate Hall', buildingId: 'senate-building', capacity: 100, floor: 2 },
  ];

  // Sample timetable - days 0=Sun, 1=Mon...6=Sat
  const schedules = [
    { roomId: 'room-cs101', course: 'CSC 201 - Data Structures', lecturer: 'Dr. Aliyu', day: 1, startHour: 8, endHour: 10 },
    { roomId: 'room-cs101', course: 'CSC 301 - Algorithm', lecturer: 'Dr. Musa', day: 1, startHour: 10, endHour: 12 },
    { roomId: 'room-cs101', course: 'CSC 401 - AI', lecturer: 'Dr. Gbolagade', day: 2, startHour: 9, endHour: 11 },
    { roomId: 'room-cs102', course: 'CSC 211 - Programming', lecturer: 'Mr. Ibrahim', day: 1, startHour: 8, endHour: 10 },
    { roomId: 'room-cs201', course: 'CSC 301 - Database', lecturer: 'Dr. Adeyemi', day: 3, startHour: 10, endHour: 12 },
    { roomId: 'room-lt1-main', course: 'General Studies - Philosophy', lecturer: 'Prof. Hassan', day: 2, startHour: 8, endHour: 10 },
    { roomId: 'room-lt1-main', course: 'University Seminar', lecturer: 'Various', day: 4, startHour: 14, endHour: 16 },
  ];

  for (const room of rooms) {
    await setDoc(doc(db, 'rooms', room.id), { ...room, schedules: [] });
  }

  for (const schedule of schedules) {
    await addDoc(collection(db, 'schedules'), schedule);
  }

  console.log('Rooms & schedules seeded ✓');
  console.log('Database seeding complete! ✅');
};

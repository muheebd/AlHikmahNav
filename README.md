# Al-Hikmah University Navigator 🎓🗺️

A mobile navigation app for Al-Hikmah University, Ilorin, Nigeria.
Built with React Native + Expo + TypeScript + Firebase.

---

## 📱 Features

- **Campus Map** — Interactive map with pinned buildings and directions
- **Smart Search** — Fuzzy search with nickname/alias support (e.g. "LT1", "caf", "I want to eat")
- **Building Profiles** — Detailed info on every campus facility
- **Live Room Availability** — Real-time lecture room status (Available / In Use / Upcoming)
- **AI Campus Chatbot** — Powered by Claude AI for natural language queries
- **Admin Panel** — Update buildings, rooms, and timetables in real time
- **Al-Hikmah Green & White** theme throughout

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native + Expo |
| Language | TypeScript |
| Navigation | React Navigation v6 |
| Backend | Firebase (Auth + Firestore + Storage) |
| Maps | React Native Maps (Google Maps) |
| Search | Fuse.js (fuzzy matching) |
| AI | Anthropic Claude API |
| Deployment | EAS Build (Expo Application Services) |

---

## 🚀 Setup Instructions

### 1. Prerequisites

```bash
node --version   # Needs Node 18+
npm install -g expo-cli eas-cli
```

### 2. Clone & Install

```bash
git clone https://github.com/YOUR_USERNAME/al-hikmah-nav.git
cd al-hikmah-nav
npm install
```

### 3. Firebase Setup

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Create project: **al-hikmah-nav**
3. Add a **Web App** → copy the config
4. Paste config in `src/firebase/config.ts`
5. Enable **Authentication** → Email/Password
6. Create **Firestore Database** (start in test mode)
7. Enable **Storage**

### 4. Google Maps Setup

**Android:**
1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Enable "Maps SDK for Android"
3. Create API Key
4. Add to `app.json` under `android.config.googleMaps.apiKey`

**iOS:**
1. Enable "Maps SDK for iOS"
2. Add API key to `app.json` under `ios.config.googleMapsApiKey`

### 5. AI Chatbot Setup

1. Get API key from [https://console.anthropic.com](https://console.anthropic.com)
2. Add to `src/screens/ChatScreen.tsx` as `ANTHROPIC_API_KEY`
3. **For production**: Move this to a Firebase Cloud Function for security

### 6. Run Locally

```bash
npx expo start
```

Scan the QR code with **Expo Go** app on your phone.

---

## 📦 Building for Android (APK)

### Setup EAS

```bash
eas login         # Login with your Expo account
eas build:configure
```

### Build Preview APK (shareable link, no Play Store)

```bash
eas build --platform android --profile preview
```

This generates a downloadable `.apk` link you can share with anyone.

### Build Production APK

```bash
eas build --platform android --profile production
```

---

## 🍎 Building for iOS

```bash
eas build --platform ios --profile production
```

> Requires an Apple Developer account ($99/year).

---

## 🗄️ Seeding the Database

After Firebase is set up:

1. Log in to the app as an **admin** user
2. Go to **Admin Panel** → **Seed** tab
3. Tap **"Seed Campus Data"**

This populates Firestore with all campus buildings, rooms, and sample timetable data.

**To make a user an admin:**
Go to Firestore → `users` → find the user's document → change `role` to `"admin"`

---

## 📁 Project Structure

```
al-hikmah-nav/
├── App.tsx                    # Entry point
├── app.json                   # Expo config
├── eas.json                   # EAS Build config
├── src/
│   ├── firebase/
│   │   ├── config.ts          # Firebase init
│   │   └── seed.ts            # Campus data seeder
│   ├── hooks/
│   │   ├── useAuth.tsx        # Auth context
│   │   ├── useBuildings.ts    # Buildings + fuzzy search
│   │   └── useRooms.ts        # Room availability
│   ├── navigation/
│   │   └── AppNavigator.tsx   # Stack + Tab navigation
│   ├── screens/
│   │   ├── OnboardingScreen.tsx
│   │   ├── LoginScreen.tsx
│   │   ├── RegisterScreen.tsx
│   │   ├── HomeScreen.tsx
│   │   ├── MapScreen.tsx
│   │   ├── SearchScreen.tsx
│   │   ├── RoomsScreen.tsx
│   │   ├── ChatScreen.tsx
│   │   ├── BuildingDetailScreen.tsx
│   │   └── AdminPanelScreen.tsx
│   ├── theme/
│   │   └── colors.ts          # Al-Hikmah green theme
│   └── types/
│       └── index.ts           # TypeScript types
└── assets/                    # App icons and splash
```

---

## 🔧 Customization

### Adding a New Building

Option 1: Via Admin Panel → Buildings
Option 2: Directly in `src/firebase/seed.ts`

### Updating Campus Coordinates

All building coordinates are in `src/firebase/seed.ts`. Update the `latitude` and `longitude` fields with accurate GPS coordinates from Google Maps.

### Changing Theme Colors

Edit `src/theme/colors.ts` — the primary green is `#1B6B3A`.

---

## 👥 Team

- Haliru Attaullah Mahe — 22/03SEN028
- Ibrahim Abubakar Tukura — 22/03SEN029
- Akande Abdulmalik Adeyemi — 23/03CMP029
- Bello Abdulmutalib Ayokunle — 23/03CMP030
- Muhammad Ibrahim Adamu — 22/03SEN030

**Supervisor:** Dr. Gbolagade
**Institution:** Al-Hikmah University, Ilorin-Nigeria
**Department:** Computer Science, Faculty of Computing, Engineering & Technology

---

## 📄 License

This project is submitted in partial fulfilment of the requirements for the Degree of Bachelor of Science in Computer Science at Al-Hikmah University, January 2026.

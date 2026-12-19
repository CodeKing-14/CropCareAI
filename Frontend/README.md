# CropCare AI Mobile (React Native + Expo)

React Native (TypeScript `.tsx`) mobile application for **CropCare AI** — providing crop disease detection, voice transcription, offline prediction queuing, nearby expert GPS matching, emergency crop alerts, and farmer–expert chat.

## Folder Structure

```text
Frontend/
├── App.tsx                     # Root application entry with SafeAreaProvider & AppStateProvider
├── index.tsx                   # Expo root component registration
├── app.json                    # Expo native config, icons, splash & mobile permissions
├── tsconfig.json               # Strict TypeScript config extending expo/tsconfig.base
├── expo-env.d.ts               # Expo TypeScript declarations
├── .env.example                # Optional backend URL override template
├── assets/                     # App icon, adaptive icons & splash screen assets
└── src/
    ├── components/             # Reusable React Native UI components
    ├── constants/              # App constants (storage keys, timeouts, crop specialties)
    ├── context/                # React Context provider for persisted auth/role/language
    ├── hooks/                  # Custom hooks (GPS assignment, offline sync, emergency, voice)
    ├── navigation/             # Native Stack + Bottom Tab navigators (FarmerTabs & ExpertTabs)
    ├── screens/                # Mobile screens (Splash, Language, Role, Login, Chat, ExpertChat, Report)
    ├── services/               # Axios API clients with automatic LAN IP detection
    ├── theme/                  # Design tokens (colors, gradients, shadows, radii)
    ├── types/                  # Shared TypeScript interfaces & navigation param lists
    └── utils/                  # AsyncStorage persistence, i18n translations & image picker
```

## Running the App on Your Phone

1. Start the FastAPI backend in `Backend/` bound to `0.0.0.0`:
   ```powershell
   uvicorn main:app --host 0.0.0.0 --port 8000 --reload
   ```
2. Install dependencies & start Expo in `Frontend/`:
   ```powershell
   npm install
   npm run typecheck
   npx expo start
   ```
3. Scan the QR code using **Expo Go** (Android) or **Camera** (iOS) on the same Wi-Fi network.
   - If your device cannot reach your PC over LAN, run `npx expo start --tunnel` or tap **API: ... (Tap to change)** on the Login screen to enter your backend URL.

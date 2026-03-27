# TP Comments AI

A cross-platform mobile app for adding AI-generated coaching comments to TrainingPeaks workouts using voice input.

**Project Date:** May - November 2025

## How It Works

1. **Record**: Tap to record your voice notes about a workout
2. **Transcribe**: Voice is converted to text via speech-to-text API
3. **Generate**: AI processes your notes into structured coaching comments
4. **Copy**: Formatted comments ready to paste into TrainingPeaks

Perfect for athletes who want to quickly capture workout thoughts and convert them into well-formatted training notes.

## Installation

### Prerequisites
- Node.js (v18+)
- npm or yarn
- Expo CLI
- iOS Simulator or Android Emulator (or physical device with Expo Go)

### Setup

```bash
# Clone the repository
git clone https://github.com/JaydenSchofield/TP_CommentsAI.git
cd TP_CommentsAI/TP_CommentsAI

# Install dependencies
npm install

# Start the development server
npx expo start
```

Then:
- Press `i` for iOS Simulator
- Press `a` for Android Emulator
- Scan QR code with Expo Go app on your device

### Backend Setup

```bash
cd voice-backend

# Install backend dependencies
npm install

# Start the backend server
npm start
```

## Tech Stack

### Frontend
- React Native with Expo (v53)
- TypeScript
- Expo Router (file-based navigation)
- Expo AV (audio recording)
- React Navigation

### Backend
- Node.js
- Speech-to-text API integration
- AI text processing

## Project Structure

```
TP_CommentsAI/
├── TP_CommentsAI/
│   ├── app/
│   │   ├── index.tsx           # Main entry screen
│   │   └── components/
│   │       └── VoiceRecorder.tsx  # Voice recording component
│   ├── package.json
│   └── ...
└── voice-backend/
    └── ...                     # Node.js backend
```

## Features

- One-tap voice recording
- Real-time transcription
- AI-powered comment generation
- Clean, intuitive mobile UI
- Cross-platform (iOS, Android, Web)

## License

MIT

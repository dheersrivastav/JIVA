# 💕 ZIVA - Modern Dating & Social App

A beautiful, feature-rich dating app built with React Native, Expo, and Supabase.

**Status:** 🚧 In Development - Ready for Production Polish  
**Version:** 1.0.0-beta  
**Last Updated:** August 9, 2026

---

## 📋 Quick Links

- 📖 **[Full Documentation](./docs/)** - Complete guides and plans
- 🎨 **[UI/UX Audit](./docs/UI_UX_AUDIT.md)** - Current state analysis
- 🚀 **[Implementation Plan](./docs/IMPLEMENTATION_PLAN.md)** - Detailed roadmap
- 🗄️ **[Database Setup](./docs/DATABASE_SETUP_GUIDE.md)** - Supabase configuration
- 💻 **[Development Guide](./docs/DEVELOPMENT_GUIDE.md)** - Integration steps

---

## ✨ Current Features

### ✅ Authentication
- Email/password signup and login
- Google OAuth integration
- Session management with auto-refresh
- Age verification (18+)

### ✅ 7-Step Onboarding
1. Basic info (name, date of birth)
2. Gender & pronouns
3. Photos (2-6 photos with picker)
4. Bio (optional, skip available)
5. Interests (optional, 70+ options, skip available)
6. Dating preferences
7. Profile completion

### ✅ Main Screens
- 🔥 **Discover** - Card-based profile browsing with like/pass/super like
- 💬 **Matches** - Match list and conversations
- 👥 **Community** - Social feed with posts and groups
- 👤 **Profile** - User profile with settings

### ✅ Chat System
- Real-time messaging interface
- Typing indicators (UI ready)
- Message timestamps
- Read receipts (UI ready)

### ✅ Modern UI/UX
- Pink (#E94B98) and coral (#FF6B6B) color scheme
- Clean, professional design
- Smooth navigation
- Responsive layouts

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| **Frontend** | React Native, Expo Router, TypeScript |
| **State** | Zustand |
| **Backend** | Supabase (PostgreSQL + Realtime + Storage) |
| **Auth** | Supabase Auth |
| **Forms** | React Hook Form + Zod |
| **Gestures** | react-native-gesture-handler |
| **Animations** | react-native-reanimated |
| **Location** | expo-location |
| **Images** | expo-image-picker, expo-image-manipulator |

---

## 📦 Installation

### Prerequisites
- Node.js 18+
- npm or yarn
- Expo CLI
- Supabase account

### Setup

1. **Clone repository:**
   ```bash
   git clone <your-repo>
   cd social-dating-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment:**
   ```bash
   cp .env.example .env
   ```
   
   Update `.env` with your Supabase credentials:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=your-project-url
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

4. **Set up database:**
   - Follow [Database Setup Guide](./docs/DATABASE_SETUP_GUIDE.md)
   - Run `supabase-schema.sql` in Supabase SQL Editor
   - Create storage buckets

5. **Run app:**
   ```bash
   npm start
   ```

---

## 🗂️ Project Structure

```
social-dating-app/
├── app/                      # Expo Router screens
│   ├── (auth)/               # Authentication screens
│   ├── (onboarding)/         # 7-step onboarding flow
│   ├── (tabs)/               # Main app screens
│   ├── chat/[id].tsx         # Chat screen
│   └── index.tsx             # Entry point
├── src/
│   ├── components/           # Reusable components
│   │   └── ui/               # UI components (Button, Input)
│   ├── services/             # Business logic & API calls
│   │   ├── auth.service.ts
│   │   ├── discovery.service.ts
│   │   ├── match.service.ts
│   │   ├── chat.service.ts
│   │   ├── storage.service.ts
│   │   └── profile.service.ts
│   ├── store/                # Zustand state management
│   │   ├── auth.store.ts
│   │   └── onboarding.store.ts
│   ├── lib/                  # Configuration
│   │   ├── supabase.ts
│   │   └── validation.ts
│   ├── constants/            # Theme and constants
│   │   ├── colors.ts
│   │   ├── theme.ts
│   │   └── config.ts
│   └── types/                # TypeScript types
├── docs/                     # Documentation
│   ├── UI_UX_AUDIT.md
│   ├── IMPLEMENTATION_PLAN.md
│   ├── DATABASE_SETUP_GUIDE.md
│   └── DEVELOPMENT_GUIDE.md
├── supabase-schema.sql       # Database schema
└── package.json
```

---

## 🎨 Design System

### Colors
```typescript
Primary:   #E94B98  // Warm pink
Secondary: #FF6B6B  // Vibrant coral
Accent:    #00BFA6  // Modern teal
Success:   #10B981  // Green
Error:     #EF4444  // Red
Warning:   #F59E0B  // Amber
```

### Typography
- **Headers:** 24-48px, weight 600-700
- **Body:** 14-16px, weight 400-500
- **Captions:** 12-13px, weight 400-500

---

## 🔐 Security

- ✅ Row Level Security (RLS) enabled
- ✅ Age verification required
- ✅ Email verification
- ✅ Secure password hashing
- ✅ Token auto-refresh
- ✅ Location privacy (never expose exact coordinates)

---

## 📊 Current Status

**Completed:** 60%
- ✅ UI screens built
- ✅ Navigation working
- ✅ Authentication complete
- ✅ Services architecture ready
- ⏳ Database integration in progress
- ⏳ Real data integration needed
- ⏳ Polish and animations needed

**See [UI/UX Audit](./docs/UI_UX_AUDIT.md) for detailed analysis.**

---

## 🚀 Next Steps

1. Complete database integration
2. Replace mock data with real data
3. Implement swipe gestures
4. Add match celebration animation
5. Real-time chat integration
6. Polish UI/UX
7. Performance optimization
8. Final testing

**See [Implementation Plan](./docs/IMPLEMENTATION_PLAN.md) for full roadmap.**

---

## 🐛 Known Issues

- Profile creation needs database integration (code ready, commented out)
- Mock data used in Discover, Matches, and Chat screens
- Swipe gestures not yet implemented
- Match celebration not implemented
- Real-time chat not connected
- Photo uploads not connected to storage

**All issues documented in [UI/UX Audit](./docs/UI_UX_AUDIT.md)**

---

## 📱 Platform Support

- ✅ iOS (Simulator & Device)
- ✅ Android (Emulator & Device)
- ✅ Expo Go (Development)
- ✅ Standalone Builds

---

## 📄 License

MIT License

---

## 🤝 Contributing

This is a development project. See documentation for architecture and patterns.

---

**Built with ❤️ using React Native, Expo & Supabase**

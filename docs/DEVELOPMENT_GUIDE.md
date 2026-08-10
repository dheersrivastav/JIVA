# 🚀 ZIVA Development Guide

## 📋 Current Status

### ✅ Completed (100%)
- Authentication system with email/password and Google OAuth
- 7-step onboarding flow with skip options
- Modern UI with pink (#E94B98) and coral (#FF6B6B) colors
- All service files created (discovery, match, chat, storage, profile)
- Main app screens (Discover, Matches, Community, Profile, Chat)
- Location permissions and geocoding

### ⏳ In Progress (0%)
- Database integration
- Real-time features
- Profile editing screen

## 🔧 Services Created

All services are ready to use - just need to integrate into screens:

### 1. Discovery Service (`src/services/discovery.service.ts`)
Handles profile discovery and interactions:
```typescript
import { discoveryService } from '@/services/discovery.service';

// Get profiles based on user preferences
const profiles = await discoveryService.getDiscoverProfiles(userId, 50);

// Like a profile
const result = await discoveryService.likeProfile(fromUserId, toUserId);
if (result.isMatch) {
  // Show match notification
}

// Pass on a profile
await discoveryService.passProfile(fromUserId, toUserId);

// Super like
const result = await discoveryService.superLikeProfile(fromUserId, toUserId);
```

### 2. Match Service (`src/services/match.service.ts`)
Manages matches between users:
```typescript
import { matchService } from '@/services/match.service';

// Get all matches with last messages
const matches = await matchService.getMatches(userId);

// Get detailed match info
const match = await matchService.getMatchById(matchId, userId);

// Unmatch
await matchService.unmatch(matchId);
```

### 3. Chat Service (`src/services/chat.service.ts`)
Real-time messaging:
```typescript
import { chatService } from '@/services/chat.service';

// Get conversation messages
const messages = await chatService.getMessages(conversationId);

// Send message
await chatService.sendMessage(conversationId, senderId, content);

// Subscribe to new messages (real-time)
const subscription = chatService.subscribeToMessages(
  conversationId,
  (newMessage) => {
    setMessages(prev => [...prev, newMessage]);
  }
);

// Cleanup
subscription.unsubscribe();

// Mark as read
await chatService.markAsRead(messageId);
```

### 4. Storage Service (`src/services/storage.service.ts`)
Photo upload with compression:
```typescript
import { storageService } from '@/services/storage.service';

// Upload photo (auto-compresses to 1080px width)
const photoUrl = await storageService.uploadProfilePhoto(userId, uri, position);

// Delete photo
await storageService.deleteProfilePhoto(photoId, storagePath);

// Reorder photos
await storageService.updatePhotoPosition(photoId, newPosition);

// Set primary photo
await storageService.setPrimaryPhoto(photoId, userId);
```

### 5. Profile Service (`src/services/profile.service.ts`)
Profile management:
```typescript
import { profileService } from '@/services/profile.service';

// Get profile
const profile = await profileService.getProfile(userId);

// Create profile
await profileService.createProfile({
  user_id: userId,
  display_name: 'John',
  date_of_birth: '1995-06-15',
  // ... other fields
});

// Update profile
await profileService.updateProfile(userId, {
  bio: 'New bio text',
  interests: ['Hiking', 'Coffee'],
});

// Update specific fields
await profileService.updateBio(userId, 'New bio');
await profileService.updateInterests(userId, ['Reading', 'Travel']);
```

## 🔌 Integration Steps

### Step 1: Database Setup (15 min)

1. **Run SQL Schema:**
   - Go to Supabase Dashboard
   - SQL Editor
   - Paste contents of `supabase-schema.sql`
   - Run

2. **Create Storage Bucket:**
   - Go to Storage
   - Create new bucket: `profile_photos`
   - Make it public
   - Set file size limit to 5MB

3. **Enable Realtime:**
   - Go to Database > Replication
   - Enable for `messages` table

### Step 2: Update Complete Screen (30 min)

File: `app/(onboarding)/complete.tsx`

```typescript
import { profileService } from '@/services/profile.service';
import { storageService } from '@/services/storage.service';

const handleStartDiscovering = async () => {
  setIsLoading(true);
  try {
    if (!user) throw new Error('No user found');

    // 1. Upload photos first
    const photoUploadPromises = data.photos.map((photoUri, index) =>
      storageService.uploadProfilePhoto(user.id, photoUri, index)
    );
    await Promise.all(photoUploadPromises);

    // 2. Create profile in database
    await profileService.createProfile({
      user_id: user.id,
      display_name: data.displayName,
      date_of_birth: data.dateOfBirth, // Already in YYYY-MM-DD
      gender_identity: data.genderIdentity,
      pronouns: data.pronouns || null,
      bio: data.bio || null,
      interests: data.interests || [],
      age_min: data.ageMin || 18,
      age_max: data.ageMax || 100,
      distance_max_miles: data.distanceMaxMiles || 25,
      gender_preferences: data.genderPreferences || [],
      looking_for: data.lookingFor || ['Dating'],
      is_complete: true,
      is_active: true,
    });

    // 3. Navigate to discover
    router.replace('/(tabs)/discover');
  } catch (error) {
    console.error('Profile creation failed:', error);
    Alert.alert(
      'Error',
      'Failed to create profile. Please try again.',
      [{ text: 'OK' }]
    );
  } finally {
    setIsLoading(false);
  }
};
```

### Step 3: Update Discover Screen (45 min)

File: `app/(tabs)/discover.tsx`

```typescript
import { discoveryService } from '@/services/discovery.service';
import { useAuthStore } from '@/store/auth.store';

export default function Discover() {
  const { user } = useAuthStore();
  const [profiles, setProfiles] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadProfiles();
  }, []);

  const loadProfiles = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const data = await discoveryService.getDiscoverProfiles(user.id, 50);
      setProfiles(data);
    } catch (error) {
      console.error('Failed to load profiles:', error);
      Alert.alert('Error', 'Failed to load profiles');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLike = async () => {
    if (!user || !profiles[currentIndex]) return;
    
    try {
      const result = await discoveryService.likeProfile(
        user.id,
        profiles[currentIndex].user_id
      );

      if (result.isMatch) {
        Alert.alert(
          'It\'s a Match! 🎉',
          'You can now start chatting!',
          [{ text: 'Keep Swiping', style: 'cancel' }, 
           { text: 'Message', onPress: () => router.push('/(tabs)/matches') }]
        );
      }

      setCurrentIndex(currentIndex + 1);
    } catch (error) {
      console.error('Like failed:', error);
    }
  };

  const handlePass = async () => {
    if (!user || !profiles[currentIndex]) return;
    
    try {
      await discoveryService.passProfile(user.id, profiles[currentIndex].user_id);
      setCurrentIndex(currentIndex + 1);
    } catch (error) {
      console.error('Pass failed:', error);
    }
  };

  const handleSuperLike = async () => {
    if (!user || !profiles[currentIndex]) return;
    
    try {
      const result = await discoveryService.superLikeProfile(
        user.id,
        profiles[currentIndex].user_id
      );

      if (result.isMatch) {
        Alert.alert('Super Match! ✨', 'They\'ll know you really like them!');
      }

      setCurrentIndex(currentIndex + 1);
    } catch (error) {
      console.error('Super like failed:', error);
    }
  };

  // Rest of component...
}
```

### Step 4: Update Matches Screen (30 min)

File: `app/(tabs)/matches.tsx`

```typescript
import { matchService } from '@/services/match.service';

export default function Matches() {
  const { user } = useAuthStore();
  const [matches, setMatches] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadMatches();
  }, []);

  const loadMatches = async () => {
    if (!user) return;
    
    setIsLoading(true);
    try {
      const data = await matchService.getMatches(user.id);
      setMatches(data);
    } catch (error) {
      console.error('Failed to load matches:', error);
    } finally {
      setIsLoading(false);
    }
  };

  // Use match.conversationId to navigate to chat
  const handleChatPress = (match) => {
    router.push(`/chat/${match.conversationId}`);
  };

  // Rest of component...
}
```

### Step 5: Update Chat Screen (45 min)

File: `app/chat/[id].tsx`

```typescript
import { chatService } from '@/services/chat.service';

export default function ChatScreen() {
  const params = useLocalSearchParams();
  const conversationId = params.id as string;
  const { user } = useAuthStore();
  
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    loadMessages();
    
    // Subscribe to new messages
    const subscription = chatService.subscribeToMessages(
      conversationId,
      (newMessage) => {
        setMessages((prev) => [...prev, newMessage]);
        // Auto-scroll to bottom
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }
    );

    // Mark conversation as read
    chatService.markConversationAsRead(conversationId, user.id);

    return () => {
      subscription.unsubscribe();
    };
  }, [conversationId]);

  const loadMessages = async () => {
    try {
      const data = await chatService.getMessages(conversationId);
      setMessages(data);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || !user) return;

    const messageContent = inputText.trim();
    setInputText(''); // Clear input immediately

    try {
      await chatService.sendMessage(conversationId, user.id, messageContent);
    } catch (error) {
      console.error('Failed to send message:', error);
      Alert.alert('Error', 'Failed to send message');
      setInputText(messageContent); // Restore text on error
    }
  };

  // Rest of component...
}
```

## 🎯 Testing Checklist

After integration, test these flows:

### Onboarding Flow
- [ ] Sign up new account
- [ ] Complete all 7 onboarding steps
- [ ] Skip bio step
- [ ] Skip interests step
- [ ] Photos upload successfully
- [ ] Profile saves to Supabase
- [ ] Redirects to Discover screen

### Discovery Flow
- [ ] Profiles load from database
- [ ] Like creates a like record
- [ ] Mutual like creates match
- [ ] Match notification shows
- [ ] Pass records in database
- [ ] Super like works
- [ ] No duplicate profiles show

### Matches Flow
- [ ] Matches load from database
- [ ] Last message shows correctly
- [ ] Tap match opens chat
- [ ] New matches appear in carousel

### Chat Flow
- [ ] Messages load from database
- [ ] Send message works
- [ ] Real-time updates work
- [ ] Messages appear instantly
- [ ] Typing indicator (optional)
- [ ] Read receipts (optional)

## 🐛 Common Issues

### Issue: "Profile not found"
**Solution:** User hasn't completed onboarding. Check `is_complete` flag.

### Issue: Photos not uploading
**Solution:** 
1. Check storage bucket is created
2. Verify bucket is public
3. Check file size < 5MB

### Issue: Real-time not working
**Solution:**
1. Enable replication for messages table
2. Check Supabase realtime is enabled in project settings
3. Verify channel subscription in code

### Issue: No profiles showing
**Solution:**
1. Create test profiles in database
2. Check age/distance preferences match
3. Verify user hasn't liked/passed all profiles

## 📊 Database Queries

### Create test profiles:
```sql
INSERT INTO profiles (user_id, display_name, date_of_birth, gender_identity, bio, interests, is_complete, is_active)
VALUES 
  ('test-user-1', 'Sarah', '1995-06-15', 'Woman', 'Coffee lover ☕', ARRAY['Coffee', 'Hiking'], true, true),
  ('test-user-2', 'Mike', '1993-03-20', 'Man', 'Tech enthusiast 💻', ARRAY['Tech', 'Gaming'], true, true);
```

### Check matches:
```sql
SELECT * FROM matches WHERE user_one_id = 'your-user-id' OR user_two_id = 'your-user-id';
```

### View messages:
```sql
SELECT * FROM messages WHERE conversation_id = 'your-conversation-id' ORDER BY created_at;
```

## 🚀 Deployment

### Before deploying:
1. Update all Supabase credentials
2. Test on physical device
3. Test real-time features
4. Verify photo uploads work
5. Test push notifications (if implemented)
6. Check all error handling

### Build for production:
```bash
# iOS
eas build --platform ios

# Android
eas build --platform android
```

---

**Ready to integrate! Follow the steps above in order.** 🎉

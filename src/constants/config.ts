export const config = {
  app: {
    name: process.env.EXPO_PUBLIC_APP_NAME || 'SocialConnect',
    version: process.env.EXPO_PUBLIC_APP_VERSION || '1.0.0',
    minAge: parseInt(process.env.EXPO_PUBLIC_MIN_AGE || '18'),
  },
  
  supabase: {
    url: process.env.EXPO_PUBLIC_SUPABASE_URL || '',
    anonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '',
  },
  
  features: {
    maxPhotos: 6,
    maxInterests: 10,
    maxMessageLength: 2000,
    maxBioLength: 500,
    maxPostLength: 5000,
    maxCommentLength: 1000,
  },
  
  discovery: {
    profilesPerPage: 10,
    maxDistance: 100,
    minDistance: 1,
    minAge: 18,
    maxAge: 100,
  },
  
  chat: {
    messagesPerPage: 50,
    maxImagesPerMessage: 3,
    typingIndicatorTimeout: 3000,
    readReceiptDelay: 1000,
  },
  
  storage: {
    maxImageSize: 10 * 1024 * 1024, // 10MB
    compressedImageSize: 2 * 1024 * 1024, // 2MB
    imageQuality: 0.8,
    thumbnailSize: 200,
  },
  
  rateLimit: {
    likes: { maxRequests: 100, windowMs: 60000 },
    messages: { maxRequests: 50, windowMs: 60000 },
    posts: { maxRequests: 10, windowMs: 60000 },
  },
};

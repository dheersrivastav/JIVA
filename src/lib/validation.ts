import { z } from 'zod';

export const signupSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password must not exceed 128 characters'),
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const profileBasicInfoSchema = z.object({
  displayName: z
    .string()
    .min(1, 'Display name is required')
    .max(50, 'Display name must not exceed 50 characters'),
  dateOfBirth: z.string(),
  genderIdentity: z.string().min(1, 'Gender identity is required'),
  pronouns: z.string().optional(),
});

export const profilePreferencesSchema = z.object({
  ageMin: z.number().min(18).max(100),
  ageMax: z.number().min(18).max(100),
  distanceMaxMiles: z.number().min(1).max(100),
  genderPreferences: z.array(z.string()).min(1, 'Select at least one preference'),
  lookingFor: z.array(z.string()).min(1, 'Select at least one option'),
  interests: z.array(z.string()).max(10, 'Maximum 10 interests allowed'),
}).refine((data) => data.ageMax >= data.ageMin, {
  message: 'Maximum age must be greater than or equal to minimum age',
  path: ['ageMax'],
});

export const profileBioSchema = z.object({
  bio: z.string().max(500, 'Bio must not exceed 500 characters').optional(),
});

export const messageSchema = z.object({
  content: z.string().max(2000, 'Message must not exceed 2000 characters').optional(),
  imageUrls: z.array(z.string().url()).max(3, 'Maximum 3 images allowed').optional(),
}).refine(
  (data) => data.content || (data.imageUrls && data.imageUrls.length > 0),
  { message: 'Message must contain text or images' }
);

export const postSchema = z.object({
  content: z
    .string()
    .min(1, 'Post content is required')
    .max(5000, 'Post must not exceed 5000 characters'),
  imageUrls: z.array(z.string().url()).max(3, 'Maximum 3 images allowed').optional(),
});

export const commentSchema = z.object({
  content: z
    .string()
    .min(1, 'Comment is required')
    .max(1000, 'Comment must not exceed 1000 characters'),
});

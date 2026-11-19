import { z } from 'zod';

export const signupSchema = z.object({
  fullName: z.string().trim().max(100, 'Use 100 characters or fewer.'),
  email: z.string().trim().email('Enter a valid email address.'),
  gender: z.enum(['', 'male', 'female', 'other', 'prefer_not_to_say']),
  password: z.string().min(8, 'Use at least 8 characters.').max(128, 'Use 128 characters or fewer.'),
  confirmPassword: z.string(),
}).refine((values) => values.password === values.confirmPassword, {
  path: ['confirmPassword'], message: 'Passwords do not match.',
});

export type SignupState = {
  errors?: Partial<Record<keyof z.infer<typeof signupSchema>, string[]>>;
  message?: string;
  success?: boolean;
};

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
});

export const forgotPasswordSchema = loginSchema.pick({ email: true });

export const resetPasswordSchema = z.object({
  password: signupSchema.shape.password,
  confirmPassword: signupSchema.shape.confirmPassword,
})
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'], message: 'Passwords do not match.',
  });

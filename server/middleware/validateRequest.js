import { z } from 'zod';

export const validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse(req.body);
    req.body = parsed;
    next();
  } catch (err) {
    if (err instanceof z.ZodError) {
      const errorMessages = err.errors.map(e => `${e.path.join('.')}: ${e.message}`).join(', ');
      return res.status(400).json({
        success: false,
        message: `Validation error: ${errorMessages}`,
        errors: err.errors
      });
    }
    next(err);
  }
};

// Common Zod schemas
export const signupSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  mobile: z.string().min(8, 'Valid mobile number required'),
  linkedin: z.string().url('LinkedIn URL must be a valid URL'),
  instagram: z.string().min(1, 'Instagram handle or URL required'),
  whyJoinUs: z.string().min(20, 'Please write at least 20 characters explaining why you want to join us'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  confirmPassword: z.string().min(6, 'Confirm password required')
}).refine(data => data.password === data.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword']
});

export const loginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required')
});

export const taskCreateSchema = z.object({
  title: z.string().min(3, 'Title must be at least 3 characters'),
  description: z.string().optional(),
  assignedTo: z.array(z.string()).min(1, 'Assign to at least one member'),
  dueDate: z.string().refine(val => !isNaN(Date.parse(val)), { message: 'Valid due date required' })
});

export const noticeCreateSchema = z.object({
  title: z.string().min(3, 'Notice title required'),
  body: z.string().min(10, 'Notice body must be at least 10 characters')
});

export const teamCreateSchema = z.object({
  name: z.string().min(2, 'Team name must be at least 2 characters'),
  description: z.string().optional(),
  admins: z.array(z.string()).min(1, 'A team must have at least 1 Admin assigned to it')
});

export const meetingCreateSchema = z.object({
  title: z.string().min(3, 'Meeting title is required'),
  description: z.string().optional(),
  dateTime: z.string().refine(val => !isNaN(Date.parse(val)), { message: 'Valid date/time required' }),
  durationMinutes: z.number().min(5).max(480).optional(),
  attendees: z.array(z.string()).optional()
});

import { z } from 'zod';

export const localeSchema = z.enum(['tr', 'en']).default('tr');

export const conversationIdSchema = z
  .string()
  .min(1)
  .max(64)
  .regex(/^[\w-]+$/, 'conversationId must be alphanumeric / dash / underscore')
  .optional();

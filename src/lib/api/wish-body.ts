import { z } from "zod";

export const wishBodySchema = z.object({
  description: z.string(),
  link: z.string().nullable().optional(),
  photoUrl: z.string().nullable().optional(),
  photoPath: z.string().nullable().optional(),
});

export const reorderBodySchema = z.object({
  ids: z.array(z.string().min(1)),
});

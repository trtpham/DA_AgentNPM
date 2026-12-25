import { z } from 'zod';

export const Page = z.object({
  page: z.coerce.number().int().min(1).default(1),
  size: z.coerce.number().int().min(1).max(100).default(20),
});

export const slice = ({ page, size }: z.infer<typeof Page>) => ({ skip: (page - 1) * size, take: size });

export const paged = <T>(items: T[], total: number, { page, size }: z.infer<typeof Page>) => ({ items, total, page, pages: Math.max(1, Math.ceil(total / size)) });

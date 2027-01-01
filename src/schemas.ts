import { z } from 'zod';

/** URL accepted by the CLI: http/https only, including localhost and IPs. */
export const urlSchema = z.url({ protocol: /^https?$/ });

// Lighthouse reports 0-1, or null (or omits the category) when unevaluated.
const categorySchema = z
  .object({ score: z.number().min(0).max(1).nullish() })
  .optional();

const categoriesSchema = z.object({
  performance: categorySchema,
  accessibility: categorySchema,
  'best-practices': categorySchema,
  seo: categorySchema,
});

/**
 * Validate the `lhr.categories` object returned by Lighthouse.
 * @param categories - Raw categories from the Lighthouse result.
 * @returns The four audited categories with their 0-1 (or null) scores.
 * @throws {Error} If a category or score has an unexpected shape or range.
 */
export function parseCategories(
  categories: unknown,
): z.infer<typeof categoriesSchema> {
  const parsed = categoriesSchema.safeParse(categories);
  if (!parsed.success) {
    throw new Error(
      `Unexpected Lighthouse result: ${z.prettifyError(parsed.error)}`,
    );
  }
  return parsed.data;
}

import { z } from 'zod';
/** URL accepted by the CLI: http/https only, including localhost and IPs. */
export declare const urlSchema: z.ZodURL;
declare const categoriesSchema: z.ZodObject<{
    performance: z.ZodOptional<z.ZodObject<{
        score: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    }, z.core.$strip>>;
    accessibility: z.ZodOptional<z.ZodObject<{
        score: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    }, z.core.$strip>>;
    'best-practices': z.ZodOptional<z.ZodObject<{
        score: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    }, z.core.$strip>>;
    seo: z.ZodOptional<z.ZodObject<{
        score: z.ZodOptional<z.ZodNullable<z.ZodNumber>>;
    }, z.core.$strip>>;
}, z.core.$strip>;
/**
 * Validate the `lhr.categories` object returned by Lighthouse.
 * @param categories - Raw categories from the Lighthouse result.
 * @returns The four audited categories with their 0-1 (or null) scores.
 * @throws {Error} If a category or score has an unexpected shape or range.
 */
export declare function parseCategories(categories: unknown): z.infer<typeof categoriesSchema>;
export {};
//# sourceMappingURL=schemas.d.ts.map
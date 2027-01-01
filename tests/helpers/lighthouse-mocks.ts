import { vi } from 'vitest';

// Import this before loading any src/ module that uses Chrome or Lighthouse,
// so the mocks below are registered first.
export const launchMock = vi.fn();
export const lighthouseMock = vi.fn();
export const mkdtempSyncMock = vi.fn();
export const rmSyncMock = vi.fn();
export const killMock = vi.fn().mockResolvedValue(undefined);
const existsSyncMock = vi.fn().mockReturnValue(false);

vi.mock('chrome-launcher', () => ({
  launch: (...args: unknown[]) => launchMock(...args),
}));

vi.mock('lighthouse', () => ({
  default: (...args: unknown[]) => lighthouseMock(...args),
}));

vi.mock('node:fs', () => ({
  mkdtempSync: (...args: unknown[]) => mkdtempSyncMock(...args),
  rmSync: (...args: unknown[]) => rmSyncMock(...args),
  existsSync: (...args: unknown[]) => existsSyncMock(...args),
}));

/** Raw Lighthouse categories, and the scores they should be rounded to. */
export const sampleCategories = {
  performance: { score: 0.954 },
  accessibility: { score: 1 },
  'best-practices': { score: 0.916 },
  seo: { score: 0.5 },
};

export const sampleScores = {
  performance: 95,
  accessibility: 100,
  bestPractices: 92,
  seo: 50,
};

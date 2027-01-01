import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  killMock,
  launchMock,
  lighthouseMock,
  mkdtempSyncMock,
  rmSyncMock,
  sampleCategories,
  sampleScores,
} from '../helpers/lighthouse-mocks.js';

const { fetchLighthouseScores } = await import('../../src/fetch-lighthouse.js');

describe('fetchLighthouseScores', () => {
  beforeEach(() => {
    mkdtempSyncMock.mockReturnValue('/tmp/.lighthouse-abc123');
    launchMock.mockResolvedValue({ port: 9222, kill: killMock });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('rounds category scores to the nearest integer 0-100', async () => {
    lighthouseMock.mockResolvedValue({ lhr: { categories: sampleCategories } });

    const scores = await fetchLighthouseScores('https://example.com');

    expect(scores).toEqual(sampleScores);
  });

  it('returns null for categories missing from the result', async () => {
    lighthouseMock.mockResolvedValue({
      lhr: { categories: {} },
    });

    const scores = await fetchLighthouseScores('https://example.com');

    expect(scores).toEqual({
      performance: null,
      accessibility: null,
      bestPractices: null,
      seo: null,
    });
  });

  it('returns null for a category present but with a null score', async () => {
    lighthouseMock.mockResolvedValue({
      lhr: {
        categories: { ...sampleCategories, performance: { score: null } },
      },
    });

    const scores = await fetchLighthouseScores('https://example.com');

    expect(scores).toEqual({ ...sampleScores, performance: null });
  });

  it('throws when lighthouse returns no result', async () => {
    lighthouseMock.mockResolvedValue(undefined);

    const promise = fetchLighthouseScores('https://example.com');

    await expect(promise).rejects.toThrow('Lighthouse failed to run');

    expect(killMock).toHaveBeenCalledTimes(1);
    expect(rmSyncMock).toHaveBeenCalledWith('/tmp/.lighthouse-abc123', {
      recursive: true,
      force: true,
      maxRetries: 3,
      retryDelay: 200,
    });
  });

  it('rejects a malformed score and still cleans up', async () => {
    lighthouseMock.mockResolvedValue({
      lhr: { categories: { performance: { score: 1.5 } } },
    });

    const promise = fetchLighthouseScores('https://example.com');

    await expect(promise).rejects.toThrow('Unexpected Lighthouse result');

    expect(killMock).toHaveBeenCalledTimes(1);
    expect(rmSyncMock).toHaveBeenCalledTimes(1);
  });

  it('always kills chrome and removes the temp user data dir', async () => {
    lighthouseMock.mockResolvedValue({
      lhr: { categories: {} },
    });

    await fetchLighthouseScores('https://example.com');

    expect(killMock).toHaveBeenCalledTimes(1);
    expect(rmSyncMock).toHaveBeenCalledWith('/tmp/.lighthouse-abc123', {
      recursive: true,
      force: true,
      maxRetries: 3,
      retryDelay: 200,
    });
  });

  it('propagates the error and still removes the temp dir when launch fails', async () => {
    launchMock.mockRejectedValue(new Error('Chrome failed to launch'));

    const promise = fetchLighthouseScores('https://example.com');

    await expect(promise).rejects.toThrow('Chrome failed to launch');

    expect(killMock).not.toHaveBeenCalled();
    expect(rmSyncMock).toHaveBeenCalledWith('/tmp/.lighthouse-abc123', {
      recursive: true,
      force: true,
      maxRetries: 3,
      retryDelay: 200,
    });
  });

  it('swallows a chrome.kill() rejection and still returns the scores', async () => {
    killMock.mockRejectedValueOnce(new Error('kill failed'));
    lighthouseMock.mockResolvedValue({ lhr: { categories: sampleCategories } });

    const scores = await fetchLighthouseScores('https://example.com');

    expect(scores).toEqual(sampleScores);
    expect(rmSyncMock).toHaveBeenCalledWith('/tmp/.lighthouse-abc123', {
      recursive: true,
      force: true,
      maxRetries: 3,
      retryDelay: 200,
    });
  });
});

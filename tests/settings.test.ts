import { describe, it, expect, vi } from 'vitest';
import { getSettings, saveSettings, defaultSettings } from '../src/storage/settings';

// Mock chrome.storage
// Minimal chrome.storage.sync mock matching callback signatures
// @ts-ignore
const syncStore: any = { _data: {} };
syncStore.get = (keys?: any, cb?: any) => {
  const res = { settings: syncStore._data.settings };
  if (typeof keys === 'function') { keys(res); return; }
  if (cb) cb(res); else return Promise.resolve(res);
};
syncStore.set = (items: any, cb?: any) => {
  syncStore._data = { ...syncStore._data, ...items };
  if (cb) cb(); else return Promise.resolve();
};
global.chrome = { storage: { sync: syncStore } } as any;

describe('settings', () => {
  it('returns defaults', async () => {
    const s = await getSettings();
    expect(s.wpm).toBe(defaultSettings.wpm);
  });
  it('merges patch', async () => {
    await saveSettings({ wpm: 500 });
    const s = await getSettings();
    expect(s.wpm).toBe(500);
  });
});

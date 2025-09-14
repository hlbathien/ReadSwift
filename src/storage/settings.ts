import type { Settings } from '../types.d';
export type { Settings };

export const defaultSettings: Settings = {
	wpm: 400,
	theme: 'light',
	colors: { bg: '#ffffff', fg:'#111111', pivot:'#d00' },
	fontFamily: 'Helvetica',
	fontSizePx: 32,
	pauseMultipliers: { sentence: 2.0, comma: 1.5, longWord: 1.3 },
	rewindStep: 10,
	forwardStep: 10,
	tts: { enabled: false, rate: 1, pitch: 1 },
	lastMode: 'paste'
};

export async function getSettings(): Promise<Settings> {
	return new Promise(resolve => {
		chrome.storage.sync.get(['settings'], (res: { settings?: Partial<Settings> }) => {
			resolve({ ...defaultSettings, ...(res.settings||{}) });
		});
	});
}

export async function saveSettings(patch: Partial<Settings>): Promise<void> {
	const cur = await getSettings();
	const next: Settings = { ...cur, ...patch } as Settings;
	return new Promise(resolve => {
		chrome.storage.sync.set({ settings: next }, () => resolve());
	});
}

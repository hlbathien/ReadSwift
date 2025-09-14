import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { getSettings, saveSettings, defaultSettings } from '../storage/settings';

const fonts = ['Arial','Helvetica','Georgia','Times New Roman','Verdana','Tahoma','Trebuchet MS','Courier New','OpenDyslexic'];

const Options: React.FC = () => {
  const [settings, setSettings] = useState(defaultSettings);
  useEffect(() => { (async () => { setSettings(await getSettings()); })(); }, []);

  function patch(p: Partial<typeof settings>) {
    const next = { ...settings, ...p };
    setSettings(next);
    saveSettings(p);
  }

  return <div style={{padding:20,fontFamily:'sans-serif'}}>
    <h1 style={{marginTop:0}}>ReadSwift Settings</h1>
    <label>WPM <input type="number" min={100} max={1200} value={settings.wpm} onChange={e=>patch({wpm:parseInt(e.target.value)||0})} /></label><br />
    <label>Theme
      <select value={settings.theme} onChange={e=>patch({theme:e.target.value as any})}>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
        <option value="sepia">Sepia</option>
        <option value="custom">Custom</option>
      </select>
    </label><br />
    <label>Font Family
      <select value={settings.fontFamily} onChange={e=>patch({fontFamily:e.target.value})}>
        {fonts.map(f=> <option key={f} value={f}>{f}</option>)}
      </select>
    </label><br />
    <label>Font Size (px) <input type="number" min={12} max={72} value={settings.fontSizePx} onChange={e=>patch({fontSizePx:parseInt(e.target.value)||16})} /></label><br />
  </div>;
};

createRoot(document.getElementById('root')!).render(<Options />);

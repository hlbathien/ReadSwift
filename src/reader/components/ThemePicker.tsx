import React from 'react';
import { Settings } from '../../storage/settings';
interface Props { settings: Settings; onChange(p: Partial<Settings>): void; }
export const ThemePicker: React.FC<Props> = ({ settings, onChange }) => {
  return <fieldset style={{border:'1px solid #ccc', padding:8}}>
    <legend>Theme</legend>
    <label>Theme
      <select value={settings.theme} onChange={e=>onChange({ theme: e.target.value as any })}>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
        <option value="sepia">Sepia</option>
        <option value="custom">Custom</option>
      </select>
    </label>
    {settings.theme === 'custom' && <div>
      <label>BG <input type="color" value={settings.colors.bg} onChange={e=>onChange({ colors: { ...settings.colors, bg: e.target.value } as any })} /></label>
      <label>FG <input type="color" value={settings.colors.fg} onChange={e=>onChange({ colors: { ...settings.colors, fg: e.target.value } as any })} /></label>
      <label>Pivot <input type="color" value={settings.colors.pivot} onChange={e=>onChange({ colors: { ...settings.colors, pivot: e.target.value } as any })} /></label>
    </div>}
  </fieldset>;
};

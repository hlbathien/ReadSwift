import React, { useEffect, useState } from 'react';
interface Props { enabled: boolean; voiceURI?: string; onToggle(en:boolean): void; onVoice(uri:string): void; }
export const VoicePicker: React.FC<Props> = ({ enabled, voiceURI, onToggle, onVoice }) => {
  const [voices,setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    function load() { setVoices(window.speechSynthesis.getVoices()); }
    load();
    window.speechSynthesis.onvoiceschanged = load;
  }, []);
  return <fieldset style={{border:'1px solid #ccc', padding:8}}>
    <legend>TTS</legend>
    <label><input type="checkbox" checked={enabled} onChange={e=>onToggle(e.target.checked)} /> Enable TTS</label>
    {enabled && <select value={voiceURI} onChange={e=>onVoice(e.target.value)}>
      {voices.map(v=> <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>)}
    </select>}
  </fieldset>;
};

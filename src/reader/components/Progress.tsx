import React from 'react';
interface Props { index: number; total: number; onSeek(p:number): void; }
export const Progress: React.FC<Props> = ({ index, total, onSeek }) => {
  const pct = total ? index / total : 0;
  return <div style={{width:'100%'}}>
    <div aria-label="Reading progress" role="slider" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index}>{(pct*100).toFixed(1)}% ({index}/{total})</div>
    <input type="range" min={0} max={total||1} value={index} onChange={e=>onSeek(parseInt(e.target.value)||0)} style={{width:'100%'}} />
  </div>;
};

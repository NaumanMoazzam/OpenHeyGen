import type { VoiceChoice } from '@openheygen/contracts';
import { Button, Modal } from '@openheygen/ui-theme';
import { useState } from 'react';
import { VoiceBrowser } from './browser.tsx';

/** The big window for choosing a voice. Nothing changes until Next is pressed. */
export function VoiceDialog({ open, value, onPick, onClose }: { open: boolean; value: VoiceChoice | null; onPick: (v: VoiceChoice) => void; onClose: () => void }) {
  return <Modal title="Choose voice" open={open} onClose={onClose} width={1200} bare><Choose value={value} onPick={onPick} onClose={onClose} /></Modal>;
}
function Choose({ value, onPick, onClose }: { value: VoiceChoice | null; onPick: (v: VoiceChoice) => void; onClose: () => void }) {
  const [marked, setMarked] = useState(value);
  return <div className="vo-dialog"><h2>Choose voice</h2><div className="vo-scroll"><VoiceBrowser marked={marked} onMark={setMarked} /></div>
    <footer><Button onClick={onClose}>Cancel</Button><Button variant="primary" disabled={!marked} onClick={() => { if (marked) onPick(marked); }}>Next</Button></footer></div>;
}

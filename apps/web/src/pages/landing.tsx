/** The public entry point can create a draft without connecting an AI provider. */
import { hasConsent } from '@openheygen/studio-core';
import { BRAND, MenuItem, Notice, Popover } from '@openheygen/ui-theme';
import { ArrowRight, FileText, LayoutTemplate, Mic, Plus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { handBrief } from './agent/brief.ts';
import { go } from '../router.ts';
import { useApp, useCollection } from '../services.tsx';
import { ImportScript } from '../shell/import-script.tsx';
import { AvatarSelect } from './common/avatar-select.tsx';
import { openDraft } from './common/projects.ts';
import { DurationPicker, FormatPicker, ScriptMode } from './common/script-options.tsx';
import { parseScript, titleFrom } from './common/script-text.ts';
import { DataNote } from './common/sources.tsx';
import { useComposer } from './common/use-composer.ts';
import { progressText } from './common/use-task.ts';
import { Examples, examples, picture, type Example } from './landing/examples.tsx';
import type { Start } from './common/workflows.ts';
import { SiteNavigation } from './landing/navigation.tsx';
import { ScriptPreview } from './landing/script-preview.tsx';
import { StudioGuide } from './landing/studio-guide.tsx';
import './landing.css';

export default function Landing() {
  const app = useApp();
  const { draft, patch, task, writing, create } = useComposer();
  const { text: prompt, seconds } = draft;
  const avatars = useCollection('avatars');
  const avatar = avatars?.find((a) => a.id === draft.avatarId && hasConsent(a));
  const [importing, setImporting] = useState(false);
  const [index, setIndex] = useState(0);
  const [focused, setFocused] = useState(false);
  const sample = examples[index]!;
  const area = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { document.title = `${BRAND.name}: Open-source avatar video studio`; }, []);
  const useSample = (example: Example) => {
    patch({ text: example.lines.join('\n\n'), useWriter: false });
    area.current?.focus({ preventScroll: true });
    area.current?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };
  const start: Start = (target) => {
    if (target === 'importScript') { setImporting(true); return; }
    if (task.busy) return;
    const text = target === 'studio' ? '' : prompt.trim();
    void task.run(() => openDraft(app.store, {
      title: titleFrom(text), scripts: parseScript(text), avatarId: draft.avatarId, aspect: draft.aspect,
    }, target === 'studio' ? undefined : target));
  };
  return <div className="site">
    <button className="sh-skip btn" type="button" onClick={() => area.current?.focus()}>Skip to video script</button>
    <SiteNavigation start={start} />
    <main>
      <div className="site-opening">
        <a className="site-news" href="#/agent">
          <span>Video agent</span> <strong>Plan your scenes before recording <ArrowRight size={15} /></strong>
        </a>
        <section className="site-hero" aria-labelledby="site-title">
          <h1 id="site-title">Turn your script into <br />an avatar video</h1>
          <p>Choose a presenter, add a voice and edit each scene in your browser.<br className="site-wide" /> Start with your own recording or connect an AI model.</p>
          <form className="composer" onSubmit={(e) => { e.preventDefault(); if (!task.busy) void create(sample); }}
            onFocus={() => setFocused(true)} onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}>
            <label htmlFor="video-script" className="sr-only">Describe your video or paste a script</label>
            <textarea id="video-script" ref={area} dir="auto" rows={2} maxLength={20000} disabled={task.busy} value={prompt}
              onChange={(e) => patch({ text: e.target.value })} placeholder={writing ? sample.prompt : sample.lines[0]}
              aria-describedby="script-hint" onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); }
              }} />
            <span className="sr-only" id="script-hint">Leave blank to try the example below. Insert a blank line to start a new scene.</span>
            {prompt && <button type="button" className="composer-clear" aria-label="Clear script" disabled={task.busy}
              onClick={() => { patch({ text: '' }); area.current?.focus(); }}><X size={16} /></button>}
            <div className="composer-bar" inert={task.busy}>
              <div className="composer-controls">
                <Popover menu label="Add to video" width={265} className="composer-option add" trigger={<Plus size={19} />}>
                  {(close) => <>
                    <MenuItem icon={<FileText size={18} />} hint="TXT, Markdown, SRT or VTT" onClick={() => { close(); start('importScript'); }}>Import script</MenuItem>
                    <MenuItem icon={<Mic size={18} />} hint="Record or upload in the editor" onClick={() => { close(); start('audio'); }}>Add narration</MenuItem>
                    <MenuItem icon={<LayoutTemplate size={18} />} onClick={() => { close(); go('templates'); }}>Use a template</MenuItem>
                  </>}
                </Popover>
                <AvatarSelect value={draft.avatarId} onChange={(id) => patch({ avatarId: id })} className="composer-option presenter" />
                <FormatPicker value={draft.aspect} onChange={(aspect) => patch({ aspect })} className="composer-option" />
                <ScriptMode writing={writing} onChange={(useWriter) => patch({ useWriter })} className="composer-option mode" />
                {writing && <DurationPicker className="composer-option" value={seconds} onChange={(seconds) => patch({ seconds })} />}
              </div>
              <div className="composer-actions">
                {!prompt.trim() ? <button type="button" className="composer-hint" onClick={() => useSample(sample)}>Load example</button>
                  : !writing && <button type="button" className="composer-hint"
                    onClick={() => handBrief({ text: prompt.trim(), aspect: draft.aspect, seconds, avatarId: avatar?.id })}>Plan my video</button>}
                <button type="submit" className="site-btn bright" disabled={task.busy}>
                  {task.busy ? (writing && prompt.trim() ? 'Writing…' : 'Opening…') : writing && prompt.trim() ? 'Draft with AI' : 'Create video'}<ArrowRight size={18} />
                </button>
              </div>
            </div>
            {writing && prompt.trim() && <DataNote stage="script" />}
            {task.busy && <div className="pg-row"><span role="status">{progressText(task.progress, 'Preparing your project…')}</span>
              {writing && <button className="btn" type="button" onClick={task.cancel}>Cancel</button>}</div>}
            {task.warning && <Notice tone="warn">{task.warning}</Notice>}
            {task.error && <Notice tone="danger">{task.error}</Notice>}
          </form>
        </section>
        {prompt.trim() && !writing
          ? <ScriptPreview text={prompt} aspect={draft.aspect} photo={avatar?.photoAssetId} fallback={picture(sample)} />
          : <Examples index={index} onChange={setIndex} frozen={focused || importing || task.busy} onUse={task.busy ? undefined : useSample} />}
      </div>
      <StudioGuide start={start} />
    </main>
    <ImportScript open={importing} onClose={() => setImporting(false)} />
  </div>;
}

/** Public landing page at #/ with expanding rainbow mega-menu navbar, animated showcase, and a prompt box that hands over to the video agent. It may only promise what works today: docs/todo.md lists the rest. */
import type { Aspect } from '@openheygen/contracts';
import { BRAND, BrandMark } from '@openheygen/ui-theme';
import {
  ArrowLeft, ArrowRight, AudioLines, Captions, Check, Clapperboard, Cpu, EyeOff, FileCheck2,
  Globe, ImagePlus, Languages, Menu, Palette, Pause, Play, Plus, ShieldCheck, Sparkles, Terminal, UserRound, X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useApp, useCollection } from '../services.tsx';
import { ImportScript } from '../shell/import-script.tsx';
import { handBrief } from './agent/brief.ts';
import { openNew } from './common/projects.ts';
import { messageOf } from './common/use-task.ts';
import { templates } from './templates-data.ts';
import { projectFromTemplate } from './templates/build.ts';
import './landing.css';

type MegaId = 'platform' | 'use-cases' | 'developers' | 'resources';
const LENGTHS = [[15, '15s'], [30, '30s'], [60, '1m'], [120, '2m']] as const;

const SHOWCASE = [
  {
    id: 'presenter-loft',
    image: './showcase/hero-studio.jpg',
    aspect: '16:9' as Aspect,
    category: 'Presenter',
    label: 'Studio keynote',
    prompt: 'Founder keynote: welcome viewers to our open-source presenter video studio in 30 seconds.',
    templateId: 'quick-update',
  },
  {
    id: 'commercial-ad',
    image: './showcase/hero-commercial.jpg',
    aspect: '16:9' as Aspect,
    category: 'Marketing',
    label: 'Cinematic product ad',
    prompt: 'Product launch: showcase our minimalist studio hardware with crisp voiceover and captions.',
    templateId: 'product-tour',
  },
  {
    id: 'ocean-doc',
    image: './showcase/hero-ocean.jpg',
    aspect: '16:9' as Aspect,
    category: 'Storytelling',
    label: 'Visual explainer',
    prompt: 'Short explainer: narrate a deep-sea exploration story with word-highlighted subtitles.',
    templateId: 'short-lesson',
  },
  {
    id: 'avatar-office',
    image: './showcase/avatar-presenter.jpg',
    aspect: '16:9' as Aspect,
    category: 'Photo Avatar',
    label: 'Team onboarding',
    prompt: 'Welcome aboard: greet a new teammate and walk through their first week in 45 seconds.',
    templateId: 'welcome-aboard',
  },
  {
    id: 'cinema-models',
    image: './showcase/model-cinema.jpg',
    aspect: '16:9' as Aspect,
    category: 'Reporting',
    label: 'Quarterly recap',
    prompt: 'Quarterly recap: highlight key milestones with bold title cards.',
    templateId: 'results-recap',
  },
] as const;

const WORKFLOWS = [
  {
    num: '01', label: 'AI Studio', title: 'Direct every scene on a live canvas',
    desc: 'Write scripts scene by scene, place text, shapes and pictures, add background music that steps back while someone speaks, and preview in real time.',
    bullets: ['Nine working panels: avatar, brand, AI tools, media, elements, music, captions, templates and layers', 'Shared canvas renderer keeps preview, thumbnails, and export identical', 'Each scene keeps its own take, so changing one never charges you for the others', 'Full undo/redo history that never discards paid takes'],
    image: './showcase/hero-studio.jpg', href: '#/home', cta: 'Open AI Studio',
  },
  {
    num: '02', label: 'Video Agent', title: 'Turn a rough brief into a multi-scene storyboard',
    desc: 'Pick a style, length, shape and presenter. Review and tweak every scene before opening AI Studio.',
    bullets: ['Explainer, product launch, training, and social short presets', 'Writes the scenes with your script source, or divides your own text without one', 'Edit, reorder, or expand scenes before generating any media', 'Opens in AI Studio with one click'],
    image: './showcase/hero-commercial.jpg', href: '#/agent', cta: 'Try Video Agent',
  },
  {
    num: '03', label: 'Photo Avatars', title: 'Animate any consented portrait photo',
    desc: 'Add one clear photo of yourself, a consenting teammate, or a synthetic character and turn it into a reusable presenter.',
    bullets: ['Location and camera details removed in your browser', 'Permission has to be confirmed before a face is animated', 'Full-frame, close-up, and circular cut-out framing controls', 'Works with a still photo, a hosted service or a plugin you add to the local runner'],
    image: './showcase/avatar-presenter.jpg', href: '#/avatars', cta: 'Create an avatar',
  },
  {
    num: '04', label: 'Voices & Audio', title: 'Generate speech or record your own voice',
    desc: 'Browse the voices of your chosen source and hear samples, or upload and record your own voice in the studio.',
    bullets: ['Record with your microphone in the studio', 'Permission of the speaker is asked for every recording', 'Long recordings are divided at quiet moments', 'Background music repeats and gets quieter under speech'],
    image: './showcase/model-cinema.jpg', href: '#/voices', cta: 'Browse voices',
  },
  {
    num: '05', label: 'Video Translate', title: 'Translate projects with side-by-side proofreading',
    desc: 'Duplicate any project into another language, proofread every scene side by side, and generate it again without losing your layout.',
    bullets: ['Side-by-side original and translated script editor', 'Preserves avatars, elements, brand kits, and caption styling', 'Old voices and takes are left out, so nothing plays in the wrong language', 'Download SRT subtitles for every copy'],
    image: './showcase/hero-ocean.jpg', href: '#/translate', cta: 'Open Translate',
  },
] as const;

const CREATOR_TOOLS = [
  { icon: Sparkles, title: 'Text to Video', desc: 'Turn an idea or a full script into a storyboard, then open it in the studio.', href: '#/agent' },
  { icon: ImagePlus, title: 'Photo to Video', desc: 'Turn a single portrait into a speaking presenter with your chosen animation source.', href: '#/avatars?new=video' },
  { icon: AudioLines, title: 'Audio to Video', desc: 'Upload a recording or use your microphone right in the browser.', href: '#/home' },
  { icon: Captions, title: 'Captions', desc: '7 caption styles that highlight each word, and subtitles as an SRT file.', href: '#/templates' },
  { icon: Palette, title: 'Brand Kits', desc: 'Save your colours and logo once and reach them from every project.', href: '#/brand' },
  { icon: Languages, title: 'Video Translation', desc: 'Translate the script of a project and proofread it before you generate.', href: '#/translate' },
] as const;

export default function Landing() {
  const { store, providers, toast } = useApp();
  const avatars = useCollection('avatars') ?? [];
  const [prompt, setPrompt] = useState('');
  const [avatarId, setAvatarId] = useState('');
  const [aspect, setAspect] = useState<Aspect>('16:9');
  const [seconds, setSeconds] = useState(30);
  const [importing, setImporting] = useState(false);
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [avatarPaused, setAvatarPaused] = useState(false);
  const [way, setWay] = useState(0);
  const [mega, setMega] = useState<MegaId | null>(null);
  const [mobMenu, setMobMenu] = useState(false);

  useEffect(() => { document.title = `${BRAND.name}: Open-Source AI Video Studio`; }, []);
  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setSlide((s) => (s + 1) % SHOWCASE.length), 6500);
    return () => clearInterval(t);
  }, [paused]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setMega(null); setMobMenu(false); } };
    addEventListener('keydown', onKey);
    return () => removeEventListener('keydown', onKey);
  }, []);

  const prevIdx = (slide - 1 + SHOWCASE.length) % SHOWCASE.length;
  const nextIdx = (slide + 1) % SHOWCASE.length;
  const activeSlide = SHOWCASE[slide]!;
  const activeWay = WORKFLOWS[way]!;

  const openShowcaseTemplate = (templateId: string) => {
    const found = templates.find((t) => t.id === templateId) ?? templates[0]!;
    openNew(store, projectFromTemplate(found, avatarId || null)).catch((e: unknown) => toast(messageOf(e)));
  };

  const scrollToSection = (id: string) => {
    setMega(null);
    setMobMenu(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const repoHref = (subpath = '') => (BRAND.repoUrl ? `${BRAND.repoUrl}${subpath}` : '#/settings');

  return <div className={`hg-page ${paused ? 'hg-paused' : ''}`}>
    <div className="hg-hero-bg">
      <div className="hg-nav-wrap" onMouseLeave={() => setMega(null)}>
        <header className={`hg-nav-shell ${mega || mobMenu ? 'open' : ''}`}>
          <div className="hg-nav">
            <a className="hg-logo" href="#/"><BrandMark size={26} /><span>{BRAND.name}</span></a>
            <i className="hg-nav-div" aria-hidden="true" />
            <nav className="hg-nav-links" aria-label="Primary">
              {([['platform', 'Platform'], ['use-cases', 'Use cases'], ['developers', 'Developers'], ['resources', 'Resources']] as const).map(([id, label]) => (
                <button key={id} type="button" className="hg-nav-btn" aria-expanded={mega === id}
                  onMouseEnter={() => setMega(id)} onClick={() => setMega((m) => (m === id ? null : id))}>
                  {label}
                </button>
              ))}
              <a className="hg-nav-btn" href="#hg-engine" onClick={(e) => { e.preventDefault(); scrollToSection('hg-engine'); }}>Local Runner</a>
              <a className="hg-nav-btn" href="#/templates">Templates</a>
              <a className="hg-nav-btn" href="#/settings">AI Sources</a>
            </nav>
            <div className="hg-nav-actions">
              <a className="hg-lang" href="#/translate"><Globe size={15} aria-hidden="true" />Translate</a>
              {BRAND.repoUrl ? <a className="hg-btn-soft" href={BRAND.repoUrl} target="_blank" rel="noreferrer">GitHub</a> : null}
              <a className="hg-btn-cyan" href="#/home">Open Studio <ArrowRight size={15} /></a>
              <button type="button" className="hg-mob-toggle" aria-label={mobMenu ? 'Close menu' : 'Open menu'} aria-expanded={mobMenu} onClick={() => setMobMenu((v) => !v)}>
                {mobMenu ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>

          {mega === 'platform' ? <div className="hg-mega" role="region" aria-label="Platform menu">
            <div className="hg-mega-cols">
              <div className="hg-mega-col">
                <div className="hg-mega-head">Products</div>
                <div className="hg-mega-list">
                  <a className="hg-mega-item" href="#/agent" onClick={() => setMega(null)}><b>Video Agent</b><small>Multi-scene storyboards from prompts</small></a>
                  <a className="hg-mega-item" href="#/translate" onClick={() => setMega(null)}><b>Video Translate</b><small>Translate scripts with side-by-side review</small></a>
                  <a className="hg-mega-item" href="#/avatars" onClick={() => setMega(null)}><b>Consent &amp; Identity</b><small>Photo and recording permission gates</small></a>
                  <button type="button" className="hg-mega-item" onClick={() => scrollToSection('hg-engine')}><b>Local Runner</b><small>Private CLI and HTTP model plugins</small></button>
                  <a className="hg-mega-item" href="#/home" onClick={() => setMega(null)}><b>AI Studio</b><small>Edit scenes, layers, music, and captions</small></a>
                  <a className="hg-mega-item" href="#/videos" onClick={() => setMega(null)}><b>Exported Videos</b><small>MP4 or WebM, depending on your browser</small></a>
                </div>
              </div>

              <div className="hg-mega-col">
                <div className="hg-mega-head">Stages &amp; Models</div>
                <div className="hg-mega-list">
                  <a className="hg-mega-item" href="#/settings?stage=talking-photo" onClick={() => setMega(null)}><b>Talking Photo</b><small>480p and 720p face animation providers</small></a>
                  <a className="hg-mega-item" href="#/settings?stage=voice" onClick={() => setMega(null)}><b>Voice Synthesis</b><small>Voices from a service or your own computer</small></a>
                  <a className="hg-mega-item" href="#/settings?stage=script" onClick={() => setMega(null)}><b>Script &amp; Translate</b><small>Scene writing with a service or your own address</small></a>
                  <a className="hg-mega-item" href="#/settings?stage=image" onClick={() => setMega(null)}><b>Pictures</b><small>Backgrounds and pictures for your scenes</small></a>
                </div>
              </div>

              <div className="hg-mega-col">
                <div className="hg-mega-head">Create</div>
                <div className="hg-mega-list two">
                  <a className="hg-mega-item" href="#/agent" onClick={() => setMega(null)}><b>AI Video Generator</b><small>Turn scripts into captioned videos</small></a>
                  <a className="hg-mega-item" href="#/avatars?new=video" onClick={() => setMega(null)}><b>Photo Avatar</b><small>Animate any consented portrait photo</small></a>
                  <a className="hg-mega-item" href="#/agent" onClick={() => setMega(null)}><b>Text to Video</b><small>Draft scenes from a brief or outline</small></a>
                  <a className="hg-mega-item" href="#/voices" onClick={() => setMega(null)}><b>Voice Studio</b><small>Hear the voices of your source</small></a>
                  <a className="hg-mega-item" href="#/home" onClick={() => setMega(null)}><b>Audio to Video</b><small>Upload a recording or use your microphone</small></a>
                  <a className="hg-mega-item" href="#/templates" onClick={() => setMega(null)}><b>Templates</b><small>8 landscape, portrait, and square layouts</small></a>
                  <a className="hg-mega-item" href="#/brand" onClick={() => setMega(null)}><b>Brand Kits</b><small>Your colours and logo, one click away</small></a>
                  <button type="button" className="hg-mega-item" onClick={() => { setMega(null); setImporting(true); }}><b>Import Script</b><small>Open .txt, .md, .srt, or .vtt files</small></button>
                </div>
              </div>
            </div>
            <a className="hg-mega-foot" href="#/home" onClick={() => setMega(null)}>
              <span className="hg-mega-pill"><i aria-hidden="true" />Open Source</span>
              <b>Meet {BRAND.name} Studio</b>
              <span>Run directly in your browser with BYOK or connect your local runner with zero markup.</span>
            </a>
          </div> : null}

          {mega === 'use-cases' ? <div className="hg-mega" role="region" aria-label="Use cases menu">
            <div className="hg-mega-cols cols-3">
              <div className="hg-mega-col">
                <div className="hg-mega-head">Marketing &amp; Growth</div>
                <div className="hg-mega-list">
                  <button type="button" className="hg-mega-item" onClick={() => { setMega(null); openShowcaseTemplate('product-tour'); }}><b>Product Tours</b><small>Walk through launches with title cards</small></button>
                  <button type="button" className="hg-mega-item" onClick={() => { setMega(null); openShowcaseTemplate('vertical-tip'); }}><b>Social Shorts (9:16)</b><small>Tall videos with captions</small></button>
                  <button type="button" className="hg-mega-item" onClick={() => { setMega(null); openShowcaseTemplate('event-invite'); }}><b>Event Invites</b><small>Square announcements ready to share</small></button>
                </div>
              </div>
              <div className="hg-mega-col">
                <div className="hg-mega-head">Teams &amp; Training</div>
                <div className="hg-mega-list">
                  <button type="button" className="hg-mega-item" onClick={() => { setMega(null); openShowcaseTemplate('welcome-aboard'); }}><b>Employee Onboarding</b><small>Greet new people and explain their first days</small></button>
                  <button type="button" className="hg-mega-item" onClick={() => { setMega(null); openShowcaseTemplate('short-lesson'); }}><b>Micro-Learning</b><small>Structured step-by-step explainer lessons</small></button>
                  <button type="button" className="hg-mega-item" onClick={() => { setMega(null); openShowcaseTemplate('quick-update'); }}><b>Weekly Updates</b><small>Fast status recaps without studio gear</small></button>
                </div>
              </div>
              <div className="hg-mega-col">
                <div className="hg-mega-head">Global &amp; Private</div>
                <div className="hg-mega-list">
                  <a className="hg-mega-item" href="#/translate" onClick={() => setMega(null)}><b>Multilingual Copies</b><small>Translate and proofread scripts cleanly</small></a>
                  <a className="hg-mega-item" href="#/settings" onClick={() => setMega(null)}><b>Local-First Privacy</b><small>Projects and media are kept in your browser</small></a>
                  <a className="hg-mega-item" href="#/projects" onClick={() => setMega(null)}><b>Portable Backups</b><small>Save a project as a file and open it elsewhere</small></a>
                </div>
              </div>
            </div>
          </div> : null}

          {mega === 'developers' ? <div className="hg-mega" role="region" aria-label="Developers menu">
            <div className="hg-mega-cols cols-2">
              <div className="hg-mega-col">
                <div className="hg-mega-head">Architecture &amp; Contracts</div>
                <div className="hg-mega-list">
                  <a className="hg-mega-item" href={repoHref('/blob/main/ARCHITECTURE.md')} target="_blank" rel="noreferrer"><b>Modular Architecture (L0 to L4)</b><small>Provider-neutral contracts and automated boundaries</small></a>
                  <a className="hg-mega-item" href={repoHref('/blob/main/docs/architecture/stages-and-providers.md')} target="_blank" rel="noreferrer"><b>Stage &amp; Provider Matrix</b><small>Compare adapters, limits, and browser CORS status</small></a>
                  <a className="hg-mega-item" href={repoHref('/blob/main/docs/architecture/safety-and-licences.md')} target="_blank" rel="noreferrer"><b>Open Model Licence Audit</b><small>Commercial clearance and dependency traps</small></a>
                </div>
              </div>
              <div className="hg-mega-col">
                <div className="hg-mega-head">Local Runner &amp; Plugins</div>
                <div className="hg-mega-list">
                  <a className="hg-mega-item" href={repoHref('/blob/main/apps/runner/README.md')} target="_blank" rel="noreferrer"><b>Local Runner (Node 22.18 or later)</b><small>Nothing to install, open only to your own computer</small></a>
                  <button type="button" className="hg-mega-item" onClick={() => scrollToSection('hg-engine')}><b>Plugin Contract (plugin.json)</b><small>Connect your own voice or animation model</small></button>
                  <a className="hg-mega-item" href={repoHref()} target="_blank" rel="noreferrer"><b>GitHub Repository</b><small>Apache-2.0 source, tests, and CI workflows</small></a>
                </div>
              </div>
            </div>
          </div> : null}

          {mega === 'resources' ? <div className="hg-mega" role="region" aria-label="Resources menu">
            <div className="hg-mega-cols cols-2">
              <div className="hg-mega-col">
                <div className="hg-mega-head">Getting Started</div>
                <div className="hg-mega-list">
                  <a className="hg-mega-item" href="#/settings" onClick={() => setMega(null)}><b>Connect AI Sources</b><small>Set up keys or local runner per stage</small></a>
                  <a className="hg-mega-item" href="#/templates" onClick={() => setMega(null)}><b>Templates Gallery</b><small>8 original starter layouts ready to customize</small></a>
                  <a className="hg-mega-item" href="#/avatars" onClick={() => setMega(null)}><b>Photo Guidelines</b><small>How to pick clear photos that animate cleanly</small></a>
                </div>
              </div>
              <div className="hg-mega-col">
                <div className="hg-mega-head">Trust &amp; Portability</div>
                <div className="hg-mega-list">
                  <a className="hg-mega-item" href={repoHref('/blob/main/docs/architecture/data-and-deletion.md')} target="_blank" rel="noreferrer"><b>Data &amp; Deletion Spec</b><small>Browser IndexedDB storage and consent stripping</small></a>
                  <a className="hg-mega-item" href={repoHref('/blob/main/docs/architecture/pages-and-runner.md')} target="_blank" rel="noreferrer"><b>GitHub Pages vs Runner</b><small>Browser codecs, session keys, and hardware profiles</small></a>
                  <a className="hg-mega-item" href="#/apps" onClick={() => setMega(null)}><b>Apps Hub</b><small>What works today and what is still open to build</small></a>
                </div>
              </div>
            </div>
          </div> : null}

          {mobMenu ? <div className="hg-mob-menu">
            <div className="hg-mob-grid">
              <a href="#/home" onClick={() => setMobMenu(false)}>AI Studio</a>
              <a href="#/agent" onClick={() => setMobMenu(false)}>Video Agent</a>
              <a href="#/avatars" onClick={() => setMobMenu(false)}>Avatars</a>
              <a href="#/voices" onClick={() => setMobMenu(false)}>Voices</a>
              <a href="#/templates" onClick={() => setMobMenu(false)}>Templates</a>
              <a href="#/brand" onClick={() => setMobMenu(false)}>Brand</a>
              <a href="#/translate" onClick={() => setMobMenu(false)}>Translate</a>
              <a href="#/settings" onClick={() => setMobMenu(false)}>AI Sources</a>
            </div>
            {BRAND.repoUrl ? <a className="hg-btn-soft" href={BRAND.repoUrl} target="_blank" rel="noreferrer">View on GitHub</a> : null}
          </div> : null}
        </header>
      </div>

      <div className="hg-banner">
        Introducing {BRAND.name} Studio.
        <a href="#/settings">Bring your own API keys or run local plugins on your own machine with zero markup.</a>
      </div>

      <section className="hg-hero">
        <h1>If you can script it, you can make it</h1>
        <p className="hg-hero-sub">Create presenter videos with the voice and talking-photo source you choose, live scene editing, captions, and local runner plugins. Open source and ready in your browser.</p>

        <form className="hg-composer" onSubmit={(e) => { e.preventDefault(); handBrief({ text: prompt.trim() || activeSlide.prompt, aspect, seconds, avatarId: avatarId || null }); }}>
          <label className="sr-only" htmlFor="hg-hero-prompt">Describe your video or paste a script</label>
          <textarea id="hg-hero-prompt" rows={3} maxLength={20_000} value={prompt} onChange={(e) => setPrompt(e.target.value)}
            placeholder={activeSlide.prompt}
            onKeyDown={(e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); e.currentTarget.form?.requestSubmit(); } }} />

          <div className="hg-composer-bar">
            <button type="button" className="hg-pill-btn hg-pill-circle" aria-label="Import script file" title="Import script (.txt, .md, .srt, .vtt)" onClick={() => setImporting(true)}>
              <Plus size={16} />
            </button>
            <label className="hg-pill-select">
              <UserRound size={14} aria-hidden="true" />
              <span className="sr-only">Avatar</span>
              <select value={avatarId} onChange={(e) => setAvatarId(e.target.value)}>
                <option value="">Avatar</option>
                {avatars.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </select>
            </label>
            <label className="hg-pill-select">
              <Clapperboard size={14} aria-hidden="true" />
              <span className="sr-only">Aspect ratio</span>
              <select value={aspect} onChange={(e) => setAspect(e.target.value as Aspect)}>
                <option value="16:9">16:9</option>
                <option value="9:16">9:16</option>
                <option value="1:1">1:1</option>
              </select>
            </label>
            <label className="hg-pill-select">
              <Sparkles size={14} aria-hidden="true" />
              <span className="sr-only">Duration</span>
              <select value={seconds} onChange={(e) => setSeconds(Number(e.target.value))}>
                {LENGTHS.map(([val, lbl]) => <option key={val} value={val}>{lbl}</option>)}
              </select>
            </label>

            <div className="hg-composer-right">
              <a className="hg-connect-pill" href="#/settings">
                <span className="hg-dots" aria-hidden="true">
                  <i style={{ background: '#00c3ff' }} />
                  <i style={{ background: '#6d4aff' }} />
                  <i style={{ background: '#10b981' }} />
                </span>
                Connect AI sources
              </a>
              <button type="submit" className="hg-btn-cyan">Plan my video <ArrowRight size={15} aria-hidden="true" /></button>
            </div>
          </div>
        </form>
      </section>

      <div className="hg-carousel-wrap" aria-label="Interactive showcase">
        <div className="hg-carousel-track">
          <button type="button" className="hg-slide side" aria-label={`Show ${SHOWCASE[prevIdx]!.label}`} onClick={() => setSlide(prevIdx)}>
            <img className="hg-slide-media" src={SHOWCASE[prevIdx]!.image} alt="" loading="eager" />
            <span className="hg-slide-aspect">{SHOWCASE[prevIdx]!.aspect}</span>
          </button>

          <div className="hg-slide main" role="group" aria-label={activeSlide.label}>
            <img key={activeSlide.id} className="hg-slide-media hg-motion" src={activeSlide.image} alt={`${activeSlide.category}: ${activeSlide.label}`} />
            <span className="hg-slide-aspect">{activeSlide.aspect}</span>
            <div className="hg-slide-foot">
              <span className="hg-slide-meta"><i aria-hidden="true" /><span>{activeSlide.category} · {activeSlide.label}</span></span>
              <div className="hg-slide-right">
                <button type="button" className="hg-slide-cta" style={{ border: 0 }} onClick={() => openShowcaseTemplate(activeSlide.templateId)}>
                  Use in Studio <ArrowRight size={13} />
                </button>
                <button type="button" className="hg-glass-ico" aria-label={paused ? 'Play showcase motion' : 'Pause showcase motion'} onClick={() => setPaused((p) => !p)}>
                  {paused ? <Play size={14} /> : <Pause size={14} />}
                </button>
              </div>
            </div>
          </div>

          <button type="button" className="hg-slide side" aria-label={`Show ${SHOWCASE[nextIdx]!.label}`} onClick={() => setSlide(nextIdx)}>
            <img className="hg-slide-media" src={SHOWCASE[nextIdx]!.image} alt="" loading="eager" />
            <span className="hg-slide-aspect">{SHOWCASE[nextIdx]!.aspect}</span>
          </button>
        </div>

        <div className="hg-carousel-nav">
          <button type="button" className="hg-arrow-btn" aria-label="Previous showcase" onClick={() => setSlide(prevIdx)}><ArrowLeft size={16} /></button>
          <div className="hg-pager" role="group" aria-label="Showcase slides">
            {SHOWCASE.map((s, i) => (
              <button key={s.id} type="button" aria-label={s.label} aria-current={i === slide ? 'true' : undefined} onClick={() => setSlide(i)} />
            ))}
          </div>
          <button type="button" className="hg-arrow-btn" aria-label="Next showcase" onClick={() => setSlide(nextIdx)}><ArrowRight size={16} /></button>
          <button type="button" className="hg-arrow-btn" aria-label={paused ? 'Resume auto-play' : 'Pause auto-play'} onClick={() => setPaused((p) => !p)}>
            {paused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </div>
        <p className="hg-carousel-note">Example pictures. Each one opens a starter template in the studio.</p>
      </div>
    </div>

    <section className="hg-proof" aria-label="Platform highlights">
      <div className="hg-proof-stats">
        <span className="hg-proof-stat"><Check size={16} />Apache-2.0 Open Source</span>
        <i className="hg-proof-sep" aria-hidden="true" />
        <span className="hg-proof-stat"><Cpu size={16} />Browser + Local Node Runner</span>
        <i className="hg-proof-sep" aria-hidden="true" />
        <span className="hg-proof-stat"><ShieldCheck size={16} />Zero Markup · Bring Your Own Keys</span>
      </div>
      <div className="hg-adapters" aria-label="Supported adapters">
        {providers.map((p) => <span key={p.manifest.id}>{p.manifest.name}</span>)}
      </div>
    </section>

    <section id="hg-engine" className="hg-dark-outer">
      <div className="hg-dark">
        <h2>Give your workflow a studio custom-built for open video</h2>
        <p className="hg-dark-sub">Choose a different source for voice, talking photo, script, translation and pictures. Run it from a static page or through the private local runner.</p>
        <a className="hg-btn-white" href="#/home">Launch {BRAND.name} Studio <ArrowRight size={16} /></a>
        <p className="hg-dark-note">Bring your own API keys or local model plugins. Zero markup, and never a source you did not choose.</p>

        <div className="hg-circuit">
          <div className="hg-hub">
            {BRAND.name} Engine
            <span>Modular Contracts · L0 to L4</span>
          </div>
          <div className="hg-wires" aria-hidden="true" />

          <div className="hg-bento-3">
            <div className="hg-dark-box">
              <h3><i>01</i> Your sources</h3>
              <p>Pick a different provider for voice, talking photo, script, translation, and backgrounds.</p>
              <ul className="hg-mini-list">
                {providers.slice(0, 5).map((p, i) => (
                  <li key={p.manifest.id} className={i === 1 ? 'hi' : undefined}>
                    <span>{p.manifest.name}</span>
                    <small>{p.manifest.location}</small>
                  </li>
                ))}
              </ul>
            </div>

            <div className="hg-dark-box">
              <h3><i>02</i> Your workspace</h3>
              <p>Projects, avatars, brand kits and finished takes stay in your browser. Save a project as a file to keep a copy.</p>
              <ul className="hg-mini-list">
                <li><span>projects / scenes</span><small>Autosaved + undo</small></li>
                <li><span>avatars / consent</span><small>Attested locally</small></li>
                <li><span>brand-kits</span><small>Colours &amp; logos</small></li>
                <li><span>voice &amp; face takes</span><small>Reused until you edit</small></li>
              </ul>
            </div>

            <div className="hg-dark-box">
              <h3><i>03</i> Local runner plugins</h3>
              <p>Drop a folder with <code>plugin.json</code> into <code>apps/runner/plugins.local</code> for private CLI or HTTP models.</p>
              <div className="hg-code-box">
                <div><b>$</b> npm run local</div>
                <div>Loopback: http://127.0.0.1:7717</div>
                <div>Auth: Bearer 0600 token</div>
                <div>GPU queue: serial per job</div>
                <div>Stages: voice, talking-photo</div>
              </div>
              <a className="hg-btn-soft" style={{ marginTop: 4 }} href="#/settings">Configure AI sources <ArrowRight size={14} /></a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="hg-aurora-sec">
      <div className="hg-sec-in">
        <span className="hg-tag-cyan"><Sparkles size={13} />Open-source presenters</span>
        <h2>Photo avatars, powered by your choice of model</h2>
        <p className="hg-sec-sub">Upload one clear portrait, confirm permission, and animate it in 480p or 720p with a hosted service or a model on your own computer. No model comes with the app.</p>
        <div className="hg-sec-actions">
          <a className="hg-btn-cyan hg-lg" href="#/avatars?new=video">Create your avatar <ArrowRight size={16} /></a>
          <a className="hg-text-link" href="#/avatars">How avatars work <ArrowRight size={16} /></a>
        </div>

        <div className={`hg-avatar-stage ${avatarPaused ? 'hg-paused' : ''}`}>
          <img className="hg-slide-media hg-motion" src="./showcase/avatar-presenter.jpg" alt="Example: a presenter in an office" />
          <span className="hg-avatar-badge"><i aria-hidden="true" />Example picture</span>
          <div className="hg-avatar-ctrls">
            <button type="button" className="hg-glass-ico" aria-label={avatarPaused ? 'Play preview motion' : 'Pause preview motion'} onClick={() => setAvatarPaused((p) => !p)}>
              {avatarPaused ? <Play size={14} /> : <Pause size={14} />}
            </button>
          </div>
          <div className="hg-avatar-caption">Your script becomes a <b>captioned presenter video</b>.</div>
        </div>
      </div>
    </section>

    <section id="hg-models" className="hg-plain-sec">
      <div className="hg-sec-in">
        <h2>Your choice of video model, in one place</h2>
        <p className="hg-sec-sub">Never locked into a single provider. Choose a source for each step, and see what is sent and what it may cost before anything runs.</p>
        <div className="hg-models-split">
          <a className="hg-model-card" href="#/settings?stage=talking-photo">
            <img src="./showcase/model-cinema.jpg" alt="" />
            <div className="hg-model-body">
              <span className="hg-tag-cyan" style={{ justifySelf: 'start' }}>Modular Adapters</span>
              <h3>Bring Your Own Keys</h3>
              <p>Connect hosted talking-photo, voice, script and picture services from your browser. Costs are estimated first where the service has a known price, and nothing is added on top.</p>
            </div>
          </a>
          <a className="hg-model-card" href="#/settings?stage=voice">
            <img src="./showcase/hero-studio.jpg" alt="" />
            <div className="hg-model-body">
              <span className="hg-tag-cyan" style={{ justifySelf: 'start' }}>Private Loopback</span>
              <h3>Local Model Runner</h3>
              <p>Run voice and talking-photo plugins on your own hardware through a small program that only your own computer can reach. You bring the models.</p>
            </div>
          </a>
        </div>
      </div>
    </section>

    <section className="hg-aurora-sec">
      <div className="hg-sec-in">
        <h2>Every way to make a video</h2>
        <p className="hg-sec-sub">Start from a prompt, a template, a portrait photo, or a voice recording. Everything opens in the same studio.</p>

        <div className="hg-ways">
          <div className="hg-ways-tabs" role="group" aria-label="Creation workflows">
            {WORKFLOWS.map((w, i) => (
              <button key={w.num} type="button" className="hg-way-tab" aria-pressed={way === i} onClick={() => setWay(i)}>
                <i>{w.num}</i><span>{w.label}</span>
              </button>
            ))}
          </div>

          <div className="hg-way-view">
            <div className="hg-way-copy">
              <h3>{activeWay.title}</h3>
              <p className="muted" style={{ fontSize: 15 }}>{activeWay.desc}</p>
              <ul className="hg-way-bullets">
                {activeWay.bullets.map((b) => <li key={b}><Check size={16} /><span>{b}</span></li>)}
              </ul>
              <div style={{ marginTop: 6 }}>
                <a className="hg-btn-cyan" href={activeWay.href}>{activeWay.cta} <ArrowRight size={15} /></a>
              </div>
            </div>
            <div className="hg-way-preview">
              <img src={activeWay.image} alt={activeWay.label} />
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="hg-plain-sec">
      <div className="hg-sec-in">
        <h2>Powerful AI tools for any creator</h2>
        <p className="hg-sec-sub">These work today, without creating an account. Some need an AI source you choose. Parts that are still open say so in the app, and are <a className="hg-inline-link" href={repoHref('/blob/main/docs/todo.md')} target="_blank" rel="noreferrer">listed for contributors</a>.</p>
        <div className="hg-tools-grid">
          {CREATOR_TOOLS.map(({ icon: Icon, title, desc, href }) => (
            <a key={title} className="hg-tool-card" href={href}>
              <span className="hg-tool-ico" aria-hidden="true"><Icon size={20} /></span>
              <h3>{title}</h3>
              <p>{desc}</p>
            </a>
          ))}
        </div>
      </div>
    </section>

    <section className="hg-aurora-sec">
      <div className="hg-sec-in">
        <span className="hg-tag-cyan"><ShieldCheck size={13} />Safety by design</span>
        <h2>Your likeness, protected</h2>
        <p className="hg-sec-sub">Permission checks, a visible AI label, removal of photo details and protection against paying twice are on from the start.</p>
        <div className="hg-trust-grid">
          <div className="hg-trust-card">
            <span className="hg-tool-ico"><FileCheck2 size={20} /></span>
            <h3>Photo &amp; voice consent</h3>
            <p>Avatar photos and voice recordings both need confirmed permission first, and that permission is never part of a project file.</p>
          </div>
          <div className="hg-trust-card">
            <span className="hg-tool-ico"><ShieldCheck size={20} /></span>
            <h3>AI-generated label</h3>
            <p>Every project draws a clear &ldquo;AI-generated&rdquo; badge onto the preview and the exported video. It is on until you turn it off.</p>
          </div>
          <div className="hg-trust-card">
            <span className="hg-tool-ico"><EyeOff size={20} /></span>
            <h3>Photo details removed</h3>
            <p>Pictures you upload are redrawn in your browser before they are saved, so the camera and location details are gone before anything is sent.</p>
          </div>
          <div className="hg-trust-card">
            <span className="hg-tool-ico"><Terminal size={20} /></span>
            <h3>No paying twice by accident</h3>
            <p>Paid requests that were still running when the page closed are remembered, so the app asks before it sends the same thing again.</p>
          </div>
        </div>
      </div>
    </section>

    <section className="hg-closing">
      <h2>Create a video, right in your browser</h2>
      <div className="hg-sec-actions">
        <a className="hg-btn-cyan hg-lg" href="#/home">Open {BRAND.name} Studio <ArrowRight size={17} /></a>
        {BRAND.repoUrl ? <a className="hg-btn-soft" style={{ height: 48, borderRadius: 999, padding: '0 24px' }} href={BRAND.repoUrl} target="_blank" rel="noreferrer">View on GitHub</a> : null}
      </div>
    </section>

    <footer className="hg-footer">
      <div className="hg-footer-in">
        <div className="hg-footer-cols">
          <div>
            <h3>Studio</h3>
            <ul>
              <li><a href="#/home">Workspace Home</a></li>
              <li><a href="#/projects">Projects</a></li>
              <li><a href="#/agent">Video Agent</a></li>
              <li><a href="#/apps">Apps Hub</a></li>
            </ul>
          </div>
          <div>
            <h3>Assets</h3>
            <ul>
              <li><a href="#/avatars">Photo Avatars</a></li>
              <li><a href="#/voices">Voices</a></li>
              <li><a href="#/templates">Templates</a></li>
              <li><a href="#/brand">Brand Kits</a></li>
            </ul>
          </div>
          <div>
            <h3>Tools</h3>
            <ul>
              <li><a href="#/translate">Video Translate</a></li>
              <li><a href="#/videos">Exported Videos</a></li>
              <li><a href="#/settings">AI Sources</a></li>
              <li><a href="#/avatars?new=video">Photo to Video</a></li>
            </ul>
          </div>
          <div>
            <h3>Developers</h3>
            <ul>
              <li><a href={repoHref()} target={BRAND.repoUrl ? '_blank' : undefined} rel="noreferrer">GitHub Repository</a></li>
              <li><a href={repoHref('/blob/main/ARCHITECTURE.md')} target={BRAND.repoUrl ? '_blank' : undefined} rel="noreferrer">Architecture Spec</a></li>
              <li><a href={repoHref('/blob/main/apps/runner/README.md')} target={BRAND.repoUrl ? '_blank' : undefined} rel="noreferrer">Local Runner Guide</a></li>
              <li><a href={repoHref('/blob/main/docs/architecture/safety-and-licences.md')} target={BRAND.repoUrl ? '_blank' : undefined} rel="noreferrer">Model Licences</a></li>
            </ul>
          </div>
          <div>
            <h3>Open Source</h3>
            <ul>
              <li><a href={repoHref('/blob/main/LICENSE')} target={BRAND.repoUrl ? '_blank' : undefined} rel="noreferrer">Apache-2.0 License</a></li>
              <li><a href="#/settings">Where keys are kept</a></li>
              <li><a href="#/avatars">Photo permission</a></li>
              <li><a href={repoHref('/blob/main/docs/todo.md')} target="_blank" rel="noreferrer">What is left to build</a></li>
            </ul>
          </div>
        </div>
        <div className="hg-footer-bot">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9, color: '#ffffff', fontWeight: 700 }}><BrandMark size={22} /> {BRAND.name}</span>
          <span>Independent open-source project (Apache-2.0). Not affiliated with HeyGen.</span>
        </div>
      </div>
    </footer>

    <ImportScript open={importing} onClose={() => setImporting(false)} />
  </div>;
}

/** Original starting layouts. Positions are fractions of the frame, text sizes are pixels at full size. Text in [brackets] is for the user to replace. */
import type { Aspect, AvatarLayout, ShapeElement, TextElement } from '@openheygen/contracts';

type Loose<T> = Omit<T, 'id' | 'from' | 'to'> & { /** When it appears, as a fraction of the scene. */ from?: number };
export type TemplateElement = Loose<TextElement> | Loose<ShapeElement>;
export interface TemplateScene { script: string; background: string; layout: AvatarLayout; elements: TemplateElement[] }
export const TOPICS = ['Work', 'Learning', 'Marketing', 'Social'] as const;
export interface Template { id: string; name: string; summary: string; topic: (typeof TOPICS)[number]; aspect: Aspect; scenes: TemplateScene[] }

type Box = [x: number, y: number, w: number, h: number];
const text = (content: string, [x, y, w, h]: Box, size: number, color: string, more: Partial<Loose<TextElement>> = {}): TemplateElement =>
  ({ type: 'text', name: content.slice(0, 30), text: content, x, y, w, h, size, color, weight: 600, align: 'left', ...more });
const shape = (kind: ShapeElement['shape'], [x, y, w, h]: Box, color: string, from?: number): TemplateElement =>
  ({ type: 'shape', name: kind === 'line' ? 'Line' : kind === 'circle' ? 'Circle' : 'Block', shape: kind, x, y, w, h, color, ...(from === undefined ? {} : { from }) });
const avatar = (mode: AvatarLayout['mode'], x: number, y: number, scale: number, radius = 0): AvatarLayout => ({ mode, x, y, scale, radius });
const BIG = { weight: 800 } as const; const LIGHT = { weight: 400 } as const; const MID = { align: 'center' } as const;

const clay = { bg: '#f5efe3', ink: '#2b2a24', soft: '#6a6455', accent: '#c0532f' };
const dusk = { bg: '#1f1b3d', ink: '#f7f4ff', soft: '#bdb5e3', accent: '#ffb45e', card: '#322c5c' };
const board = { bg: '#1f3a31', ink: '#f4f1e2', soft: '#b9cdbf', accent: '#f1c84c' };
const peach = { bg: '#ffdfce', ink: '#46182a', soft: '#8a4256', accent: '#d8385e' };
const lagoon = { bg: '#0d4a55', ink: '#f0fbf8', soft: '#a9d6d2', accent: '#ff9f6e' };
const morning = { bg: '#e4ebff', ink: '#1a2753', soft: '#4c5a8c', accent: '#3d5be0', card: '#ffffff' };
const slate = { bg: '#262b2f', ink: '#f6f7f5', soft: '#b4bcc0', accent: '#a6e05a', card: '#353c41' };

export const templates: Template[] = [
  { id: 'quick-update', name: 'Quick update', summary: 'Share what changed and what comes next.', topic: 'Work', aspect: '16:9', scenes: [
    { script: 'Hi everyone. Here is a quick update from [team name]. It will take about a minute.', background: clay.bg, layout: avatar('circle', 0.77, 0.4, 1.2), elements: [
      shape('rect', [0, 0, 0.02, 1], clay.accent), text('This week in brief', [0.08, 0.2, 0.44, 0.32], 84, clay.ink, BIG), text('[Team name], [date]', [0.08, 0.56, 0.44, 0.08], 32, clay.soft, LIGHT)] },
    { script: 'Three things changed. First, [change one]. Second, [change two]. And third, [change three].', background: clay.bg, layout: avatar('circle', 0.83, 0.34, 0.85), elements: [
      shape('rect', [0, 0, 0.02, 1], clay.accent), text('What changed', [0.08, 0.12, 0.56, 0.13], 60, clay.ink, BIG),
      text('1.  [Change one]', [0.08, 0.32, 0.58, 0.09], 38, clay.ink, { from: 0.15 }), text('2.  [Change two]', [0.08, 0.45, 0.58, 0.09], 38, clay.ink, { from: 0.3 }), text('3.  [Change three]', [0.08, 0.58, 0.58, 0.09], 38, clay.ink, { from: 0.45 })] },
    { script: 'Next, please [one clear action] by [day]. If you have questions, reach me at [contact]. Thank you.', background: clay.accent, layout: avatar('circle', 0.77, 0.4, 1.2), elements: [
      text('Next step', [0.08, 0.17, 0.44, 0.08], 32, '#ffffff'), text('[One clear action] by [day]', [0.08, 0.27, 0.44, 0.36], 66, '#ffffff', BIG)] }] },
  { id: 'product-tour', name: 'Product tour', summary: 'Show a problem, the answer and how to start.', topic: 'Marketing', aspect: '16:9', scenes: [
    { script: 'If you have ever struggled with [problem], this is for you. Meet [product name].', background: dusk.bg, layout: avatar('full', 0.735, 0.4, 0.46, 0.12), elements: [
      shape('circle', [0.4, -0.2, 0.16, 0.2844], dusk.accent), text('Meet [product name]', [0.06, 0.2, 0.4, 0.34], 78, dusk.ink, BIG), text('[One line that says what it does]', [0.06, 0.57, 0.4, 0.13], 32, dusk.soft, LIGHT)] },
    { script: 'It helps in two ways. You can [benefit one]. And you can [benefit two], without [old hassle].', background: dusk.bg, layout: avatar('circle', 0.86, 0.3, 0.7), elements: [
      text('What it does for you', [0.06, 0.1, 0.62, 0.12], 54, dusk.ink, BIG), shape('rect', [0.06, 0.3, 0.32, 0.42], dusk.card), shape('rect', [0.06, 0.3, 0.32, 0.015], dusk.accent), text('[Benefit one]', [0.085, 0.38, 0.27, 0.3], 40, dusk.ink),
      shape('rect', [0.41, 0.3, 0.32, 0.42], dusk.card, 0.4), shape('rect', [0.41, 0.3, 0.32, 0.015], dusk.accent, 0.4), text('[Benefit two]', [0.435, 0.38, 0.27, 0.3], 40, dusk.ink, { from: 0.4 })] },
    { script: 'Ready to try it? Go to [web address] and [first step]. You can be up and running today.', background: dusk.accent, layout: avatar('full', 0.735, 0.4, 0.46, 0.12), elements: [
      text('Try it today', [0.06, 0.2, 0.4, 0.3], 84, dusk.bg, BIG), text('[web address]', [0.06, 0.55, 0.36, 0.12], 34, dusk.ink, { background: dusk.bg, ...MID })] }] },
  { id: 'short-lesson', name: 'Short lesson', summary: 'Teach one idea with a question, steps and a recap.', topic: 'Learning', aspect: '16:9', scenes: [
    { script: 'Today we answer one question. [Your question]? By the end you will be able to [skill].', background: board.bg, layout: avatar('circle', 0.2, 0.42, 1.05), elements: [
      text('Today\'s question', [0.42, 0.2, 0.5, 0.08], 30, board.accent), text('[Your question]?', [0.42, 0.3, 0.52, 0.32], 72, board.ink, BIG)] },
    { script: 'Start with [step one]. Then [step two]. Finally, [step three]. Take your time with each one.', background: board.bg, layout: avatar('circle', 0.13, 0.24, 0.55), elements: [
      text('How it works', [0.28, 0.1, 0.6, 0.12], 54, board.ink, BIG), shape('line', [0.28, 0.24, 0.64, 0.005], board.accent),
      text('[Step one]', [0.28, 0.3, 0.64, 0.1], 40, board.ink), text('[Step two]', [0.28, 0.44, 0.64, 0.1], 40, board.ink, { from: 0.3 }), text('[Step three]', [0.28, 0.58, 0.64, 0.1], 40, board.ink, { from: 0.45 })] },
    { script: 'So remember, [main idea in one sentence]. Now try it yourself with [practice task].', background: board.accent, layout: avatar('circle', 0.8, 0.42, 1.05), elements: [
      text('Remember', [0.07, 0.18, 0.5, 0.08], 30, board.bg), text('[Main idea in one sentence]', [0.07, 0.28, 0.52, 0.38], 62, board.bg, BIG)] }] },
  { id: 'vertical-tip', name: 'One quick tip', summary: 'A tall video with the presenter filling the frame.', topic: 'Social', aspect: '9:16', scenes: [
    { script: 'Here is a tip I wish I knew sooner about [topic].', background: lagoon.bg, layout: avatar('full', 0.5, 0.5, 1), elements: [
      text('One quick tip about [topic]', [0.08, 0.07, 0.84, 0.15], 60, lagoon.bg, { ...BIG, ...MID, background: '#ffffff' })] },
    { script: 'Instead of [common mistake], try [better way]. It works because [reason].', background: lagoon.bg, layout: avatar('closeup', 0.5, 0.5, 1), elements: [
      text('Not this: [common mistake]', [0.08, 0.07, 0.84, 0.08], 36, '#ffffff', { ...MID, background: '#8a2b2b' }), text('Do this: [better way]', [0.08, 0.165, 0.84, 0.08], 36, '#ffffff', { ...MID, background: '#1c6b48', from: 0.3 })] },
    { script: 'Try it today, and follow for more tips about [topic].', background: lagoon.bg, layout: avatar('circle', 0.5, 0.36, 1.3), elements: [
      text('Try it today', [0.08, 0.6, 0.84, 0.09], 76, lagoon.ink, { ...BIG, ...MID }), text('[your account name]', [0.08, 0.7, 0.84, 0.05], 36, lagoon.accent, MID)] }] },
  { id: 'three-reasons', name: 'Three reasons', summary: 'A tall countdown list with one point per scene.', topic: 'Social', aspect: '9:16', scenes: [
    { script: 'Here are three reasons to [do something]. The last one matters most.', background: peach.bg, layout: avatar('circle', 0.5, 0.6, 1.25), elements: [
      text('3 reasons to', [0.08, 0.09, 0.84, 0.06], 48, peach.accent, MID), text('[do something]', [0.08, 0.16, 0.84, 0.2], 88, peach.ink, { ...BIG, ...MID })] },
    ...(['one', 'two', 'three'] as const).map((n, i): TemplateScene => ({ script: `Number ${n}. [Reason ${n}], which means [what it gives the viewer].`, background: i % 2 ? peach.bg : '#fff4ec', layout: avatar('circle', 0.5, 0.62, 1.1), elements: [
      shape('circle', [0.36, 0.07, 0.28, 0.1575], peach.accent), text(String(i + 1), [0.36, 0.0925, 0.28, 0.12], 120, '#ffffff', { ...BIG, ...MID }), text(`[Reason ${n}]`, [0.08, 0.26, 0.84, 0.15], 58, peach.ink, { ...BIG, ...MID })] })),
    { script: 'Which one surprised you? Tell me in the comments.', background: peach.accent, layout: avatar('circle', 0.5, 0.6, 1.25), elements: [text('Which one surprised you?', [0.08, 0.1, 0.84, 0.22], 80, '#ffffff', { ...BIG, ...MID })] }] },
  { id: 'event-invite', name: 'Event invite', summary: 'A square post with the what, when and where.', topic: 'Marketing', aspect: '1:1', scenes: [
    { script: 'You are invited to [event name]. We would love to see you there.', background: lagoon.bg, layout: avatar('circle', 0.5, 0.3, 0.8), elements: [
      shape('rect', [0, 0, 1, 0.025], lagoon.accent), text('You are invited', [0.08, 0.55, 0.84, 0.06], 36, lagoon.accent, MID), text('[Event name]', [0.08, 0.61, 0.84, 0.155], 72, lagoon.ink, { ...BIG, ...MID })] },
    { script: 'Join us on [date] at [time], at [place]. Save your spot at [web address].', background: lagoon.ink, layout: avatar('circle', 0.79, 0.24, 0.55), elements: [
      text('Save the date', [0.07, 0.12, 0.5, 0.2], 64, lagoon.bg, BIG), shape('line', [0.07, 0.4, 0.86, 0.006], lagoon.accent),
      text('When: [date], [time]', [0.07, 0.45, 0.86, 0.08], 42, lagoon.bg), text('Where: [place]', [0.07, 0.55, 0.86, 0.08], 42, lagoon.bg, { from: 0.25 }), text('Sign up: [web address]', [0.07, 0.65, 0.86, 0.08], 42, lagoon.bg, { from: 0.45 })] }] },
  { id: 'welcome-aboard', name: 'Welcome aboard', summary: 'Greet someone new and explain their first days.', topic: 'Work', aspect: '16:9', scenes: [
    { script: 'Welcome to [company name]. I am [your name], and I am glad you are here.', background: morning.bg, layout: avatar('full', 0.25, 0.5, 1, 0), elements: [
      shape('rect', [0.52, 0, 0.48, 1], morning.card), text('Welcome to [company name]', [0.57, 0.18, 0.38, 0.38], 68, morning.ink, BIG), text('[Your name], [your role]', [0.57, 0.6, 0.38, 0.08], 30, morning.soft, LIGHT)] },
    { script: 'On your first day, [first task]. During the first week, [second task]. By the end of the month, you will [goal].', background: morning.bg, layout: avatar('circle', 0.87, 0.24, 0.55), elements: [
      text('Your first month', [0.06, 0.1, 0.6, 0.12], 56, morning.ink, BIG),
      ...([['Day 1', '[First task]'], ['Week 1', '[Second task]'], ['Month 1', '[Goal]']] as const).flatMap(([when, what], i) => { const y = 0.29 + i * 0.155; const from = i * 0.22; return [
        shape('rect', [0.06, y, 0.68, 0.13], morning.card, from), text(when, [0.085, y + 0.035, 0.15, 0.07], 32, morning.accent, { from }), text(what, [0.25, y + 0.035, 0.47, 0.07], 32, morning.ink, { from })]; })] },
    { script: 'If you need anything, ask [contact name]. We are happy to have you with us.', background: morning.accent, layout: avatar('circle', 0.24, 0.4, 1.15), elements: [
      text('Questions?', [0.48, 0.2, 0.46, 0.16], 78, '#ffffff', BIG), text('Ask [contact name] at [contact]', [0.48, 0.4, 0.46, 0.2], 38, '#ffffff')] }] },
  { id: 'results-recap', name: 'Results recap', summary: 'Present two figures and what they mean.', topic: 'Work', aspect: '16:9', scenes: [
    { script: 'Let us look at how [period] went, and what we learned from it.', background: slate.bg, layout: avatar('full', 0.735, 0.4, 0.46, 0.08), elements: [
      shape('rect', [0.06, 0.2, 0.07, 0.014], slate.accent), text('[Period] in review', [0.06, 0.25, 0.4, 0.34], 78, slate.ink, BIG)] },
    { script: '[First measure] came in at [number]. [Second measure] reached [number]. The main reason was [reason].', background: slate.bg, layout: avatar('circle', 0.87, 0.28, 0.6), elements: [
      ...[0, 1].flatMap((i) => { const x = 0.06 + i * 0.35; const from = i * 0.3; return [
        shape('rect', [x, 0.16, 0.32, 0.5], slate.card, from), text('[Number]', [x + 0.025, 0.25, 0.27, 0.16], 66, slate.accent, { ...BIG, from }), text(i ? '[Second measure]' : '[First measure]', [x + 0.025, 0.46, 0.27, 0.14], 32, slate.soft, { from })]; })] },
    { script: 'From here, we will focus on [priority]. Thank you for the work that got us here.', background: slate.accent, layout: avatar('full', 0.735, 0.4, 0.46, 0.08), elements: [
      text('Our focus now', [0.06, 0.18, 0.4, 0.08], 32, slate.bg), text('[Priority]', [0.06, 0.28, 0.4, 0.34], 78, slate.bg, BIG)] }] },
];

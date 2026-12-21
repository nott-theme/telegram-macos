#!/usr/bin/env node
// Builds the NOTT themes for Telegram from the NOTT palette.
//
//   node scripts/build.mjs                  check contrast, then write every theme file
//   node scripts/build.mjs --check          check contrast, then fail if a file on disk is out of date
//   node scripts/build.mjs --palette PATH   read the palette from PATH
//
// Node 18 or later, no packages. The palette is palette.json in this repository,
// a copy of palette/palette.json from nott-theme/nott.

import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// ---------------------------------------------------------------------------
// Colour maths

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (c) => '#' + c.map((x) => Math.round(x).toString(16).padStart(2, '0')).join('').toUpperCase();

// A palette colour at some opacity over a ground, flattened the way the screen shows it.
export const over = (top, alpha, ground) => {
  const a = rgb(top);
  const b = rgb(ground);
  return hex(a.map((x, i) => x * alpha + b[i] * (1 - alpha)));
};

const linear = (x) => {
  const c = x / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (h) => {
  const [r, g, b] = rgb(h).map(linear);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

// Telegram picks white or black for text on the accent with APCA (ColorPalette.onFillColor).
const apca = (text, ground) => {
  const y = (h) => {
    const [r, g, b] = rgb(h).map((x) => (x / 255) ** 2.4);
    const v = 0.2126729 * r + 0.7151522 * g + 0.072175 * b;
    return v < 0.022 ? v + (0.022 - v) ** 1.414 : v;
  };
  const t = y(text);
  const g = y(ground);
  if (Math.abs(g - t) < 0.0005) return 0;
  if (g > t) {
    const s = (g ** 0.56 - t ** 0.57) * 1.14;
    return s < 0.1 ? 0 : (s - 0.027) * 100;
  }
  const s = (g ** 0.65 - t ** 0.62) * 1.14;
  return s > -0.1 ? 0 : (s + 0.027) * 100;
};
export const onFill = (fill) => {
  const white = Math.abs(apca('#FFFFFF', fill));
  const black = Math.abs(apca('#000000', fill));
  return white < 45 && black > white + 15 ? '#000000' : '#FFFFFF';
};

// Telegram's NSColor.brightnessAdjustedColor: black on light grounds, white on dark ones.
const hslLightness = (h) => {
  const c = rgb(h).map((x) => x / 255);
  return (Math.max(...c) + Math.min(...c)) / 2;
};
const serviceText = (ground) => (hslLightness(ground) > 0.7 ? '#000000' : '#FFFFFF');

// ---------------------------------------------------------------------------
// The design: one role for every key. DESIGN.md explains each choice.

export const VARIANTS = {
  nott: { title: 'NOTT Nótt', file: 'NOTT Nótt', dark: true, parent: 'nightAccent' },
  rokkr: { title: 'NOTT Rökkr', file: 'NOTT Rökkr', dark: true, parent: 'nightAccent' },
  dagr: { title: 'NOTT Dagr', file: 'NOTT Dagr', dark: false, parent: 'day' },
};

const WHITE = '#FFFFFF';

// `all` holds every variant: a few roles borrow a colour from another variant.
export function design(all, id) {
  const c = all[id];
  const dark = VARIANTS[id].dark;
  // Avatars hold white initials, so they use the deep accents of Dagr in every variant, flat.
  const deep = all.dagr;
  // Rose has two values: Core fill sits under white text, Core marks things that carry no text.
  // Telegram's `accent` does both jobs: it is a text colour on Base and the fill under white on
  // the send button and the primary buttons. Dagr's Core fill passes both. On the dark variants no
  // rose does, so they keep Core: 5.0:1 as text on Nótt, 4.2:1 on Rökkr, and 3.7:1 for white on it.
  // The Rose accent would read better on Rökkr, but white on it is 2.3:1 (see ACCEPTED).
  const fill = c['core-fill'];
  const accent = dark ? c.core : fill;
  // Bubbles. The chat ground is Night; an incoming message is a Base block on it.
  // Your own messages take the violet of Selection: the night violet on the dark variants,
  // the light Selection on Dagr. The same violet marks the active chat.
  const ground = c.night;
  const incoming = c.base;
  const outgoing = c.selection;
  // Telegram writes the active chat in white (it derives the colour from the accent),
  // so the fill must hold white. The dark Selections do; on Dagr the Nótt violet is used.
  const active = dark ? c.selection : all.nott.selection;
  // Selected text inside your own message sits on violet already, so it is Foreground at 16%.
  const outgoingSelect = over(c.fg, 0.16, outgoing);
  // Text on the outgoing bubble. On Dagr the outgoing tint costs a little contrast,
  // so links and code there take the deeper bright ANSI colours.
  const bright = (i) => c.ansi[i];
  const outLink = dark ? c.blue : bright(12);
  const outCode = dark ? c.cyan : bright(14);
  // Swipe actions in the chat list: a palette fill and a label that holds 4.5:1 on it.
  // White first, as on the primary button; then Base, as Telegram writes unread counts; then Foreground.
  const label = (fill) => [WHITE, c.base, c.fg].find((l) => contrast(l, fill) >= 4.5) ?? c.fg;
  const reveal = (fill) => [fill, label(fill)];
  const [neutral1, neutral1Fg] = reveal(dark ? c.line : c.comment);
  const [neutral2, neutral2Fg] = reveal(dark ? c.selection : c.fg2);
  const [destructive, destructiveFg] = reveal(c.danger);
  const [constructive, constructiveFg] = reveal(c.success);
  const [accentAction, accentActionFg] = reveal(fill);
  const [warning, warningFg] = reveal(c.warning);
  const [inactive, inactiveFg] = reveal(dark ? c.raised : c.line);
  const avatar = (name) => [name, name];
  // A mark with no text on it (a played waveform, a file button) is Core where Core holds 3:1
  // on the surface under it, then Core fill, then the Rose accent (Rökkr's violet takes neither).
  const mark = (surface) => [c.core, fill, c.rose].find((m) => contrast(m, surface) >= 3) ?? c.rose;
  // The glyph on a file button: white where it holds 3:1, else Base.
  const glyph = (button) => (contrast(WHITE, button) >= 3 ? WHITE : c.base);
  // Telegram writes the unread count in `background`, not in white, so the badge is the first rose
  // that holds Base at 4.5:1: Core fill on Dagr, Core on Nótt, the Rose accent on Rökkr.
  const badge = [fill, c.core, c.rose].find((b) => contrast(c.base, b) >= 4.5) ?? c.core;

  return {
    basicAccent: accent,
    background: c.base,
    text: c.fg,
    grayText: c.fg2,
    link: c.blue,
    accent,
    redUI: c.danger,
    greenUI: c.success,
    blackTransparent: dark ? [c.night, 0.6] : [c.fg, 0.4],
    grayTransparent: dark ? [c.line, 0.5] : [c.night, 0.5],
    grayUI: dark ? c.base : c.raised,
    darkGrayText: c.fg2,
    accentSelect: active,
    selectText: c.selection,
    border: c.line,
    grayBackground: dark ? c.raised : c.night,
    grayForeground: c.line,
    grayIcon: c.comment,
    accentIcon: c.core,
    badgeMuted: c.comment,
    badge,
    indicatorColor: dark ? c.fg : c.fg2,
    selectMessage: c.selection,
    monospacedPre: c.cyan,
    monospacedCode: c.cyan,
    monospacedPreBubble_incoming: c.cyan,
    monospacedPreBubble_outgoing: outCode,
    monospacedCodeBubble_incoming: c.cyan,
    monospacedCodeBubble_outgoing: outCode,
    selectTextBubble_incoming: c.selection,
    selectTextBubble_outgoing: outgoingSelect,
    bubbleBackground_incoming: incoming,
    bubbleBorder_incoming: incoming,
    bubbleBorder_outgoing: outgoing,
    grayTextBubble_incoming: c.fg2,
    grayTextBubble_outgoing: c.fg2,
    grayIconBubble_incoming: c.fg2,
    grayIconBubble_outgoing: c.fg2,
    accentIconBubble_incoming: c.fg2,
    accentIconBubble_outgoing: c.fg2,
    linkBubble_incoming: c.blue,
    linkBubble_outgoing: outLink,
    textBubble_incoming: c.fg,
    textBubble_outgoing: c.fg,
    selectMessageBubble: c.selection,
    fileActivityBackground: mark(c.base),
    fileActivityForeground: glyph(mark(c.base)),
    fileActivityBackgroundBubble_incoming: mark(incoming),
    fileActivityBackgroundBubble_outgoing: mark(outgoing),
    fileActivityForegroundBubble_incoming: glyph(mark(incoming)),
    fileActivityForegroundBubble_outgoing: glyph(mark(outgoing)),
    waveformBackground: c.comment,
    waveformForeground: mark(c.base),
    waveformBackgroundBubble_incoming: c.comment,
    waveformBackgroundBubble_outgoing: c.comment,
    waveformForegroundBubble_incoming: mark(incoming),
    waveformForegroundBubble_outgoing: mark(outgoing),
    webPreviewActivity: c.blue,
    webPreviewActivityBubble_incoming: c.blue,
    webPreviewActivityBubble_outgoing: outLink,
    redBubble_incoming: c.danger,
    redBubble_outgoing: c.danger,
    greenBubble_incoming: c.success,
    greenBubble_outgoing: c.success,
    chatReplyTitle: c.blue,
    chatReplyTextEnabled: c.fg,
    chatReplyTextDisabled: c.fg2,
    chatReplyTitleBubble_incoming: c.blue,
    chatReplyTitleBubble_outgoing: outLink,
    chatReplyTextEnabledBubble_incoming: c.fg,
    chatReplyTextEnabledBubble_outgoing: c.fg,
    chatReplyTextDisabledBubble_incoming: c.fg2,
    chatReplyTextDisabledBubble_outgoing: c.fg2,
    groupPeerNameRed: c.red,
    groupPeerNameOrange: c.orange,
    groupPeerNameViolet: c.violet,
    groupPeerNameGreen: c.emerald,
    groupPeerNameCyan: c.cyan,
    groupPeerNameLightBlue: bright(12),
    groupPeerNameBlue: c.blue,
    ...pair('peerAvatarRed', avatar(deep.red)),
    ...pair('peerAvatarOrange', avatar(deep.orange)),
    ...pair('peerAvatarViolet', avatar(deep.violet)),
    ...pair('peerAvatarGreen', avatar(deep.emerald)),
    ...pair('peerAvatarCyan', avatar(deep.cyan)),
    ...pair('peerAvatarBlue', avatar(deep.blue)),
    ...pair('peerAvatarPink', avatar(deep.rose)),
    bubbleBackgroundHighlight_incoming: dark ? c.raised : c.night,
    bubbleBackgroundHighlight_outgoing: over(c.fg, 0.08, outgoing),
    chatDateActive: c.base,
    chatDateText: c.fg2,
    revealAction_neutral1_background: neutral1,
    revealAction_neutral1_foreground: neutral1Fg,
    revealAction_neutral2_background: neutral2,
    revealAction_neutral2_foreground: neutral2Fg,
    revealAction_destructive_background: destructive,
    revealAction_destructive_foreground: destructiveFg,
    revealAction_constructive_background: constructive,
    revealAction_constructive_foreground: constructiveFg,
    revealAction_accent_background: accentAction,
    revealAction_accent_foreground: accentActionFg,
    revealAction_warning_background: warning,
    revealAction_warning_foreground: warningFg,
    revealAction_inactive_background: inactive,
    revealAction_inactive_foreground: inactiveFg,
    chatBackground: c.base,
    listBackground: c.night,
    listGrayText: c.fg2,
    grayHighlight: c.raised,
    focusAnimationColor: c.focus,
    premium: c.violet,
    vibrant: [c.muted, 0.1],
    bubbleBackground_outgoing: [outgoing],
    wallpaper: ground,
  };
}

function pair(prefix, [top, bottom]) {
  return { [prefix + 'Top']: top, [prefix + 'Bottom']: bottom };
}

// ---------------------------------------------------------------------------
// Checks. Text needs 4.5:1 and icons 3:1, measured on the surface Telegram draws them on.

const solid = (v) => (Array.isArray(v) ? v[0] : v);

export function checks(k, dark) {
  const out = k.bubbleBackground_outgoing[0];
  const wall = k.wallpaper;
  const selected = onFill(k.accent);
  const text = [
    ['Text', k.text, k.background],
    ['Secondary text', k.grayText, k.background],
    ['Link', k.link, k.background],
    ['Accent as text on Base', k.accent, k.background],
    ['Destructive text', k.redUI, k.background],
    ['White on the accent: send button, primary buttons', selected, k.accent],
    ['Text on hover', k.text, k.grayHighlight],
    ['Text on selected text', k.text, k.selectText],
    ['Search text', k.text, k.grayBackground],
    ['Search placeholder', k.grayText, k.grayBackground],
    ['Settings footnote', k.listGrayText, k.listBackground],
    ['Active chat text', selected, k.accentSelect],
    ['Unread count', k.background, k.badge],
    ['Muted unread count', k.background, k.badgeMuted],
    ['Count in the active chat', k.accentSelect, selected],
    ['Plain mode: text', k.text, k.chatBackground],
    ['Plain mode: link', k.link, k.chatBackground],
    ['Plain mode: code', k.monospacedCode, k.chatBackground],
    ['Plain mode: reply title', k.chatReplyTitle, k.chatBackground],
    ['Plain mode: selected message', k.text, k.selectMessage],
    ['Incoming: text', k.textBubble_incoming, k.bubbleBackground_incoming],
    ['Incoming: time', k.grayTextBubble_incoming, k.bubbleBackground_incoming],
    ['Incoming: link', k.linkBubble_incoming, k.bubbleBackground_incoming],
    ['Incoming: code', k.monospacedCodeBubble_incoming, k.bubbleBackground_incoming],
    ['Incoming: reply title', k.chatReplyTitleBubble_incoming, k.bubbleBackground_incoming],
    ['Incoming: pressed', k.textBubble_incoming, k.bubbleBackgroundHighlight_incoming],
    ['Incoming: selected text', k.textBubble_incoming, k.selectTextBubble_incoming],
    ['Outgoing: text', k.textBubble_outgoing, out],
    ['Outgoing: time', k.grayTextBubble_outgoing, out],
    ['Outgoing: link', k.linkBubble_outgoing, out],
    ['Outgoing: code', k.monospacedCodeBubble_outgoing, out],
    ['Outgoing: reply title', k.chatReplyTitleBubble_outgoing, out],
    ['Outgoing: pressed', k.textBubble_outgoing, k.bubbleBackgroundHighlight_outgoing],
    ['Outgoing: selected text', k.textBubble_outgoing, k.selectTextBubble_outgoing],
    ['Service text on the chat ground', serviceText(wall), wall],
    ['Date', k.chatDateText, k.chatDateActive],
    ...['Red', 'Orange', 'Violet', 'Green', 'Cyan', 'LightBlue', 'Blue'].map((n) => [
      `Name in a group: ${n}`,
      k['groupPeerName' + n],
      k.bubbleBackground_incoming,
    ]),
    ...['Red', 'Orange', 'Violet', 'Green', 'Cyan', 'Blue', 'Pink'].map((n) => [
      `Avatar initials: ${n}`,
      WHITE,
      k[`peerAvatar${n}Top`],
    ]),
    ...['neutral1', 'neutral2', 'destructive', 'constructive', 'accent', 'warning', 'inactive'].map((n) => [
      `Swipe action: ${n}`,
      k[`revealAction_${n}_foreground`],
      k[`revealAction_${n}_background`],
    ]),
  ].map((r) => [...r, 4.5]);
  const icon = [
    ['Icons', k.grayIcon, k.background],
    ['Accent icons: read checks in the list, the selected tab', k.accentIcon, k.background],
    ['Played waveform', k.waveformForeground, k.background],
    ['Unplayed waveform', k.waveformBackground, k.background],
    ['File button glyph', k.fileActivityForeground, k.fileActivityBackground],
    ['Success icon', k.greenUI, k.background],
    ['Incoming: read and status icons', k.accentIconBubble_incoming, k.bubbleBackground_incoming],
    ['Incoming: played waveform', k.waveformForegroundBubble_incoming, k.bubbleBackground_incoming],
    ['Incoming: unplayed waveform', k.waveformBackgroundBubble_incoming, k.bubbleBackground_incoming],
    ['Incoming: file button', k.fileActivityBackgroundBubble_incoming, k.bubbleBackground_incoming],
    ['Incoming: file button glyph', k.fileActivityForegroundBubble_incoming, k.fileActivityBackgroundBubble_incoming],
    ['Outgoing: read checks', k.accentIconBubble_outgoing, out],
    ['Outgoing: played waveform', k.waveformForegroundBubble_outgoing, out],
    ['Outgoing: unplayed waveform', k.waveformBackgroundBubble_outgoing, out],
    ['Outgoing: file button', k.fileActivityBackgroundBubble_outgoing, out],
    ['Outgoing: file button glyph', k.fileActivityForegroundBubble_outgoing, k.fileActivityBackgroundBubble_outgoing],
    ['Focus flash', k.focusAnimationColor, k.background],
  ].map((r) => [...r, 3]);
  // Pairs Telegram fixes itself, reported but not enforced.
  const fixed = [
    ['Tab bar count, white on Danger', WHITE, k.redUI, 4.5, 'set by Telegram'],
  ];
  return { text, icon, fixed, solid };
}

// Pairs that miss their minimum on purpose. The build reports them in DESIGN.md instead of failing.
const ACCEPTED = {
  nott: {
    'White on the accent: send button, primary buttons': 'accepted on Nótt, passes 3:1 for icons and large text',
  },
  rokkr: {
    'Accent as text on Base': 'accepted on Rökkr, passes 3:1 for large text',
    'White on the accent: send button, primary buttons': 'accepted on Rökkr, passes 3:1 for icons and large text',
  },
};

// ---------------------------------------------------------------------------
// Output

const ORDER = readFileSync(join(ROOT, 'scripts/keys.txt'), 'utf8')
  .split('\n')
  .filter((l) => l && !l.startsWith('#'));
const HEADER = ['name', 'isDark', 'tinted', 'parent', 'copyright', 'wallpaper'];
const COLOUR_KEYS = ORDER.filter((k) => !HEADER.includes(k));

const value = (v) => {
  if (Array.isArray(v) && typeof v[1] === 'number') return `${v[0].toLowerCase()}:${v[1]}`;
  if (Array.isArray(v)) return v.map((x) => x.toLowerCase()).join(',');
  return v.toLowerCase();
};

export function palette(id, k) {
  const v = VARIANTS[id];
  const lines = [
    `// ${v.title} for Telegram for macOS`,
    '// Built from the NOTT palette by scripts/build.mjs. Change the script, not this file.',
    `name = ${v.title}`,
    `isDark = ${v.dark ? 1 : 0}`,
    `tinted = ${v.dark ? 1 : 0}`,
    `parent = ${v.parent}`,
    'copyright = NOTT',
  ];
  for (const key of COLOUR_KEYS) {
    if (!(key in k)) throw new Error(`${id}: no value for ${key}`);
    lines.push(`${key} = ${value(k[key])}`);
  }
  const extra = Object.keys(k).filter((key) => !COLOUR_KEYS.includes(key) && key !== 'wallpaper');
  if (extra.length) throw new Error(`${id}: keys Telegram does not read: ${extra.join(', ')}`);
  lines.push(`wallpaper = ${k.wallpaper.toLowerCase()}`);
  return lines.join('\n') + '\n';
}

export function load(path) {
  const src = JSON.parse(readFileSync(path, 'utf8'));
  const out = {};
  for (const id of Object.keys(VARIANTS)) {
    const v = src.variants[id];
    out[id] = { ...v.colors, ansi: v.ansi };
  }
  return out;
}

function main() {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const at = args.indexOf('--palette');
  const path = at >= 0 ? resolve(args[at + 1]) : join(ROOT, 'palette.json');
  if (!existsSync(path)) {
    console.error(`No palette at ${path}.`);
    process.exit(1);
  }
  const colours = load(path);
  let failed = 0;
  const rows = [];
  const stale = [];
  for (const id of Object.keys(VARIANTS)) {
    const k = design(colours, id);
    const { text, icon, fixed } = checks(k, VARIANTS[id].dark);
    for (const [label, fg, bg, min] of [...text, ...icon]) {
      const r = contrast(solid(fg), solid(bg));
      const accepted = ACCEPTED[id]?.[label];
      if (r < min && !accepted) {
        failed++;
        console.error(`${VARIANTS[id].title}: ${label} ${solid(fg)} on ${solid(bg)} is ${r.toFixed(2)}:1, needs ${min}:1`);
      }
      if (r < min && accepted) console.log(`${VARIANTS[id].title}: ${label} is ${r.toFixed(2)}:1, ${accepted}`);
      rows.push([id, label, solid(fg), solid(bg), r, min, r < min ? accepted : undefined]);
    }
    for (const [label, fg, bg, min, note] of fixed) rows.push([id, label, fg, bg, contrast(fg, bg), min, note]);
    const file = join(ROOT, `${VARIANTS[id].file}.palette`);
    const body = palette(id, k);
    if (check) {
      if (!existsSync(file) || readFileSync(file, 'utf8') !== body) stale.push(file);
    } else {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, body);
    }
  }
  const table = contrastTable(rows);
  const doc = join(ROOT, 'DESIGN.md');
  if (existsSync(doc)) {
    const md = readFileSync(doc, 'utf8');
    const next = md.replace(/(<!-- contrast:start -->\n)[\s\S]*?(<!-- contrast:end -->)/, `$1${table}$2`);
    if (check && next !== md) stale.push(doc);
    if (!check && next !== md) writeFileSync(doc, next);
  }
  if (stale.length) {
    console.error('Out of date, run node scripts/build.mjs:\n  ' + stale.join('\n  '));
    process.exit(1);
  }
  if (failed) process.exit(1);
  console.log(check ? 'Up to date.' : 'Done.');
}

function contrastTable(rows) {
  const labels = [...new Set(rows.map((r) => r[1]))];
  const get = (id, label) => rows.find((r) => r[0] === id && r[1] === label);
  const cell = (r) => (r ? `${r[4].toFixed(1)}:1${r[6] && r[4] < r[5] ? ' (exception)' : ''}` : '—');
  const ids = Object.keys(VARIANTS);
  const name = (id) => VARIANTS[id].title.replace('NOTT ', '');
  const lines = [
    `| Pair | Needs | ${ids.map(name).join(' | ')} |`,
    `| --- | --- | ${ids.map(() => '---').join(' | ')} |`,
  ];
  for (const label of labels) {
    const got = ids.map((id) => get(id, label));
    const first = got.find(Boolean);
    const notes = [...new Set(got.filter((r) => r && r[6]).map((r) => r[6]))];
    const need = notes.length ? `${first[5]}:1; ${notes.join('; ')}` : `${first[5]}:1`;
    lines.push(`| ${label} | ${need} | ${got.map(cell).join(' | ')} |`);
  }
  return lines.join('\n') + '\n';
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();

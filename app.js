import { SUPABASE_URL, SUPABASE_KEY } from './config.js?v=23';

/* ------------------------------------------------------------------ *
 *  Lunchbreak Links
 *  One small page: sign-in, link list, dictionary, shared board, profile, admin.
 *  All text typed by members is inserted as plain text, never as HTML.
 * ------------------------------------------------------------------ */

const COLORS = ['#8b7cf6', '#f5a524', '#34c77b', '#f0527a', '#4c9df8', '#22c1d6', '#e879f9', '#a3a3ad',
  '#ff7a59', '#f7d038', '#a8e04a', '#5eead4', '#6b7cff', '#ffb3c7'];
const EMOJIS = ['', '🦊', '🐼', '🐱', '🐶', '🐻', '🐨', '🐯', '🦁', '🐵', '🐸', '🐧', '🦉', '🦄', '🐰', '🦝', '🐀', '🦔', '🦦', '🦥', '🐢', '🦖', '🐳', '🐝',
  '🌵', '🍀', '🌈', '🌙', '⚡', '🔥', '🪐',
  '👻', '👽', '🧙‍♀️', '🧛', '🧟', '🎃', '💀', '🦇', '👹',
  '🍕', '🍔', '🌮', '🍟', '🍩', '🍪', '🍣'];

// The quick reactions offered under the smiley button on a chat message.
const REACTIONS = ['👍', '❤️', '😂', '😮', '💀', '🐀'];

// Lines typed out under the welcome heading, one after another. NAME is replaced with
// the person's first name. The afternoon and evening lines only join in at those hours.
const LINES = {
  any: ['All work and no play makes Jack a dull boy.', "Heeere's NAME!", "Don't be a dull Jack.",
    "You've earned this.", 'The tickets can wait.', 'Five more minutes.', 'Play first.',
    'Step away from the keyboard.',
    'Come play with us.', 'Come play with us, NAME. Forever.', 'Room 237 is closed. Play here instead.',
    'This counts as team building.', 'That meeting could have been a game.', "The deadline can't see you here.",
    'Inbox zero can wait.', 'Out of office, mentally.',
    "It's not procrastinating if it's lunch.", 'One more round.', 'Eat first. Play second. Work eventually.'],
  afternoon: ['Time to recharge.'],              // 14:00 to 17:00
  evening: ['Still here?', 'Go home. Or play.'],  // after 17:00
};
const LINE_STAYS = 12000; // how long a finished line stays before the next one, in milliseconds

// The typewriter keeps its place here, so the line carries on when the page redraws.
const typer = { text: '', shown: 0, last: '', timer: 0 };

function typerPaint() {
  const el = document.querySelector('.typed');
  if (el) el.textContent = typer.text.slice(0, typer.shown);
}

function typerNext() {
  const hr = new Date().getHours();
  const pool = [...LINES.any, ...(hr >= 17 ? LINES.evening : hr >= 14 ? LINES.afternoon : [])].filter((l) => l !== typer.last);
  const name = S.me ? S.me.display_name.trim().split(/\s+/)[0] : '';
  typer.last = pool[Math.floor(Math.random() * pool.length)];
  typer.text = typer.last.replace('NAME', name);
  typer.shown = 0;
}

function typerStart() {
  if (typer.timer) return;
  typerNext();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { // no typing: just swap the line now and then
    typer.shown = typer.text.length; typerPaint();
    typer.timer = setInterval(() => { typerNext(); typer.shown = typer.text.length; typerPaint(); }, LINE_STAYS + 3000);
    return;
  }
  let erasing = false;
  const step = () => {
    let wait;
    if (document.hidden) wait = 1000;                       // rest while the tab is in the background
    else if (!erasing && typer.shown < typer.text.length) { typer.shown++; wait = 50 + Math.random() * 80; }
    else if (!erasing) { erasing = true; wait = LINE_STAYS; }
    else if (typer.shown > 0) { typer.shown--; wait = 22; }
    else { erasing = false; typerNext(); wait = 600; }
    typerPaint();
    typer.timer = setTimeout(step, wait);
  };
  step();
}

const ICONS = {
  link: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a5 5 0 0 0 7.07 0l2.83-2.83a5 5 0 0 0-7.07-7.07L11.5 5.4"/><path d="M14 10a5 5 0 0 0-7.07 0L4.1 12.83a5 5 0 0 0 7.07 7.07l1.33-1.3"/></svg>',
  plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  gridview: '<svg viewBox="0 0 16 16" fill="currentColor"><rect x="1" y="1" width="6" height="6" rx="1.5"/><rect x="9" y="1" width="6" height="6" rx="1.5"/><rect x="1" y="9" width="6" height="6" rx="1.5"/><rect x="9" y="9" width="6" height="6" rx="1.5"/></svg>',
  listview: '<svg viewBox="0 0 16 16" fill="currentColor"><rect x="1" y="2" width="14" height="2.4" rx="1.2"/><rect x="1" y="6.8" width="14" height="2.4" rx="1.2"/><rect x="1" y="11.6" width="14" height="2.4" rx="1.2"/></svg>',
  search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  out: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  edit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4z"/></svg>',
  chat: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4.2A8 8 0 1 1 20 12z"/></svg>',
  send: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  smile: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M8.5 14.2a4.2 4.2 0 0 0 7 0M9.2 9.8h.01M14.8 9.8h.01"/></svg>',
  trash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
};

/* ---------- tiny DOM helpers ---------- */

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'vars') for (const [n, val] of Object.entries(v)) el.style.setProperty(n, val);
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el) el[k] = v;
    else el.setAttribute(k, v);
  }
  for (const c of kids.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c.nodeType ? c : String(c));
  }
  return el;
}

function icon(name) {
  const s = h('span', { class: 'ic', 'aria-hidden': 'true' });
  s.innerHTML = ICONS[name]; // fixed strings from ICONS above, never user text
  return s;
}

function toast(msg, bad) {
  const t = h('div', { class: 'toast' + (bad ? ' bad' : '') }, msg);
  document.getElementById('toasts').append(t);
  setTimeout(() => t.remove(), bad ? 6000 : 3000);
}

const safeColor = (c) => (/^#[0-9a-f]{6}$/i.test(c || '') ? c : COLORS[0]);

function initials(name) {
  const parts = String(name || '?').trim().split(/\s+/);
  return ((parts[0]?.[0] || '?') + (parts[1]?.[0] || '')).toUpperCase();
}

function avatar(p, size) {
  return h('span', { class: 'avatar' + (size ? ' ' + size : ''), vars: { '--c': safeColor(p?.avatar_color) }, 'aria-hidden': 'true' },
    p?.avatar_emoji || initials(p?.display_name));
}

function ago(iso) {
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5);
  if (days < 1) return 'today';
  if (days === 1) return 'yesterday';
  if (days < 30) return days + ' days ago';
  return new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
}

/** Accepts "example.com" or a full address. Returns a clean http(s) URL, or null. */
function cleanUrl(raw) {
  let s = String(raw || '').trim();
  if (!s) return null;
  if (!/^[a-z][a-z0-9+.-]*:/i.test(s)) s = 'https://' + s;
  try {
    const u = new URL(s);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    if (!u.hostname.includes('.') && u.hostname !== 'localhost') return null;
    return u.href;
  } catch { return null; }
}

function clock(iso) {
  const d = new Date(iso);
  const t = d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
  if (d.toDateString() === new Date().toDateString()) return t;
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' }) + ', ' + t;
}

/** Turns web addresses inside a chat message into clickable links. Everything else stays plain text. */
function linkify(text) {
  const out = [];
  let last = 0;
  for (const m of text.matchAll(/https?:\/\/[^\s<>"']+/g)) {
    const raw = m[0].replace(/[.,!?;:)\]]+$/, '');
    const href = cleanUrl(raw);
    if (!href) continue;
    out.push(text.slice(last, m.index), h('a', { href, target: '_blank', rel: 'noopener noreferrer' }, raw));
    last = m.index + raw.length;
  }
  out.push(text.slice(last));
  return out;
}

/** If Google sign-in was refused, the reason comes back in the page address. Read it, then tidy the address. */
function signInProblem() {
  const p = new URLSearchParams(location.hash.replace(/^#/, '') + '&' + location.search.replace(/^\?/, ''));
  const d = p.get('error_description') || p.get('error');
  if (!d) return '';
  history.replaceState(null, '', location.pathname);
  return /saving new user|not been invited|signups? not allowed/i.test(d)
    ? "That Google account isn't on the invite list. Ask the admin for an invitation, then try again."
    : "Sign-in didn't complete. Please try again.";
}

/** Two addresses count as the same link if they only differ by http/https, "www.", capitals in the site name or a final slash. */
function sameUrlKey(url) {
  try {
    const u = new URL(url);
    return u.hostname.toLowerCase().replace(/^www\./, '') + u.pathname.replace(/\/+$/, '') + u.search;
  } catch { return String(url || '').trim().toLowerCase(); }
}

/* "New" badge: links other people added since the last time you had the site open.
 * The time of your last visit is remembered in this browser only. */
const VISIT_KEY = 'lunchbreak-last-visit';
const visitRead = () => { try { return Number(localStorage.getItem(VISIT_KEY)) || 0; } catch { return 0; } };
const visitSave = () => { try { localStorage.setItem(VISIT_KEY, String(Date.now())); } catch { /* private window: fine */ } };
let newSince = visitRead() || Date.now();   // very first visit: nothing is marked new
const isNew = (l) => l.added_by !== S.me?.id && new Date(l.created_at).getTime() > newSince;

/* Grid or list view for the links, remembered in this browser only. */
const LAYOUT_KEY = 'lunchbreak-link-layout';
const layoutRead = () => { try { return localStorage.getItem(LAYOUT_KEY) === 'list' ? 'list' : 'grid'; } catch { return 'grid'; } };
const layoutSave = (v) => { try { localStorage.setItem(LAYOUT_KEY, v); } catch { /* private window: fine */ } };

function hostOf(url) {
  try { return new URL(url).hostname.replace(/^www\./, ''); } catch { return url; }
}

/** The website's own icon (favicon) in a small tile, so a link is easy to spot. First Google's favicon
 *  service is asked (sharp, 64px). Google doesn't know new or sign-in-only sites (it sends a small stand-in
 *  globe), so then the site's own /favicon.ico is tried. Until an icon arrives, or if neither has one,
 *  the tile shows the site's first letter. */
function siteIcon(url) {
  const host = hostOf(url);
  const tile = h('span', { class: 'site-icon', 'aria-hidden': 'true' }, (host.match(/[a-z0-9]/i)?.[0] || '?').toUpperCase());
  if (!/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(host)) return tile;
  const own = 'https://' + host + '/favicon.ico';
  const img = h('img', { alt: '', referrerPolicy: 'no-referrer', decoding: 'async' });
  const tryOwn = () => { if (img.src !== own) img.src = own; };
  img.addEventListener('load', () => {
    if (img.src !== own && img.naturalWidth <= 16) return tryOwn();   // Google's stand-in globe: ask the site itself
    if (!img.naturalWidth) return;
    tile.replaceChildren(img);
    tile.classList.add('has-img');
  });
  img.addEventListener('error', tryOwn);   // after the site's own icon fails too, the letter simply stays
  img.src = 'https://www.google.com/s2/favicons?sz=64&domain=' + encodeURIComponent(host);
  return tile;
}

/* ================================================================== *
 *  Data layer. Two interchangeable versions with the same methods:
 *  previewApi()  - sample data in memory, used until config.js is filled in
 *  supabaseApi() - the real shared database
 * ================================================================== */

function previewApi() {
  const day = 864e5, now = Date.now();
  const at = (d) => new Date(now - d * day).toISOString();
  let n = 100;
  const id = () => 'p' + (++n);
  let signedIn = true;

  const db = {
    profiles: [
      { id: 'u1', email: 'ana@example.com', display_name: 'Ana', avatar_emoji: '🦊', avatar_color: '#8b7cf6', is_admin: true, active: true, created_at: at(40) },
      { id: 'u2', email: 'marko@example.com', display_name: 'Marko', avatar_emoji: '🎮', avatar_color: '#34c77b', is_admin: false, active: true, created_at: at(38) },
      { id: 'u3', email: 'jelena@example.com', display_name: 'Jelena', avatar_emoji: '', avatar_color: '#f5a524', is_admin: false, active: true, created_at: at(30) },
    ],
    invites: [
      { email: 'ana@example.com', created_at: at(40) }, { email: 'marko@example.com', created_at: at(38) },
      { email: 'jelena@example.com', created_at: at(30) }, { email: 'ivan@example.com', created_at: at(1) },
    ],
    categories: [
      { id: 'c1', name: 'Game', color: '#8b7cf6' },
      { id: 'c2', name: 'Work', color: '#f5a524' },
      { id: 'c3', name: 'Knowledge Sharing', color: '#34c77b' },
    ],
    links: [
      { id: 'l1', name: 'GeoGuessr', url: 'https://www.geoguessr.com/', category_id: 'c1', added_by: 'u2', created_at: at(0) },
      { id: 'l2', name: 'Laws of UX', url: 'https://lawsofux.com/', category_id: 'c3', added_by: 'u1', created_at: at(1) },
      { id: 'l3', name: 'Skribbl', url: 'https://skribbl.io/', category_id: 'c1', added_by: 'u3', created_at: at(3) },
      { id: 'l4', name: 'Can I use', url: 'https://caniuse.com/', category_id: 'c2', added_by: 'u2', created_at: at(5) },
      { id: 'l5', name: 'Gartic Phone', url: 'https://garticphone.com/', category_id: 'c1', added_by: 'u1', created_at: at(9) },
      { id: 'l6', name: 'MDN Web Docs', url: 'https://developer.mozilla.org/', category_id: 'c3', added_by: 'u3', created_at: at(14) },
    ],
    messages: [
      { id: 1, body: 'Anyone up for a round of Skribbl at 13:00?', author: 'u2', created_at: at(0.08) },
      { id: 2, body: "I'm in 🙌", author: 'u1', created_at: at(0.07) },
      { id: 3, body: 'Me too. Also added a good one for the UX folks: https://lawsofux.com/', author: 'u3', created_at: at(0.05) },
    ],
    reactions: [
      { message_id: 1, user_id: 'u1', emoji: '👍' }, { message_id: 1, user_id: 'u3', emoji: '👍' },
      { message_id: 1, user_id: 'u3', emoji: '🐀' },
      { message_id: 3, user_id: 'u2', emoji: '❤️' },
    ],
    words: [
      { id: 1, word: 'Snaccident', meaning: 'Eating the whole bag when you only meant to have one.', said_by: 'Marko', added_by: 'u1', created_at: at(2) },
      { id: 2, word: 'Meetingitis', meaning: 'The tired feeling after the third call in a row.', said_by: '', added_by: 'u3', created_at: at(4) },
      { id: 3, word: 'Blorf', meaning: '', said_by: 'Jelena', added_by: 'u2', created_at: at(6) },
      { id: 4, word: 'Fixish', meaning: 'Fixed, more or less. Do not look too closely.', said_by: '', added_by: 'u2', created_at: at(8) },
    ],
    strokes: [
      { id: 1, user_id: 'u2', color: '#7a4a22', size: 10, points: [300, 520, 380, 430, 470, 520, 560, 430, 650, 520, 740, 430, 830, 520] },
      { id: 2, user_id: 'u3', color: '#4c9df8', size: 10, points: [960, 380, 1010, 330, 1080, 330, 1130, 380, 1130, 450, 1080, 500, 1010, 500, 960, 450, 960, 380] },
    ],
  };
  const copy = (x) => JSON.parse(JSON.stringify(x));
  const pub = ({ email, ...p }) => p;
  const fail = (m) => { throw new Error(m); };

  return {
    preview: true,
    onAuth() {},
    async user() { return signedIn ? { id: 'u1' } : null; },
    async signIn() { signedIn = true; },
    async signOut() { signedIn = false; },
    async load() {
      return copy({ me: pub(db.profiles[0]), profiles: db.profiles.map(pub), categories: db.categories, links: db.links });
    },
    async loadMessages(before) {
      const all = db.messages.filter((m) => !before || m.id < before);
      return copy({ msgs: all.slice(-50), hasMore: all.length > 50 });
    },
    async sendMessage(body) {
      const m = { id: ++n, body, author: 'u1', created_at: new Date().toISOString() };
      db.messages.push(m);
      return copy(m);
    },
    async deleteMessage(mid) {
      db.messages = db.messages.filter((m) => m.id !== mid);
      db.reactions = db.reactions.filter((r) => r.message_id !== mid);
    },
    subscribeMessages() { return () => {}; },
    async loadReactions(ids) { return copy(db.reactions.filter((r) => ids.includes(r.message_id))); },
    async setReaction(mid, emoji, on) {
      db.reactions = db.reactions.filter((r) => !(r.message_id === mid && r.user_id === 'u1' && r.emoji === emoji));
      if (on) db.reactions.push({ message_id: mid, user_id: 'u1', emoji });
    },
    subscribeReactions() { return () => {}; },
    async loadWords() { return copy(db.words); },
    async addWord(w) { db.words.push({ id: ++n, ...w, added_by: 'u1', created_at: new Date().toISOString() }); },
    async updateWord(wid, w) { Object.assign(db.words.find((x) => x.id === wid), w); },
    async deleteWord(wid) { db.words = db.words.filter((x) => x.id !== wid); },
    async loadStrokes() { return copy(db.strokes); },
    async addStroke(st) { const row = { id: ++n, user_id: 'u1', ...st }; db.strokes.push(row); return copy(row); },
    async clearBoard() { db.strokes = []; },
    /** Preview only: a pretend colleague is on the board and moves a pen around, so the live pointer can be seen. */
    subscribeBoard(onInsert, onDelete, onPen, onHere) {
      setTimeout(() => onHere?.(['u1', 'u3']), 0);
      let t = 0;
      const timer = setInterval(() => {
        t += 0.05;
        onPen?.({ uid: 'u3', x: Math.round(1250 + 160 * Math.cos(t)), y: Math.round(700 + 90 * Math.sin(t * 2)) });
      }, 60);
      return () => clearInterval(timer);
    },
    sendPen() {},
    async addLink(l) { db.links.unshift({ id: id(), ...l, added_by: 'u1', created_at: new Date().toISOString() }); },
    async updateLink(lid, l) { Object.assign(db.links.find((x) => x.id === lid), l); },
    async deleteLink(lid) { db.links = db.links.filter((x) => x.id !== lid); },
    async updateProfile(p) { Object.assign(db.profiles[0], p); },
    async adminData() {
      const members = db.profiles.filter((p) => p.active);
      const joined = new Set(db.profiles.map((p) => p.email));
      return copy({ members, pending: db.invites.filter((i) => !joined.has(i.email)) });
    },
    async invite(email) {
      if (!db.invites.some((i) => i.email === email)) db.invites.push({ email, created_at: new Date().toISOString() });
      const p = db.profiles.find((x) => x.email === email);
      if (p) p.active = true;
    },
    async revokeInvite(email) { db.invites = db.invites.filter((i) => i.email !== email); },
    async removeMember(uid) {
      const p = db.profiles.find((x) => x.id === uid);
      p.active = false;
      db.invites = db.invites.filter((i) => i.email !== p.email);
    },
    async addCategory(c) {
      if (db.categories.some((x) => x.name.toLowerCase() === c.name.toLowerCase())) fail('A category with that name already exists.');
      db.categories.push({ id: id(), ...c });
    },
    async updateCategory(cid, c) {
      if (db.categories.some((x) => x.id !== cid && x.name.toLowerCase() === c.name.toLowerCase())) fail('A category with that name already exists.');
      Object.assign(db.categories.find((x) => x.id === cid), c);
    },
    async deleteCategory(cid) {
      if (db.links.some((l) => l.category_id === cid)) fail('That category still has links. Move them first.');
      db.categories = db.categories.filter((x) => x.id !== cid);
    },
  };
}

async function supabaseApi() {
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.119.0/+esm');
  const sb = createClient(SUPABASE_URL, SUPABASE_KEY);
  let boardChannel = null;   // the board's live channel, also used to send where your pen is

  const friendly = (e) => {
    const m = (e?.message || '').toLowerCase();
    if (e?.code === '23505') return 'A category with that name already exists.';
    if (e?.code === '23503') return 'That category still has links. Move them first.';
    if (e?.code === '42501' || m.includes('row-level security')) return "You don't have permission to do that.";
    if (m.includes('failed to fetch')) return "Can't reach the server. Check your connection and try again.";
    return e?.message || 'Something went wrong.';
  };
  const ok = ({ data, error }) => { if (error) throw new Error(friendly(error)); return data; };
  const uid = async () => (await sb.auth.getSession()).data.session?.user?.id || null;

  return {
    preview: false,
    onAuth(cb) { sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_IN' || ev === 'SIGNED_OUT') setTimeout(cb, 0); }); },
    async user() { const u = await uid(); return u ? { id: u } : null; },
    async signIn() {
      ok(await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } }));
    },
    async signOut() { await sb.auth.signOut(); },
    async load() {
      const me = await uid();
      const [profiles, categories, links] = await Promise.all([
        sb.from('profiles').select('id, display_name, avatar_emoji, avatar_color, is_admin, active').then(ok),
        sb.from('categories').select('id, name, color').order('created_at').then(ok),
        sb.from('links').select('id, name, url, category_id, added_by, created_at').order('created_at', { ascending: false }).then(ok),
      ]);
      return { me: profiles.find((p) => p.id === me) || null, profiles, categories, links };
    },
    async loadMessages(before) {
      let q = sb.from('messages').select('id, body, author, created_at').order('id', { ascending: false }).limit(51);
      if (before) q = q.lt('id', before);
      const rows = ok(await q);
      return { msgs: rows.slice(0, 50).reverse(), hasMore: rows.length > 50 };
    },
    async sendMessage(body) {
      return ok(await sb.from('messages').insert({ body }).select('id, body, author, created_at').single());
    },
    async deleteMessage(id) { ok(await sb.from('messages').delete().eq('id', id)); },
    /** Live updates: calls onInsert / onDelete whenever anyone posts or deletes a message. */
    subscribeMessages(onInsert, onDelete) {
      const ch = sb.channel('chat')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, (p) => onInsert(p.new))
        .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'messages' }, (p) => onDelete(p.old.id))
        .subscribe();
      return () => sb.removeChannel(ch);
    },
    /** Everyone's reactions on the given messages. */
    async loadReactions(ids) {
      if (!ids.length) return [];
      return ok(await sb.from('reactions').select('message_id, user_id, emoji').in('message_id', ids));
    },
    /** Adds (on = true) or takes back (on = false) your own reaction. */
    async setReaction(mid, emoji, on) {
      const { error } = on
        ? await sb.from('reactions').insert({ message_id: mid, emoji })
        : await sb.from('reactions').delete().eq('message_id', mid).eq('emoji', emoji).eq('user_id', await uid());
      if (!error || error.code === '23505') return;          // 23505: it was already there, which is fine
      if (error.code === '23503') throw new Error('That message was deleted.');
      throw new Error(friendly(error));
    },
    /** Live updates for reactions. Kept on its own channel so chat itself never depends on it. */
    subscribeReactions(onInsert, onDelete) {
      const ch = sb.channel('chat-reactions')
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'reactions' }, (p) => onInsert(p.new))
        .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'reactions' }, (p) => onDelete(p.old))
        .subscribe();
      return () => sb.removeChannel(ch);
    },
    /* Dictionary */
    async loadWords() {
      return ok(await sb.from('words').select('id, word, meaning, said_by, added_by, created_at').order('word'));
    },
    async addWord(w) { ok(await sb.from('words').insert(w)); },
    async updateWord(id, w) { ok(await sb.from('words').update(w).eq('id', id)); },
    async deleteWord(id) { ok(await sb.from('words').delete().eq('id', id)); },
    /* Board. The database hands out at most 1000 rows at a time, so the strokes are fetched in pages. */
    async loadStrokes() {
      const all = [];
      for (let from = 0; ; from += 1000) {
        const rows = ok(await sb.from('board_strokes').select('id, user_id, color, size, points').order('id').range(from, from + 999));
        all.push(...rows);
        if (rows.length < 1000) return all;
      }
    },
    async addStroke(st) {
      return ok(await sb.from('board_strokes').insert(st).select('id, user_id, color, size, points').single());
    },
    async clearBoard() { ok(await sb.from('board_strokes').delete().gte('id', 0)); },
    /** Live updates for the board: other people's strokes, the board being cleared, where
     *  everyone's pointer is (sent straight between browsers, never saved), and who has the
     *  board open right now ("presence": you count as there while the Board tab is open). */
    subscribeBoard(onInsert, onDelete, onPen, onHere, me) {
      const ch = sb.channel('board', { config: { presence: { key: me || '' } } });
      ch.on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'board_strokes' }, (p) => onInsert(p.new))
        .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'board_strokes' }, (p) => onDelete(p.old.id))
        .on('broadcast', { event: 'pen' }, (m) => onPen?.(m.payload))
        .on('presence', { event: 'sync' }, () => onHere?.(Object.keys(ch.presenceState())))
        .subscribe((status) => { if (status === 'SUBSCRIBED' && me) ch.track({ since: Date.now() }); });
      boardChannel = ch;
      return () => { if (boardChannel === ch) boardChannel = null; sb.removeChannel(ch); };
    },
    sendPen(pos) { boardChannel?.send({ type: 'broadcast', event: 'pen', payload: pos }); },
    async addLink(l) { ok(await sb.from('links').insert(l)); },
    async updateLink(id, l) { ok(await sb.from('links').update(l).eq('id', id)); },
    async deleteLink(id) { ok(await sb.from('links').delete().eq('id', id)); },
    async updateProfile(p) { ok(await sb.from('profiles').update(p).eq('id', await uid())); },
    async adminData() {
      const [all, invites] = await Promise.all([
        sb.rpc('admin_members').then(ok),
        sb.from('invites').select('email, created_at').order('created_at').then(ok),
      ]);
      const joined = new Set(all.map((m) => (m.email || '').toLowerCase()));
      return { members: all.filter((m) => m.active), pending: invites.filter((i) => !joined.has(i.email)) };
    },
    async invite(email) { ok(await sb.rpc('invite_member', { p_email: email })); },
    async revokeInvite(email) { ok(await sb.from('invites').delete().eq('email', email)); },
    async removeMember(id) { ok(await sb.rpc('remove_member', { p_id: id })); },
    async addCategory(c) { ok(await sb.from('categories').insert(c)); },
    async updateCategory(id, c) { ok(await sb.from('categories').update(c).eq('id', id)); },
    async deleteCategory(id) { ok(await sb.from('categories').delete().eq('id', id)); },
  };
}

/* ================================================================== *
 *  App state + rendering
 * ================================================================== */

const $app = document.getElementById('app');
let api;
const S = {
  mode: 'loading',           // loading | signin | removed | error | app
  view: 'links',             // links | dictionary | board | admin
  me: null, profiles: [], categories: [], links: [],
  words: null, wq: '',       // dictionary entries (null = the dictionary table isn't in the database yet) and its search text
  admin: { members: [], pending: [] },
  filter: 'all', q: '', error: '', signInError: '',
  layout: layoutRead(),      // grid | list
};

const byId = (list, id) => list.find((x) => x.id === id);
const canEdit = (l) => S.me && (S.me.is_admin || l.added_by === S.me.id);

async function refresh() {
  try {
    const user = await api.user();
    if (!user) {
      S.mode = 'signin'; S.me = null;
      chatStop(); boardStop();
      return render();
    }
    const d = await api.load();
    if (!d.me || !d.me.active) { S.mode = 'removed'; chatStop(); boardStop(); return render(); }
    Object.assign(S, { mode: 'app', me: d.me, profiles: d.profiles, categories: d.categories, links: d.links });
    S.words = await api.loadWords().catch(() => null);   // if the dictionary can't be loaded, the rest of the site still works
    if (S.filter !== 'all' && !byId(S.categories, S.filter)) S.filter = 'all';
    if (S.view === 'admin') {
      if (S.me.is_admin) S.admin = await api.adminData(); else S.view = 'links';
    }
    render();
    chatStart();
  } catch (e) {
    S.mode = 'error'; S.error = e.message; render();
  }
}

/** Runs a change, then reloads. Shows a message if it fails. Returns true on success. */
async function act(fn, done) {
  try { await fn(); } catch (e) { toast(e.message, true); return false; }
  if (done) toast(done);
  await refresh();
  return true;
}

function render() {
  const views = { signin: viewSignin, removed: viewRemoved, error: viewError, app: viewApp };
  $app.replaceChildren((views[S.mode] || (() => h('p', { class: 'loading' }, 'Loading…')))());
}

/* ---------- signed-out screens ---------- */

function brandMark() { return h('div', { class: 'brand-mark' }, icon('link')); }

function viewSignin() {
  const err = h('p', { class: 'err', role: 'alert' }, S.signInError);
  const btn = h('button', {
    class: 'btn primary', type: 'button',
    onclick: async () => {
      btn.disabled = true; err.textContent = ''; S.signInError = '';
      try { await api.signIn(); if (api.preview) { S.mode = 'loading'; await refresh(); } }
      catch (ex) { err.textContent = ex.message; btn.disabled = false; }
    },
  }, 'Continue with Google');

  return h('main', { class: 'center' }, h('div', { class: 'panel' },
    brandMark(),
    h('h1', null, 'Lunchbreak Links'),
    h('p', null, 'Games and useful finds, shared by the team.'),
    h('div', { class: 'stack' }, err, btn),
    h('p', { class: 'fine' }, api.preview
      ? 'Preview mode: no real sign-in happens.'
      : 'Invite-only. Sign in with the Google account you were invited with.')));
}

function viewRemoved() {
  return h('main', { class: 'center' }, h('div', { class: 'panel' },
    brandMark(),
    h('h1', null, 'No access'),
    h('p', null, "This account doesn't have access to Lunchbreak Links. If that's a mistake, ask the admin to invite you again."),
    h('button', { class: 'btn', onclick: async () => { await api.signOut(); refresh(); } }, 'Sign out')));
}

function viewError() {
  return h('main', { class: 'center' }, h('div', { class: 'panel' },
    brandMark(),
    h('h1', null, "Couldn't load"),
    h('p', null, S.error || 'Something went wrong.'),
    h('button', { class: 'btn primary', onclick: () => { if (!api) return location.reload(); S.mode = 'loading'; render(); refresh(); } }, 'Try again')));
}

/* ---------- signed-in app ---------- */

function viewApp() {
  const go = async (view) => {
    S.view = view;
    if (view === 'admin') { try { S.admin = await api.adminData(); } catch (e) { toast(e.message, true); S.view = 'links'; } }
    if (view === 'board') boardStart();
    render(); window.scrollTo(0, 0);
  };
  const tab = (view, label) => h('button', { class: 'tab' + (S.view === view ? ' on' : ''), 'aria-current': S.view === view ? 'page' : null, onclick: () => go(view) }, label);
  // The white button adds to whatever section is open. The board has its own tools, so it gets no button.
  const add = S.view === 'dictionary' ? ['Add word', () => wordDialog()] : S.view === 'board' ? null : ['Add link', () => linkDialog()];

  const nav = h('header', { class: 'nav' },
    h('button', { class: 'brand', onclick: () => go('links'), 'aria-label': 'Lunchbreak Links, home' }, brandMark(), h('span', null, 'Lunchbreak Links')),
    h('nav', { class: 'tabs', 'aria-label': 'Sections' },
      tab('links', 'Links'), tab('dictionary', 'Dictionary'), tab('board', 'Board'),
      S.me.is_admin && tab('admin', 'Admin')),
    h('button', { class: 'icon-btn chat-btn' + (chat.unread ? ' has-new' : ''), 'data-count': unreadLabel(), onclick: () => toggleChat(),
      'aria-label': chat.unread ? 'Chat, ' + unreadLabel() + ' unread' : 'Chat', title: 'Chat' }, icon('chat')),
    add && h('button', { class: 'btn primary', onclick: add[1], 'aria-label': add[0] }, icon('plus'), h('span', { class: 'label' }, add[0])),
    h('button', { class: 'avatar-btn', onclick: profileDialog, 'aria-label': 'Your profile' }, avatar(S.me)));

  return h('div', { class: 'wrap' },
    api.preview && h('div', { class: 'banner' }, 'Preview mode: this is sample data. Changes disappear when you reload the page.'),
    nav,
    S.view === 'admin' ? viewAdmin() : S.view === 'dictionary' ? viewDictionary() : S.view === 'board' ? viewBoard() : viewLinks());
}

function viewLinks() {
  const grid = h('div', { class: 'grid' });
  const count = (cid) => S.links.filter((l) => l.category_id === cid).length;

  const drawGrid = () => {
    const q = S.q.trim().toLowerCase();
    const shown = S.links.filter((l) => {
      if (S.filter !== 'all' && l.category_id !== S.filter) return false;
      if (!q) return true;
      const cat = byId(S.categories, l.category_id)?.name || '';
      return (l.name + ' ' + l.url + ' ' + cat).toLowerCase().includes(q);
    });
    if (!shown.length) {
      grid.className = 'grid';   // the empty message looks the same in both views
      grid.replaceChildren(S.links.length
        ? h('div', { class: 'empty' }, h('h3', null, 'No links match'), 'Try another category or search.')
        : h('div', { class: 'empty' }, h('h3', null, 'Nothing here yet'), 'Be the first to share something.',
            h('div', null, h('button', { class: 'btn primary', onclick: () => linkDialog() }, icon('plus'), 'Add link'))));
      return;
    }
    if (S.layout === 'list') {
      grid.className = 'list';
      grid.replaceChildren(...shown.flatMap((l, i) => (i ? [h('span', { class: 'list-div', 'aria-hidden': 'true' }), linkRow(l)] : [linkRow(l)])));
    } else {
      grid.className = 'grid';
      grid.replaceChildren(...shown.map(linkCard));
    }
  };

  // Grid / list switch, at the right end of the filter row; the filters sit on the left.
  const bar = h('div', { class: 'links-bar' });
  const layoutBtn = (v, label) => h('button', {
    type: 'button', class: S.layout === v ? 'on' : '', 'aria-pressed': String(S.layout === v), 'aria-label': label, title: label,
    onclick: () => { if (S.layout === v) return; S.layout = v; layoutSave(v); drawBar(); drawGrid(); },
  }, icon(v + 'view'));
  const drawBar = () => {
    bar.replaceChildren(chips, h('div', { class: 'view-switch', role: 'group', 'aria-label': 'Show links as' },
      layoutBtn('grid', 'Grid view'), layoutBtn('list', 'List view')));
  };

  const chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Filter by category' });
  const drawChips = () => {
    const chip = (id, label, n, color) => h('button', {
      class: 'chip' + (color ? '' : ' plain') + (S.filter === id ? ' on' : ''),
      vars: color ? { '--c': safeColor(color) } : null,
      'aria-pressed': String(S.filter === id),
      onclick: () => { S.filter = id; drawChips(); drawGrid(); },
    }, label, h('span', { class: 'n' }, n));
    chips.replaceChildren(chip('all', 'All', S.links.length), ...S.categories.map((c) => chip(c.id, c.name, count(c.id), c.color)));
  };

  drawChips(); drawBar(); drawGrid();
  typerStart();
  return h('main', null,
    h('section', { class: 'hero' },
      h('h1', null, 'Take a break, ' + S.me.display_name.trim().split(/\s+/)[0] + '.'),
      h('p', { class: 'typed', 'aria-hidden': 'true' }, typer.text.slice(0, typer.shown)),
      h('label', { class: 'search' }, icon('search'),
        h('input', { type: 'search', placeholder: 'Search links', 'aria-label': 'Search links', value: S.q,
          oninput: (e) => { S.q = e.target.value; drawGrid(); } }))),
    bar, grid);
}

function linkCard(l) {
  const cat = byId(S.categories, l.category_id);
  const who = byId(S.profiles, l.added_by);
  return h('article', { class: 'card' },
    h('a', { class: 'card-link', href: cleanUrl(l.url) || '#', target: '_blank', rel: 'noopener noreferrer' },
      h('span', { class: 'card-top' },
        h('span', { class: 'chip', vars: { '--c': safeColor(cat?.color) } }, cat?.name || 'Uncategorised'),
        isNew(l) && h('span', { class: 'new-badge' }, 'New')),
      siteIcon(l.url),
      h('h3', null, l.name),
      h('span', { class: 'host' }, hostOf(l.url), icon('out'))),
    h('div', { class: 'card-foot' },
      avatar(who, 'sm'),
      h('span', { class: 'who' }, (who?.display_name || 'Former member') + ' · ' + ago(l.created_at)),
      canEdit(l) && h('div', { class: 'card-actions' },
        h('button', { class: 'icon-btn', 'aria-label': 'Edit ' + l.name, title: 'Edit', onclick: () => linkDialog(l) }, icon('edit')),
        h('button', { class: 'icon-btn', 'aria-label': 'Delete ' + l.name, title: 'Delete',
          onclick: () => confirmDialog('Delete this link?', '"' + l.name + '" will be removed for everyone.', 'Delete', () => act(() => api.deleteLink(l.id), 'Link deleted')) }, icon('trash')))));
}

/** One link as a row of the list view: icon, name over website, category, who added it, and Edit/Delete. */
function linkRow(l) {
  const cat = byId(S.categories, l.category_id);
  const who = byId(S.profiles, l.added_by);
  return h('div', { class: 'lrow' },
    h('a', { class: 'lrow-link', href: cleanUrl(l.url) || '#', target: '_blank', rel: 'noopener noreferrer' },
      siteIcon(l.url),
      h('span', { class: 'lrow-text' },
        h('span', { class: 'lrow-name' }, h('span', null, l.name), isNew(l) && h('span', { class: 'new-badge' }, 'New')),
        h('span', { class: 'host' }, hostOf(l.url), icon('out')))),
    h('span', { class: 'lrow-cat' }, h('span', { class: 'chip', vars: { '--c': safeColor(cat?.color) } }, cat?.name || 'Uncategorised')),
    h('span', { class: 'lrow-who' }, avatar(who, 'sm'), h('span', null, (who?.display_name || 'Former member') + ' · ' + ago(l.created_at))),
    h('span', { class: 'lrow-actions' }, canEdit(l) && [
      h('button', { class: 'icon-btn', 'aria-label': 'Edit ' + l.name, title: 'Edit', onclick: () => linkDialog(l) }, icon('edit')),
      h('button', { class: 'icon-btn', 'aria-label': 'Delete ' + l.name, title: 'Delete',
        onclick: () => confirmDialog('Delete this link?', '"' + l.name + '" will be removed for everyone.', 'Delete', () => act(() => api.deleteLink(l.id), 'Link deleted')) }, icon('trash'))]));
}

/* ---------- dictionary ---------- *
 * Words that don't exist, or just sound odd, that someone said. Anyone can add one. */

const canEditWord = (w) => S.me && (S.me.is_admin || w.added_by === S.me.id);

function viewDictionary() {
  const head = (extra) => h('section', { class: 'hero' },
    h('h1', null, 'Dictionary'),
    h('p', null, 'Words we made up, misheard, or just like the sound of.'),
    extra);

  if (S.words === null) {
    return h('main', null, head(),
      h('div', { class: 'empty' }, h('h3', null, "The dictionary isn't switched on yet"), 'It needs one setup step in the database first.'));
  }

  const grid = h('div', { class: 'grid words' });
  const draw = () => {
    const q = S.wq.trim().toLowerCase();
    const shown = S.words
      .filter((w) => !q || (w.word + ' ' + w.meaning + ' ' + w.said_by).toLowerCase().includes(q))
      .sort((a, b) => a.word.localeCompare(b.word, undefined, { sensitivity: 'base' }));
    if (!shown.length) {
      grid.replaceChildren(S.words.length
        ? h('div', { class: 'empty' }, h('h3', null, 'No words match'), 'Try another search.')
        : h('div', { class: 'empty' }, h('h3', null, 'No words yet'), 'Heard a good one? Write it down before it gets lost.',
            h('div', null, h('button', { class: 'btn primary', onclick: () => wordDialog() }, icon('plus'), 'Add word'))));
      return;
    }
    grid.replaceChildren(...shown.map(wordCard));
  };
  draw();

  return h('main', null,
    head(h('label', { class: 'search' }, icon('search'),
      h('input', { type: 'search', placeholder: 'Search words', 'aria-label': 'Search words', value: S.wq,
        oninput: (e) => { S.wq = e.target.value; draw(); } }))),
    grid);
}

function wordCard(w) {
  const who = byId(S.profiles, w.added_by);
  return h('article', { class: 'card word' },
    h('h3', null, w.word),
    w.meaning ? h('p', { class: 'meaning' }, w.meaning) : h('p', { class: 'meaning none-yet' }, 'No explanation. It speaks for itself.'),
    w.said_by && h('p', { class: 'said' }, 'Said by ' + w.said_by),
    h('div', { class: 'card-foot' },
      avatar(who, 'sm'),
      h('span', { class: 'who' }, (who?.display_name || 'Former member') + ' · ' + ago(w.created_at)),
      canEditWord(w) && h('div', { class: 'card-actions' },
        h('button', { class: 'icon-btn', 'aria-label': 'Edit ' + w.word, title: 'Edit', onclick: () => wordDialog(w) }, icon('edit')),
        h('button', { class: 'icon-btn', 'aria-label': 'Delete ' + w.word, title: 'Delete',
          onclick: () => confirmDialog('Delete this word?', '"' + w.word + '" will be removed for everyone.', 'Delete', () => act(() => api.deleteWord(w.id), 'Word deleted')) }, icon('trash')))));
}

function wordDialog(entry) {
  if (S.words === null) { toast("The dictionary isn't switched on yet.", true); return; }
  dialog((close) => {
    const err = h('p', { class: 'err', role: 'alert' });
    const word = h('input', { class: 'input', maxLength: 60, placeholder: 'e.g. Snaccident', value: entry?.word || '' });
    const meaning = h('textarea', { class: 'input area', maxLength: 500, rows: 3, placeholder: 'What it means, or the story behind it', value: entry?.meaning || '' });
    const said = h('input', { class: 'input', maxLength: 40, placeholder: 'A name, if they are fine with it', value: entry?.said_by || '' });
    const save = h('button', { class: 'btn primary', type: 'submit' }, 'Save');

    // Same idea as the duplicate warning for links: tell people when the word is already in.
    const dup = h('p', { class: 'warn', role: 'status' });
    const checkDup = () => {
      const v = word.value.trim().toLowerCase();
      const twin = v && S.words.find((x) => x.id !== entry?.id && x.word.trim().toLowerCase() === v);
      const who = twin && byId(S.profiles, twin.added_by)?.display_name;
      dup.textContent = twin ? 'Already in the dictionary' + (who ? ', added by ' + who : '') + '.' : '';
      save.textContent = twin ? (entry ? 'Save anyway' : 'Add anyway') : 'Save';
    };
    word.addEventListener('input', checkDup);
    checkDup();

    const form = h('form', {
      novalidate: true, class: 'dlg-in',
      onsubmit: async (e) => {
        e.preventDefault();
        const data = { word: word.value.trim(), meaning: meaning.value.trim(), said_by: said.value.trim() };
        if (!data.word) { err.textContent = 'Type the word.'; word.focus(); return; }
        save.disabled = true;
        const done = await act(() => (entry ? api.updateWord(entry.id, data) : api.addWord(data)), entry ? 'Word updated' : 'Word added');
        if (done) close(); else save.disabled = false;
      },
    },
      h('h2', null, entry ? 'Edit word' : 'Add a word'),
      h('label', { class: 'field' }, h('span', null, 'Word'), word),
      dup,
      h('label', { class: 'field' }, h('span', null, 'Explanation (optional)'), meaning),
      h('label', { class: 'field' }, h('span', null, 'Who said it (optional)'), said),
      err,
      h('div', { class: 'dlg-actions' }, h('button', { class: 'btn', type: 'button', onclick: close }, 'Cancel'), save));
    form.style.padding = '0';
    return form;
  });
}

/* ---------- board ---------- *
 * One shared drawing board. Every finished piece of a line is saved as a "stroke", and
 * everyone who has the board open gets it straight away. The board element is built once
 * and kept, so a line you are in the middle of drawing survives the page redrawing. */

const BOARD_W = 1600, BOARD_H = 1000, BOARD_BG = '#4a4f5a';   // the board is always 1600 x 1000 inside, whatever size it is shown at; slate grey
const PENS = [
  ['#1b1b1f', 'Black'], ['#ffffff', 'White'], ['#7a4a22', 'Brown'], ['#d93636', 'Red'], ['#ea6a10', 'Orange'],
  ['#e0a800', 'Yellow'], ['#22924f', 'Green'], ['#2f6fe0', 'Blue'], ['#7a52e0', 'Purple'], ['#e8489a', 'Pink'],
];
const PEN_SEND_MS = 60;   // how often your pointer position is sent to others while it is over the board
const TAG_IDLE_MS = 20000; // someone's pointer disappears if it hasn't moved for this long (or at once when they leave the board)
const PEN_SIZES = [4, 10, 22];
const STROKE_MAX = 120;   // points per saved piece: long lines are sent in pieces so others see them while you draw

const board = { status: 'idle',   // idle | loading | ok | off (off = the board table isn't in the database yet)
  el: null, canvas: null, ctx: null, tools: null, stop: null,
  strokes: [], live: null, color: PENS[0][0], size: PEN_SIZES[1], erasing: false, queued: false, lastFail: 0,
  stage: null, who: null, tags: new Map(), lastSent: 0, hoverQueued: false, hoverAt: null,
  here: null, people: [] };   // the "Here now" row, and the ids of everyone with the board open

function viewBoard() {
  const head = h('div', { class: 'page-head' }, h('h1', null, 'Board'),
    h('p', null, 'One board for everyone. Draw something, and whoever has it open sees it too.'));
  if (board.status === 'off') {
    return h('main', null, head,
      h('div', { class: 'empty' }, h('h3', null, "The board isn't switched on yet"), 'It needs one setup step in the database first.'));
  }
  if (!board.el) boardBuild();
  return h('main', null, head, board.el);
}

async function boardStart() {
  if (board.status === 'ok' || board.status === 'loading') return;
  board.status = 'loading';
  if (!board.el) boardBuild();
  try {
    board.strokes = await api.loadStrokes();
  } catch {
    board.status = 'off';
    if (S.view === 'board') render();
    return;
  }
  board.stop = api.subscribeBoard(boardAdd, boardRemove, boardPen, boardHere, S.me?.id);
  board.status = 'ok';
  boardRedraw();
}

function boardStop() {
  board.stop?.();
  for (const t of board.tags.values()) clearTimeout(t.timer);
  board.tags.clear();
  Object.assign(board, { status: 'idle', el: null, canvas: null, ctx: null, tools: null, stop: null, strokes: [], live: null, stage: null, who: null, here: null, people: [] });
}

/** Fetches the board again, keeping any of your own pieces that are still on their way to the database. */
async function boardReload() {
  if (board.status !== 'ok') return;
  try {
    const rows = await api.loadStrokes();
    board.strokes = [...rows, ...board.strokes.filter((x) => x.id == null)];
    boardRedraw();
  } catch { /* keep what is on screen */ }
}

function strokePaint(ctx, st) {
  const p = st.points;
  if (!Array.isArray(p) || p.length < 2) return;
  const erase = st.color === 'erase';
  ctx.globalCompositeOperation = erase ? 'destination-out' : 'source-over';
  ctx.strokeStyle = erase ? '#000' : safeColor(st.color);
  ctx.lineWidth = Math.min(80, Math.max(1, Number(st.size) || 4));
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(p[0], p[1]);
  if (p.length < 4) ctx.lineTo(p[0] + 0.01, p[1]);   // a single tap makes a dot
  for (let i = 2; i + 1 < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
  ctx.stroke();
}

function boardRedraw() {
  if (!board.ctx) return;
  board.ctx.clearRect(0, 0, BOARD_W, BOARD_H);
  for (const st of board.strokes) strokePaint(board.ctx, st);
  if (board.live) strokePaint(board.ctx, board.live);
}

/** Several changes arriving at once (for example the board being cleared) cause one redraw, not hundreds. */
function boardRedrawSoon() {
  if (board.queued) return;
  board.queued = true;
  requestAnimationFrame(() => { board.queued = false; boardRedraw(); });
}

// Saved strokes go in the order the database got them; pieces still on their way stay on top.
const strokeOrder = (a, b) => (a.id == null ? (b.id == null ? 0 : 1) : b.id == null ? -1 : a.id - b.id);

function boardAdd(row) {
  if (board.status !== 'ok' || board.strokes.some((x) => x.id === row.id)) return;
  board.strokes.push({ id: row.id, user_id: row.user_id, color: row.color, size: row.size, points: row.points });
  board.strokes.sort(strokeOrder);
  boardRedrawSoon();
}

function boardRemove(id) {
  if (board.status !== 'ok') return;
  board.strokes = board.strokes.filter((x) => x.id !== id);
  boardRedrawSoon();
}

/** Saves one finished piece of a line. It is already on your screen; this sends it to everyone else. */
async function boardCommit(st) {
  board.strokes.push(st);   // no id yet: it counts as "on its way"
  try {
    const row = await api.addStroke({ color: st.color, size: st.size, points: st.points });
    if (board.strokes.some((x) => x.id === row.id)) board.strokes = board.strokes.filter((x) => x !== st);   // the live update got here first
    else { st.id = row.id; st.user_id = row.user_id; board.strokes.sort(strokeOrder); }
  } catch (e) {
    board.strokes = board.strokes.filter((x) => x !== st);
    boardRedrawSoon();
    if (Date.now() - board.lastFail > 5000) { board.lastFail = Date.now(); toast("Couldn't save what you drew. " + e.message, true); }
  }
}

function boardBuild() {
  const canvas = h('canvas', { class: 'board-canvas', width: BOARD_W, height: BOARD_H, 'aria-label': 'Shared drawing board' });
  board.canvas = canvas;
  board.ctx = canvas.getContext('2d');

  const at = (e) => {
    const r = canvas.getBoundingClientRect();
    return [Math.round((e.clientX - r.left) * BOARD_W / r.width), Math.round((e.clientY - r.top) * BOARD_H / r.height)];
  };
  const finish = (carryOn) => {
    const st = board.live;
    if (!st) return;
    board.live = carryOn ? { color: st.color, size: st.size, points: st.points.slice(-2) } : null;   // the next piece starts where this one ended
    boardCommit(st);
  };
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button || board.status !== 'ok') return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    board.live = { color: board.erasing ? 'erase' : board.color, size: board.erasing ? board.size * 3 : board.size, points: at(e) };
    strokePaint(board.ctx, board.live);
    whoHide();
    penSend(board.live.points, true);
  });
  canvas.addEventListener('pointermove', (e) => {
    const st = board.live;
    if (!st) { penSend(at(e)); if (e.pointerType === 'mouse') whoSoon(at(e), e); return; }
    const [x, y] = at(e), n = st.points.length;
    penSend([x, y]);
    if (st.points[n - 2] === x && st.points[n - 1] === y) return;
    st.points.push(x, y);
    strokePaint(board.ctx, { color: st.color, size: st.size, points: st.points.slice(-4) });   // paint only the new bit
    if (st.points.length >= STROKE_MAX * 2) finish(true);
  });
  for (const ev of ['pointerup', 'pointercancel']) canvas.addEventListener(ev, () => {
    if (board.live && S.me) api.sendPen({ uid: S.me.id, up: true });
    finish(false);
  });
  canvas.addEventListener('pointerleave', () => {
    whoHide();
    if (S.me && board.status === 'ok') api.sendPen({ uid: S.me.id, out: true });   // your pointer left the board: others stop showing it
  });

  board.who = h('div', { class: 'board-who', hidden: true });
  board.stage = h('div', { class: 'board-stage' }, canvas, board.who);
  board.tools = h('div', { class: 'board-tools' });
  board.here = h('div', { class: 'board-here', 'aria-live': 'polite' });
  board.el = h('div', { class: 'board' }, board.here, board.tools, board.stage);
  boardTools();
  boardHereDraw();
}

function boardTools() {
  boardCursor();
  const pick = (change) => () => { Object.assign(board, change); boardTools(); };
  board.tools.replaceChildren(
    h('div', { class: 'swatches', role: 'group', 'aria-label': 'Pen colour' }, PENS.map(([c, name]) => h('button', {
      type: 'button', class: 'swatch' + (!board.erasing && board.color === c ? ' on' : ''), vars: { '--c': c },
      'aria-label': name, title: name, 'aria-pressed': String(!board.erasing && board.color === c), onclick: pick({ color: c, erasing: false }) })),
      colourWheel()),
    h('div', { class: 'pen-sizes', role: 'group', 'aria-label': 'Pen size' }, PEN_SIZES.map((n, i) => h('button', {
      type: 'button', class: 'pen-size' + (board.size === n ? ' on' : ''), vars: { '--d': (6 + i * 5) + 'px' },
      'aria-label': ['Thin', 'Medium', 'Thick'][i], title: ['Thin', 'Medium', 'Thick'][i], 'aria-pressed': String(board.size === n), onclick: pick({ size: n }) }))),
    h('button', { type: 'button', class: 'btn small' + (board.erasing ? ' active' : ''), 'aria-pressed': String(board.erasing), onclick: pick({ erasing: !board.erasing }) }, 'Eraser'),
    h('span', { class: 'gap' }),
    h('button', { type: 'button', class: 'btn small', onclick: boardSave }, 'Save as image'),
    h('button', { type: 'button', class: 'btn small danger',
      onclick: () => confirmDialog('Clear the board?', 'Everything on it is erased for everyone. Save it as an image first if you want to keep it.', 'Clear', async () => {
        try { await api.clearBoard(); board.strokes = []; boardRedraw(); toast('Board cleared'); } catch (e) { toast(e.message, true); }
      }) }, 'Clear'));
}

/** The rainbow swatch: opens the computer's colour picker for any other shade. */
function colourWheel() {
  const custom = !PENS.some(([c]) => c === board.color);
  const on = !board.erasing && custom;
  const input = h('input', { type: 'color', value: custom ? board.color : '#ff8800', 'aria-label': 'Any other colour' });
  const wrap = h('label', { class: 'swatch wheel' + (on ? ' on' : '') + (custom ? ' picked' : ''), title: 'Any other colour', vars: custom ? { '--pick': board.color } : null }, input);
  // While the picker is open the toolbar is left alone (rebuilding it would close the picker); it catches up on "change".
  input.addEventListener('input', () => {
    Object.assign(board, { color: input.value.toLowerCase(), erasing: false });
    wrap.style.setProperty('--pick', board.color);
    board.tools.querySelectorAll('.swatch.on').forEach((x) => x.classList.remove('on'));
    wrap.classList.add('on', 'picked');
    boardCursor();
  });
  input.addEventListener('change', () => boardTools());
  return wrap;
}

/** Tells everyone else where your pen is, at most every PEN_SEND_MS. */
function penSend(pt, now) {
  if (!S.me || (!now && Date.now() - board.lastSent < PEN_SEND_MS)) return;
  board.lastSent = Date.now();
  api.sendPen({ uid: S.me.id, x: pt[0], y: pt[1] });
}

/** Someone else's pointer moved over the board: show (or move) their pointer and name tag.
 *  It goes away when their pointer leaves the board, or after a while without moving. */
function boardPen(p) {
  if (!board.stage || !p || p.uid === S.me?.id) return;
  const who = byId(S.profiles, p.uid);
  if (!who) return;   // only people on the site get a tag
  let t = board.tags.get(p.uid);
  if (p.out) { if (t) { clearTimeout(t.timer); tagDrop(p.uid); } return; }
  if (p.up) return;   // they stopped drawing; the pointer stays where it is
  const x = Number(p.x), y = Number(p.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return;
  if (!t) {
    t = { el: h('div', { class: 'board-tag', 'aria-hidden': 'true', vars: { '--c': safeColor(who.avatar_color) } },
      avatar(who, 'sm'), h('span', null, firstName(who.display_name))) };
    board.tags.set(p.uid, t);
    board.stage.append(t.el);
  }
  t.el.style.left = (Math.min(BOARD_W, Math.max(0, x)) / BOARD_W * 100) + '%';
  t.el.style.top = (Math.min(BOARD_H, Math.max(0, y)) / BOARD_H * 100) + '%';
  t.el.classList.remove('gone');
  clearTimeout(t.timer);
  t.timer = setTimeout(() => tagDrop(p.uid), TAG_IDLE_MS);
}

function tagDrop(uid) {
  const t = board.tags.get(uid);
  if (!t || t.el.classList.contains('gone')) return;
  t.el.classList.add('gone');
  t.timer = setTimeout(() => { t.el.remove(); board.tags.delete(uid); }, 300);
}

const firstName = (n) => String(n || 'Member').trim().split(/\s+/)[0];

/** Who has the board open right now changed. Anyone who left also loses their pointer. */
function boardHere(ids) {
  board.people = [...new Set(ids)].filter((id) => byId(S.profiles, id));
  for (const id of board.tags.keys()) if (!board.people.includes(id)) tagDrop(id);
  boardHereDraw();
}

/** The "Here now" row above the toolbar: you first, then everyone else with the board open. */
function boardHereDraw() {
  if (!board.here) return;
  const ids = board.people.length ? board.people : S.me ? [S.me.id] : [];
  const sorted = [...ids].sort((a, b) => (a === S.me?.id ? -1 : b === S.me?.id ? 1 : 0));
  board.here.replaceChildren(h('span', { class: 'board-here-label' }, 'Here now'),
    ...sorted.map((id) => {
      const p = byId(S.profiles, id);
      return h('span', { class: 'board-person' }, avatar(p, 'sm'), h('span', null, id === S.me?.id ? 'You' : firstName(p?.display_name)));
    }));
}

/* The pointer over the board: a pencil whose tip is the current pen colour, or an eraser. */
const CURSOR_EDGE = '#0a0a0c';
function pencilCursor(color) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g transform="rotate(-45 16 16)" stroke="${CURSOR_EDGE}" stroke-width="2" stroke-linejoin="round">`
    + `<path d="M9 12 H27 a4 4 0 0 1 0 8 H9 Z" fill="#fff"/><path d="M9 12 L2 16 L9 20 Z" fill="${color}"/></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 6 26, crosshair`;
}
function eraserCursor() {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><g transform="rotate(-45 16 16)" stroke="${CURSOR_EDGE}" stroke-width="2" stroke-linejoin="round">`
    + `<path d="M4 9 H16 V23 H4 a2 2 0 0 1 -2 -2 V11 a2 2 0 0 1 2 -2 Z" fill="#f2547d"/><path d="M16 9 H28 a2 2 0 0 1 2 2 V21 a2 2 0 0 1 -2 2 H16 Z" fill="#fff"/></g></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 16 16, crosshair`;
}
function boardCursor() {
  if (board.canvas) board.canvas.style.cursor = board.erasing ? eraserCursor() : pencilCursor(safeColor(board.color));
}

/* Hovering a finished line shows who drew it (mouse only; phones have no hover). */
function whoSoon(pt, e) {
  board.hoverAt = [pt, e.clientX, e.clientY];
  if (board.hoverQueued) return;
  board.hoverQueued = true;
  requestAnimationFrame(() => { board.hoverQueued = false; if (board.hoverAt) whoShow(...board.hoverAt); });
}

function whoShow([x, y], cx, cy) {
  if (!board.who || board.live) return;
  const st = strokeAt(x, y);
  if (!st) return whoHide();
  const who = byId(S.profiles, st.user_id);
  board.who.replaceChildren(avatar(who, 'sm'), h('span', null, who ? who.display_name : 'Someone who left'));
  const r = board.stage.getBoundingClientRect();
  board.who.style.left = (cx - r.left) + 'px';
  board.who.style.top = (cy - r.top) + 'px';
  board.who.hidden = false;
}

function whoHide() { if (board.who) board.who.hidden = true; }

/** The newest visible line under the point, or null. Rubbed-out spots don't count. */
function strokeAt(x, y) {
  let hit = null;
  for (let i = board.strokes.length - 1; i >= 0 && !hit; i--) {
    const st = board.strokes[i], p = st.points;
    if (st.color === 'erase' || !Array.isArray(p) || !st.user_id) continue;
    const reach = (Number(st.size) || 4) / 2 + 4;
    if (p.length < 4) { if (Math.hypot(p[0] - x, p[1] - y) <= reach) hit = st; continue; }
    for (let j = 0; j + 3 < p.length; j += 2) if (segDist(x, y, p[j], p[j + 1], p[j + 2], p[j + 3]) <= reach) { hit = st; break; }
  }
  if (!hit) return null;
  // Is there still paint here? Thin lines are hard to hit exactly, so they skip this check.
  const px = board.ctx.getImageData(Math.min(BOARD_W - 1, Math.max(0, x)), Math.min(BOARD_H - 1, Math.max(0, y)), 1, 1).data;
  return px[3] > 0 || hit.size < 8 ? hit : null;
}

function segDist(x, y, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay, len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len)) : 0;
  return Math.hypot(x - (ax + t * dx), y - (ay + t * dy));
}

/** Downloads the board as a picture, on the same paper colour it has on the site. */
function boardSave() {
  const out = h('canvas', { width: BOARD_W, height: BOARD_H });
  const ctx = out.getContext('2d');
  ctx.fillStyle = BOARD_BG;
  ctx.fillRect(0, 0, BOARD_W, BOARD_H);
  ctx.drawImage(board.canvas, 0, 0);
  out.toBlob((blob) => {
    if (!blob) { toast("Couldn't make the image.", true); return; }
    const url = URL.createObjectURL(blob);
    const a = h('a', { href: url, download: 'lunchbreak-board-' + new Date().toISOString().slice(0, 10) + '.png' });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }, 'image/png');
}

/* ---------- dialogs ---------- */

function dialog(build) {
  const d = h('dialog', { class: 'dlg' });
  const close = () => d.close();
  d.append(h('div', { class: 'dlg-in' }, build(close)));
  d.addEventListener('click', (e) => { if (e.target === d) d.close(); }); // click outside = cancel
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  return d;
}

function confirmDialog(title, text, label, onYes) {
  dialog((close) => [
    h('h2', null, title),
    h('p', { class: 'sub' }, text),
    h('div', { class: 'dlg-actions' },
      h('button', { class: 'btn', onclick: close }, 'Cancel'),
      h('button', { class: 'btn danger', onclick: async () => { close(); await onYes(); } }, label)),
  ]);
}

function linkDialog(link) {
  if (!S.categories.length) { toast('There are no categories yet. Ask the admin to add one.', true); return; }
  dialog((close) => {
    const err = h('p', { class: 'err', role: 'alert' });
    const name = h('input', { class: 'input', maxLength: 80, placeholder: 'e.g. GeoGuessr', value: link?.name || '' });
    const url = h('input', { class: 'input', inputMode: 'url', maxLength: 2000, placeholder: 'https://…', value: link?.url || '' });
    const cat = h('select', { class: 'input' },
      !link && h('option', { value: '' }, 'Choose a category'),
      S.categories.map((c) => h('option', { value: c.id, selected: link ? link.category_id === c.id : S.filter === c.id }, c.name)));
    const save = h('button', { class: 'btn primary', type: 'submit' }, 'Save');

    // Duplicate warning: shown as soon as the address matches a link that is already on the site.
    const dup = h('p', { class: 'warn', role: 'status' });
    const checkDup = () => {
      const clean = cleanUrl(url.value);
      const twin = clean && S.links.find((x) => x.id !== link?.id && sameUrlKey(x.url) === sameUrlKey(clean));
      if (twin) {
        const where = byId(S.categories, twin.category_id)?.name;
        const who = byId(S.profiles, twin.added_by)?.display_name;
        dup.textContent = 'Already on the site: "' + twin.name + '"' + (where ? ' in ' + where : '') + (who ? ', added by ' + who : '') + '.';
      } else dup.textContent = '';
      save.textContent = twin ? (link ? 'Save anyway' : 'Add anyway') : 'Save';
    };
    url.addEventListener('input', checkDup);
    checkDup();

    const form = h('form', {
      novalidate: true, class: 'dlg-in',
      onsubmit: async (e) => {
        e.preventDefault();
        const data = { name: name.value.trim(), url: cleanUrl(url.value), category_id: cat.value };
        if (!data.name) { err.textContent = 'Give the link a name.'; name.focus(); return; }
        if (!data.url) { err.textContent = 'Enter a web address, like https://example.com.'; url.focus(); return; }
        if (!data.category_id) { err.textContent = 'Choose a category.'; cat.focus(); return; }
        save.disabled = true;
        const done = await act(() => (link ? api.updateLink(link.id, data) : api.addLink(data)), link ? 'Link updated' : 'Link added');
        if (done) close(); else save.disabled = false;
      },
    },
      h('h2', null, link ? 'Edit link' : 'Add a link'),
      h('label', { class: 'field' }, h('span', null, 'Name'), name),
      h('label', { class: 'field' }, h('span', null, 'URL'), url),
      dup,
      h('label', { class: 'field' }, h('span', null, 'Category'), cat),
      err,
      h('div', { class: 'dlg-actions' }, h('button', { class: 'btn', type: 'button', onclick: close }, 'Cancel'), save));
    form.style.padding = '0';
    return form;
  });
}

function pickers(state, withEmoji) {
  const box = h('div', null);
  const draw = () => {
    box.replaceChildren(
      withEmoji && h('div', { class: 'field' }, h('span', null, 'Avatar'),
        h('div', { class: 'emojis' }, EMOJIS.map((e) => h('button', {
          type: 'button', class: 'emoji' + (state.avatar_emoji === e ? ' on' : ''), 'aria-label': e ? 'Emoji ' + e : 'Use initials',
          onclick: () => { state.avatar_emoji = e; draw(); },
        }, e || 'Aa')))),
      h('div', { class: 'field' }, h('span', null, 'Colour'),
        h('div', { class: 'swatches' }, COLORS.map((c) => h('button', {
          type: 'button', class: 'swatch' + (state.avatar_color === c ? ' on' : ''), vars: { '--c': c }, 'aria-label': 'Colour ' + c,
          onclick: () => { state.avatar_color = c; draw(); },
        })))));
    state.onchange?.();
  };
  draw();
  return box;
}

function profileDialog() {
  dialog((close) => {
    const st = { display_name: S.me.display_name, avatar_emoji: S.me.avatar_emoji || '', avatar_color: safeColor(S.me.avatar_color) };
    const err = h('p', { class: 'err', role: 'alert' });
    const name = h('input', { class: 'input', maxLength: 40, value: st.display_name, oninput: (e) => { st.display_name = e.target.value; st.onchange(); } });
    const head = h('div', { class: 'profile-head' });
    st.onchange = () => head.replaceChildren(avatar(st, 'lg'), h('div', null, h('h2', null, 'Your profile'), h('p', { class: 'sub' }, S.me.is_admin ? 'Admin' : 'Member')));
    const pick = pickers(st, true);
    const save = h('button', { class: 'btn primary', type: 'submit' }, 'Save');
    const form = h('form', {
      novalidate: true, class: 'dlg-in',
      onsubmit: async (e) => {
        e.preventDefault();
        const display_name = name.value.trim();
        if (!display_name) { err.textContent = 'Enter a name.'; return; }
        save.disabled = true;
        const done = await act(() => api.updateProfile({ display_name, avatar_emoji: st.avatar_emoji, avatar_color: st.avatar_color }), 'Profile saved');
        if (done) close(); else save.disabled = false;
      },
    },
      head,
      h('label', { class: 'field' }, h('span', null, 'Display name'), name),
      pick, err,
      h('div', { class: 'dlg-actions' },
        h('button', { class: 'btn ghost left', type: 'button', onclick: async () => { close(); await api.signOut(); S.view = 'links'; refresh(); } }, 'Sign out'),
        h('button', { class: 'btn', type: 'button', onclick: close }, 'Cancel'), save));
    form.style.padding = '0';
    return form;
  });
}

function categoryDialog(cat) {
  dialog((close) => {
    const used = new Set(S.categories.map((c) => c.color));
    const st = { avatar_color: safeColor(cat?.color || COLORS.find((c) => !used.has(c))) };
    const err = h('p', { class: 'err', role: 'alert' });
    const name = h('input', { class: 'input', maxLength: 30, placeholder: 'e.g. Inspiration', value: cat?.name || '' });
    const save = h('button', { class: 'btn primary', type: 'submit' }, 'Save');
    const form = h('form', {
      novalidate: true, class: 'dlg-in',
      onsubmit: async (e) => {
        e.preventDefault();
        const data = { name: name.value.trim(), color: st.avatar_color };
        if (!data.name) { err.textContent = 'Give the category a name.'; return; }
        save.disabled = true;
        const done = await act(() => (cat ? api.updateCategory(cat.id, data) : api.addCategory(data)), cat ? 'Category updated' : 'Category added');
        if (done) close(); else save.disabled = false;
      },
    },
      h('h2', null, cat ? 'Edit category' : 'New category'),
      h('label', { class: 'field' }, h('span', null, 'Name'), name),
      pickers(st, false), err,
      h('div', { class: 'dlg-actions' }, h('button', { class: 'btn', type: 'button', onclick: close }, 'Cancel'), save));
    form.style.padding = '0';
    return form;
  });
}

/* ---------- admin ---------- */

function viewAdmin() {
  const siteUrl = location.origin + location.pathname;
  const inviteText = (email) =>
    `Hi! You're invited to Lunchbreak Links, our little page for sharing games and useful links.\n\n` +
    `Open ${siteUrl} and click "Continue with Google", using this account: ${email}.`;

  /* Members */
  const members = h('section', { class: 'section' },
    h('h2', null, 'Members'),
    h('p', null, 'People who can see and add links.'),
    h('div', { class: 'rows' }, S.admin.members.map((m) => h('div', { class: 'row' },
      avatar(m),
      h('div', { class: 'main' }, h('b', null, m.display_name), h('small', null, m.email)),
      m.is_admin && h('span', { class: 'badge' }, 'Admin'),
      m.id !== S.me.id && h('button', { class: 'btn small danger',
        onclick: () => confirmDialog('Remove ' + m.display_name + '?', 'They lose access straight away. Links they added stay on the site.', 'Remove',
          () => act(() => api.removeMember(m.id), 'Member removed')) }, 'Remove')))));

  /* Invitations */
  const email = h('input', { class: 'input', type: 'email', placeholder: 'colleague@company.com', 'aria-label': 'Email to invite' });
  const invite = h('section', { class: 'section' },
    h('h2', null, 'Invitations'),
    h('p', null, 'Only invited Google accounts can sign in. Adding one does not send an email by itself: use "Email invite" to send it from your own mail.'),
    h('form', { class: 'inline-form', novalidate: true,
      onsubmit: async (e) => {
        e.preventDefault();
        const v = email.value.trim().toLowerCase();
        if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) { toast('Enter a valid email address.', true); return; }
        await act(() => api.invite(v), 'Invitation added');
      } }, email, h('button', { class: 'btn primary', type: 'submit' }, 'Invite')),
    h('div', { class: 'rows' }, S.admin.pending.length
      ? S.admin.pending.map((i) => h('div', { class: 'row' },
          h('div', { class: 'main' }, h('b', null, i.email), h('small', null, 'Invited ' + ago(i.created_at) + ' · not signed in yet')),
          h('div', { class: 'acts' },
            h('a', { class: 'btn small', href: 'mailto:' + i.email + '?subject=' + encodeURIComponent('Your invite to Lunchbreak Links') + '&body=' + encodeURIComponent(inviteText(i.email)) }, 'Email invite'),
            h('button', { class: 'btn small', onclick: async () => {
              try { await navigator.clipboard.writeText(inviteText(i.email)); toast('Invite text copied'); } catch { toast("Couldn't copy. Use Email invite instead.", true); }
            } }, 'Copy'),
            h('button', { class: 'btn small danger', onclick: () => act(() => api.revokeInvite(i.email), 'Invitation revoked') }, 'Revoke'))))
      : h('div', { class: 'none' }, 'No pending invitations.')));

  /* Categories */
  const cats = h('section', { class: 'section' },
    h('h2', null, 'Categories'),
    h('p', null, 'Every link belongs to one category. A category can be deleted once it has no links.'),
    h('div', { class: 'rows' }, S.categories.map((c) => {
      const n = S.links.filter((l) => l.category_id === c.id).length;
      return h('div', { class: 'row' },
        h('div', { class: 'main' }, h('span', { class: 'chip', vars: { '--c': safeColor(c.color) } }, c.name), h('small', null, n === 1 ? '1 link' : n + ' links')),
        h('div', { class: 'acts' },
          h('button', { class: 'btn small', onclick: () => categoryDialog(c) }, 'Edit'),
          h('button', { class: 'btn small danger', disabled: n > 0, title: n > 0 ? 'Move or delete its links first' : null,
            onclick: () => confirmDialog('Delete "' + c.name + '"?', 'The category will be removed for everyone.', 'Delete', () => act(() => api.deleteCategory(c.id), 'Category deleted')) }, 'Delete')));
    })),
    h('div', null, h('button', { class: 'btn small', onclick: () => categoryDialog() }, icon('plus'), 'New category')));
  cats.lastChild.style.marginTop = '12px';

  return h('main', null,
    h('div', { class: 'page-head' }, h('h1', null, 'Admin'), h('p', null, 'Manage who is in, and how links are organised.')),
    h('div', { class: 'sections' }, members, invite, cats));
}

/* ---------- chat ---------- *
 * One shared room in a slide-out panel. The panel lives outside the main
 * page area so it stays put while the rest of the page redraws.          */

const chat = { ready: false, open: false, unread: 0, msgs: [], hasMore: false, el: null, list: null, input: null, stop: null,
  reacts: [],      // every reaction on the loaded messages: { message_id, user_id, emoji }
  picking: null }; // id of the message whose reaction row is open
const SEEN_KEY = 'lunchbreak-chat-seen';
const unreadLabel = () => (chat.unread > 9 ? '9+' : String(chat.unread || ''));   // what the red badge on the chat button says
const getSeen = () => { try { return Number(localStorage.getItem(SEEN_KEY)) || 0; } catch { return 0; } };
const setSeen = (id) => { try { localStorage.setItem(SEEN_KEY, String(id)); } catch { /* private window: fine */ } };

/* Notification sound: a soft two-note chime made by the browser itself, so there is no audio file.
 * Browsers only allow sound after the first click or key press on the page, so that is when it gets switched on. */
let audio = null, lastChime = 0;

function audioUnlock() {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state === 'suspended') audio.resume();
  } catch { /* no sound available: carry on silently */ }
}

function chimeNotes(ctx, t0) {
  for (const [freq, at] of [[659.25, 0], [523.25, 0.17]]) {   // E5 then C5: "ding-dong"
    const osc = ctx.createOscillator(), gain = ctx.createGain(), t = t0 + at;
    osc.type = 'sine'; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.14, t + 0.015);  // quick, quiet attack
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.55); // soft fade
    osc.connect(gain).connect(ctx.destination);
    osc.start(t); osc.stop(t + 0.6);
  }
}

function chime() {
  if (!audio || audio.state !== 'running' || Date.now() - lastChime < 1500) return; // at most one every 1.5 seconds
  lastChime = Date.now();
  chimeNotes(audio, audio.currentTime + 0.02);
}

async function chatStart() {
  if (chat.ready) return;
  chat.ready = true;
  chatBuild();
  const stopMsgs = api.subscribeMessages(chatAdd, chatRemove);
  const stopReacts = api.subscribeReactions(reactAdd, reactRemove);
  chat.stop = () => { stopMsgs(); stopReacts(); };
  await chatReload();
}

function chatStop() {
  if (!chat.ready) return;
  chat.stop?.();
  chat.el?.remove();
  document.body.classList.remove('chat-open');
  Object.assign(chat, { ready: false, open: false, unread: 0, msgs: [], hasMore: false, el: null, list: null, input: null, stop: null, reacts: [], picking: null });
}

async function chatReload() {
  try {
    const d = await api.loadMessages();
    chat.msgs = d.msgs; chat.hasMore = d.hasMore;
  } catch { return; }
  chat.reacts = await reactsFor(chat.msgs);
  chatDraw(true);
}

/* Reactions. If they can't be loaded, chat still works; they just don't show. */
async function reactsFor(msgs) {
  try { return await api.loadReactions(msgs.map((m) => m.id)); } catch { return []; }
}
const sameReact = (a, b) => a.message_id === b.message_id && a.user_id === b.user_id && a.emoji === b.emoji;

function reactAdd(r) {
  if (!chat.ready || chat.reacts.some((x) => sameReact(x, r))) return;
  chat.reacts.push({ message_id: r.message_id, user_id: r.user_id, emoji: r.emoji });
  chatDraw(false);
}

function reactRemove(r) {
  if (!chat.ready) return;
  chat.reacts = chat.reacts.filter((x) => !sameReact(x, r));
  chatDraw(false);
}

/** Click an emoji: adds your reaction, or takes it back if you already gave it. */
async function reactToggle(mid, emoji) {
  const mine = { message_id: mid, user_id: S.me.id, emoji };
  const on = !chat.reacts.some((x) => sameReact(x, mine));
  chat.picking = null;
  if (on) reactAdd(mine); else reactRemove(mine);         // show it straight away
  try { await api.setReaction(mid, emoji, on); }
  catch (e) { if (on) reactRemove(mine); else reactAdd(mine); toast(e.message, true); }
}

function chatAdd(m) {
  if (!chat.ready || chat.msgs.some((x) => x.id === m.id)) return;
  chat.msgs.push(m);
  chat.msgs.sort((a, b) => a.id - b.id);
  if (m.author !== S.me?.id && (!chat.open || document.hidden)) chime(); // someone else wrote, and you're not looking at the chat
  if (!byId(S.profiles, m.author) && !document.querySelector('dialog[open]')) refresh(); // someone new: fetch their name
  chatDraw(m.author === S.me?.id);
}

function chatRemove(id) {
  if (!chat.ready) return;
  chat.msgs = chat.msgs.filter((x) => x.id !== id);
  chat.reacts = chat.reacts.filter((x) => x.message_id !== id);
  chatDraw(false);
}

function chatBuild() {
  chat.list = h('div', { class: 'chat-list', role: 'log', 'aria-live': 'polite' });
  chat.input = h('textarea', { class: 'input chat-input', rows: 1, maxLength: 1000, placeholder: 'Write a message', 'aria-label': 'Message' });
  const send = async () => {
    const body = chat.input.value.trim();
    if (!body) return;
    chat.input.value = '';
    try { chatAdd(await api.sendMessage(body)); }
    catch (e) { chat.input.value = body; toast(e.message, true); }
  };
  chat.input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
    if (e.key === 'Escape') toggleChat(false);
  });
  const closePicker = () => { if (chat.picking != null) { chat.picking = null; chatDraw(false); } };
  chat.list.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePicker(); });
  document.addEventListener('click', (e) => { if (chat.ready && !e.target.closest?.('.react-pick, .msg-react')) closePicker(); });
  chat.el = h('aside', { class: 'chat', 'aria-label': 'Chat', hidden: true },
    h('div', { class: 'chat-head' },
      h('h2', null, 'Chat'),
      h('button', { class: 'icon-btn', 'aria-label': 'Close chat', onclick: () => toggleChat(false) }, icon('close'))),
    chat.list,
    h('form', { class: 'chat-form', onsubmit: (e) => { e.preventDefault(); send(); } },
      chat.input,
      h('button', { class: 'btn primary chat-send', type: 'submit', 'aria-label': 'Send message' }, icon('send'))));
  document.body.append(chat.el);
}

function toggleChat(force) {
  if (!chat.ready) return;
  chat.open = force ?? !chat.open;
  chat.el.hidden = !chat.open;
  document.body.classList.toggle('chat-open', chat.open);
  if (chat.open) { chatDraw(true); chat.input.focus(); }
}

function chatDraw(toBottom) {
  if (!chat.list) return;
  const el = chat.list;
  const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 80;

  const row = (m) => {
    const who = byId(S.profiles, m.author);
    const mine = chat.reacts.filter((r) => r.message_id === m.id);

    // One pill per emoji that has been used on this message, in the fixed REACTIONS order.
    const pills = REACTIONS.map((e) => {
      const by = mine.filter((r) => r.emoji === e);
      if (!by.length) return null;
      const me = by.some((r) => r.user_id === S.me?.id);
      const names = [...(me ? ['You'] : []),
        ...by.filter((r) => r.user_id !== S.me?.id).map((r) => byId(S.profiles, r.user_id)?.display_name || 'Member')].join(', ');
      return h('button', { class: 'react' + (me ? ' mine' : ''), type: 'button', 'data-tip': names,
        'aria-pressed': String(me), 'aria-label': e + ' ' + by.length + ', from ' + names,
        onclick: () => reactToggle(m.id, e) }, h('span', null, e), h('span', { class: 'n' }, by.length));
    }).filter(Boolean);

    const picking = chat.picking === m.id;
    return h('div', { class: 'msg' + (picking ? ' picking' : '') },
      avatar(who, 'md'),
      h('div', { class: 'msg-main' },
        h('div', { class: 'msg-meta' }, h('b', null, who?.display_name || 'Member'), h('time', { dateTime: m.created_at }, clock(m.created_at))),
        h('p', { class: 'msg-body' }, linkify(m.body)),
        pills.length > 0 && h('div', { class: 'reacts' }, pills)),
      h('div', { class: 'msg-acts' },
        h('button', { class: 'icon-btn msg-react', 'aria-label': 'Add a reaction', title: 'React', 'aria-expanded': String(picking),
          onclick: () => { chat.picking = picking ? null : m.id; chatDraw(false); chat.list.querySelector('.react-pick button')?.focus(); } }, icon('smile')),
        (m.author === S.me?.id || S.me?.is_admin) && h('button', { class: 'icon-btn msg-del', 'aria-label': 'Delete message', title: 'Delete',
          onclick: () => confirmDialog('Delete this message?', 'It will be removed for everyone.', 'Delete', async () => {
            try { await api.deleteMessage(m.id); chatRemove(m.id); } catch (e) { toast(e.message, true); }
          }) }, icon('trash'))),
      picking && h('div', { class: 'react-pick', role: 'group', 'aria-label': 'Pick a reaction' },
        REACTIONS.map((e) => h('button', { type: 'button', 'aria-label': 'React with ' + e,
          class: mine.some((r) => r.emoji === e && r.user_id === S.me?.id) ? 'on' : '',
          onclick: () => reactToggle(m.id, e) }, e))));
  };

  const more =
    chat.hasMore && h('button', { class: 'btn small ghost chat-more', onclick: async () => {
      try {
        const before = el.scrollHeight;
        const d = await api.loadMessages(chat.msgs[0].id);
        chat.msgs = [...d.msgs, ...chat.msgs]; chat.hasMore = d.hasMore;
        chat.reacts = [...await reactsFor(d.msgs), ...chat.reacts];
        chatDraw(false);
        el.scrollTop = el.scrollHeight - before;
      } catch (e) { toast(e.message, true); }
    } }, 'Load earlier messages');
  const rows = chat.msgs.length ? chat.msgs.map(row) : [h('p', { class: 'chat-empty' }, 'No messages yet. Say hi.')];
  el.replaceChildren(...(more ? [more] : []), ...rows);

  if (toBottom || nearBottom) el.scrollTop = el.scrollHeight;

  // Unread count on the chat button: messages from other people that arrived since you last had the chat open.
  const last = chat.msgs[chat.msgs.length - 1];
  if (chat.open) { if (last) setSeen(last.id); chat.unread = 0; }
  else { const seen = getSeen(); chat.unread = chat.msgs.filter((m) => m.id > seen && m.author !== S.me?.id).length; }
  const btn = document.querySelector('.chat-btn');
  if (btn) {
    btn.classList.toggle('has-new', chat.unread > 0);
    btn.dataset.count = unreadLabel();
    btn.setAttribute('aria-label', chat.unread ? 'Chat, ' + unreadLabel() + ' unread' : 'Chat');
  }
}

/* ---------- start ---------- */

async function start() {
  S.signInError = signInProblem();
  try {
    api = SUPABASE_URL && SUPABASE_KEY ? await supabaseApi() : previewApi();
  } catch {
    S.mode = 'error'; S.error = "Can't reach the server. Check your connection and try again."; return render();
  }
  for (const ev of ['pointerdown', 'keydown']) document.addEventListener(ev, audioUnlock, { passive: true });
  api.onAuth(() => { if (!document.querySelector('dialog[open]')) refresh(); });
  // Pick up other people's changes when you come back to the tab.
  addEventListener('pagehide', visitSave);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) visitSave(); else newSince = visitRead() || newSince;
    if (!document.hidden && S.mode === 'app' && !document.querySelector('dialog[open]') && document.activeElement?.tagName !== 'INPUT') { refresh(); if (chat.ready) chatReload(); boardReload(); }
  });
  await refresh();
}

start();

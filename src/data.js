// Static content plus the small rules that decide who sees which request.

export const HELP_TYPES = [
  {
    id: 'peer',
    icon: '💬',
    title: 'I want to talk',
    description: 'A vetted survivor-volunteer who understands',
    responder: 'Peer volunteer',
  },
  {
    id: 'professional',
    icon: '🩺',
    title: 'Professional help',
    description: 'Verified therapist, doctor or legal aid',
    responder: 'Verified professional',
  },
];

export const PROFESSIONAL_KINDS = ['Therapist', 'Doctor', 'Legal aid'];

export const LANGUAGES = ['English', 'Kiswahili', 'Maa', 'Somali'];

export const LEARN_TOPICS = [
  {
    icon: '📖',
    title: 'What is FGM?',
    body:
      'Female genital mutilation (FGM) is any procedure that partly or fully removes the external female genitalia, or injures them, for non-medical reasons (WHO). It has no health benefits and is nearly always done to minors.',
  },
  {
    icon: '🔢',
    title: 'The four types',
    body:
      'Type 1: clitoridectomy.\nType 2: excision.\nType 3: infibulation (narrowing of the vaginal opening).\nType 4: other harmful procedures such as pricking, piercing, cutting, scraping or burning.',
  },
  {
    icon: '⚖️',
    title: 'Your rights',
    body:
      'FGM violates the right to health, bodily integrity, children\'s rights and equality. In 2012 the UN General Assembly urged all countries to ban it. FGM is illegal in Kenya. When health workers do it, it is still harmful and still a violation.',
  },
  {
    icon: '❤️‍🩹',
    title: 'Health and recovery',
    body:
      'FGM can cause lasting physical and emotional effects. Counselling, medical care and, for some, reconstructive surgery are options. Every choice is yours, and you can take your time.',
  },
  {
    icon: '📊',
    title: 'The numbers',
    body:
      'More than 230 million girls and women alive today have undergone FGM, and more than 4 million girls are at risk each year. In Kenya, 14.8% of women aged 15 to 49 have undergone FGM (KDHS 2022).',
  },
];

// Helper roles a volunteer can apply for. An admin checks and approves each one.
export const ROLES = [
  { id: 'peer', label: 'Peer volunteer' },
  { id: 'professional', label: 'Professional' },
  { id: 'staff', label: 'Triage staff' },
];

// How long a request waits before more people are asked.
export const ESCALATE_AFTER_MS = 10 * 60 * 1000; // 10 min → any language / any professional
export const STAFF_AFTER_MS = 30 * 60 * 1000; // 30 min → triage staff see it too

// Firestore timestamps → milliseconds (a just-sent item may not have one yet).
export function millis(ts) {
  return ts && ts.toMillis ? ts.toMillis() : Date.now();
}

// The status a survivor sees. "escalated" is worked out from the time waited.
export function computeStatus(c, now) {
  if (c.status !== 'matching') return c.status;
  return now - millis(c.createdAt) > ESCALATE_AFTER_MS ? 'escalated' : 'matching';
}

// Should this open request be shown to this helper right now?
// First choice: same role, same language (and same kind of professional).
// After ESCALATE_AFTER_MS anyone with the role sees it; after STAFF_AFTER_MS staff do too.
export function isForMe(c, profile, now) {
  const waited = now - millis(c.createdAt);
  if (profile.role === 'staff') return c.type === 'urgent' || waited > STAFF_AFTER_MS;
  if (c.type !== profile.role || c.status !== 'matching') return false;
  if (waited > ESCALATE_AFTER_MS) return true;
  if (profile.role === 'professional' && c.kind !== profile.kind) return false;
  return (profile.languages || []).includes(c.language);
}

// What survivors see as the helper's name, e.g. "Amani (peer volunteer)".
export function helperLabel(profile) {
  if (profile.role === 'professional') return `${profile.displayName} (verified ${String(profile.kind).toLowerCase()})`;
  if (profile.role === 'staff') return `${profile.displayName} (triage staff)`;
  return `${profile.displayName} (peer volunteer)`;
}

// Random, anonymous case ID like "LC-7K2Q-9MXA". No names are ever needed.
// The ID is also the key to the case, so it is long enough that nobody can guess it.
export function makeCaseId() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const pick = () => chars[Math.floor(Math.random() * chars.length)];
  let a = '';
  let b = '';
  for (let i = 0; i < 4; i++) {
    a += pick();
    b += pick();
  }
  return `LC-${a}-${b}`;
}

// Tidy up what someone types when looking up their case: "lc 7k2q 9mxa" → "LC-7K2Q-9MXA".
export function normalizeCaseId(text) {
  const raw = text.toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/^LC/, '');
  if (raw.length !== 8) return null;
  return `LC-${raw.slice(0, 4)}-${raw.slice(4)}`;
}

// Random pseudonym for peer chat, e.g. "Quiet Lantern 42".
export function makePseudonym() {
  const a = ['Quiet', 'Bright', 'Gentle', 'Brave', 'Warm', 'Calm'];
  const b = ['Lantern', 'Star', 'River', 'Acacia', 'Dawn', 'Sparrow'];
  const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
  return `${pick(a)} ${pick(b)} ${Math.floor(Math.random() * 90) + 10}`;
}

// Everything that talks to Firebase lives here, so screens stay simple.
//
// Database layout (Cloud Firestore):
//   cases/{caseId}                 one request or report. The ID is the survivor's only key.
//   cases/{caseId}/messages/{id}   private chat between the survivor and their helper
//   volunteers/{uid}               helper profile; `approved` can only be set by an admin
//   peer/{id}                      survivor peer-circle messages
// firestore.rules decides who may read and write each of these.
import {
  signInAnonymously,
  signOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { helperLabel, makeCaseId } from './data';

const withId = (snap) => ({ id: snap.id, ...snap.data({ serverTimestamps: 'estimate' }) });

// ---------- Sign-in ----------

// Survivors get a random, nameless account that is forgotten when the app closes.
export async function startAnonymous() {
  if (auth.currentUser) return auth.currentUser;
  const { user } = await signInAnonymously(auth);
  return user;
}

export function leave() {
  return signOut(auth);
}

export async function signUpHelper({ email, password, displayName, role, kind, languages }) {
  const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
  await setDoc(doc(db, 'volunteers', user.uid), {
    displayName: displayName.trim(),
    role,
    kind: role === 'professional' ? kind : null,
    languages,
    available: false,
    approved: false, // an admin switches this to true after checking the person
    createdAt: serverTimestamp(),
  });
}

export function signInHelper({ email, password }) {
  return signInWithEmailAndPassword(auth, email.trim(), password);
}

// ---------- Survivor side ----------

// Creates a request (peer / professional) or an urgent report. Returns the case ID.
export async function createCase(data) {
  const isUrgent = data.type === 'urgent';
  for (let tries = 0; tries < 3; tries++) {
    const id = makeCaseId();
    try {
      await setDoc(doc(db, 'cases', id), {
        type: data.type,
        kind: data.kind || null,
        language: data.language || null,
        area: data.area || null,
        when: data.when || null,
        details: data.details || null,
        status: isUrgent ? 'triage' : 'matching',
        helperUid: null,
        helperName: null,
        createdAt: serverTimestamp(),
      });
      return id;
    } catch (e) {
      // The rules refuse to overwrite an existing case, so on a (very rare) clash try a new ID.
      if (e.code !== 'permission-denied' || tries === 2) throw e;
    }
  }
}

export async function caseExists(id) {
  const snap = await getDoc(doc(db, 'cases', id));
  return snap.exists();
}

export function watchCase(id, onChange, onError) {
  return onSnapshot(doc(db, 'cases', id), (snap) => onChange(snap.exists() ? withId(snap) : null), onError);
}

// ---------- Chat (both sides) ----------

export function watchMessages(caseId, onChange, onError) {
  const q = query(collection(db, 'cases', caseId, 'messages'), orderBy('createdAt'));
  return onSnapshot(q, (snap) => onChange(snap.docs.map(withId)), onError);
}

// from: 'victim' | 'helper'. name: what the other side sees.
export function sendMessage(caseId, from, name, text) {
  return addDoc(collection(db, 'cases', caseId, 'messages'), {
    from,
    name,
    text,
    createdAt: serverTimestamp(),
  });
}

// ---------- Peer circle ----------

export function watchPeer(onChange, onError) {
  const q = query(collection(db, 'peer'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(q, (snap) => onChange(snap.docs.map(withId).reverse()), onError);
}

export function sendPeer(pseudonym, text) {
  return addDoc(collection(db, 'peer'), {
    uid: auth.currentUser.uid,
    pseudonym,
    text,
    createdAt: serverTimestamp(),
  });
}

// ---------- Helper side ----------

export function watchProfile(uid, onChange, onError) {
  return onSnapshot(doc(db, 'volunteers', uid), (snap) => onChange(snap.exists() ? withId(snap) : null), onError);
}

export function setAvailable(uid, available) {
  return updateDoc(doc(db, 'volunteers', uid), { available });
}

// Open requests for this helper's role. Language/escalation filtering is done in data.js → isForMe.
export function watchQueue(role, onChange, onError) {
  const cases = collection(db, 'cases');
  const q =
    role === 'staff'
      ? query(cases, where('status', 'in', ['matching', 'triage']))
      : query(cases, where('type', '==', role), where('status', '==', 'matching'));
  return onSnapshot(q, (snap) => onChange(snap.docs.map(withId)), onError);
}

export function watchMyCases(uid, onChange, onError) {
  const q = query(collection(db, 'cases'), where('helperUid', '==', uid));
  return onSnapshot(q, (snap) => onChange(snap.docs.map(withId)), onError);
}

// First helper to accept takes the case. A transaction makes sure two helpers can't both get it.
export function acceptCase(caseId, profile, uid) {
  const ref = doc(db, 'cases', caseId);
  return runTransaction(db, async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists()) throw new Error('This case no longer exists.');
    if (snap.data().status === 'accepted') throw new Error('Another helper has already taken this case.');
    tx.update(ref, {
      status: 'accepted',
      helperUid: uid,
      helperName: helperLabel(profile),
      acceptedAt: serverTimestamp(),
    });
  });
}

// Turns Firebase error codes into plain words.
export function friendlyError(e) {
  const map = {
    'auth/invalid-credential': 'Wrong email or password.',
    'auth/wrong-password': 'Wrong email or password.',
    'auth/user-not-found': 'Wrong email or password.',
    'auth/invalid-email': 'That email address does not look right.',
    'auth/email-already-in-use': 'An account with this email already exists. Try signing in.',
    'auth/weak-password': 'The password must be at least 6 characters.',
    'auth/operation-not-allowed': 'This sign-in method is not switched on in Firebase yet (see README).',
    'auth/admin-restricted-operation': 'Anonymous sign-in is not switched on in Firebase yet (see README).',
    'auth/network-request-failed': 'No internet connection. Please try again.',
    'permission-denied': 'That action is not allowed.',
    unavailable: 'No internet connection. Please try again.',
  };
  return map[e && e.code] || (e && e.message) || 'Something went wrong. Please try again.';
}

// Lantern Circle — real survivors on one side, real approved helpers on the other.
// App.js holds the app's data (state), listens to Firebase for live changes,
// and decides which screen to show. No navigation library: `screen` is just a string.
import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { onAuthStateChanged } from 'firebase/auth';

import WelcomeScreen from './src/screens/WelcomeScreen';
import HomeScreen from './src/screens/HomeScreen';
import RequestScreen from './src/screens/RequestScreen';
import StatusScreen from './src/screens/StatusScreen';
import ReportScreen from './src/screens/ReportScreen';
import ChatScreen from './src/screens/ChatScreen';
import LearnScreen from './src/screens/LearnScreen';
import VolunteerScreen from './src/screens/VolunteerScreen';
import HelperAuthScreen from './src/screens/HelperAuthScreen';
import FindCaseScreen from './src/screens/FindCaseScreen';
import ExitScreen from './src/screens/ExitScreen';
import { ErrorBanner } from './src/components';
import { auth, firebaseReady } from './src/firebase';
import * as api from './src/api';
import { computeStatus, isForMe, millis, makePseudonym } from './src/data';
import { colors, font, spacing } from './src/theme';

export default function App() {
  // Until src/firebase.js has the project's keys, show how to set it up.
  if (!firebaseReady) return <SetupNeeded />;
  return <LanternCircle />;
}

function LanternCircle() {
  const [screen, setScreen] = useState('welcome');
  const [user, setUser] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [now, setNow] = useState(Date.now());

  // Survivor side
  const [myCaseIds, setMyCaseIds] = useState([]); // only kept in memory
  const [cases, setCases] = useState({}); // { caseId: case }
  const [activeCaseId, setActiveCaseId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [peerMessages, setPeerMessages] = useState([]);
  const [pseudonym, setPseudonym] = useState(makePseudonym);

  // Helper side
  const [profile, setProfile] = useState(null);
  const [queue, setQueue] = useState([]);
  const [helperCases, setHelperCases] = useState([]);

  const isHelper = !!user && !user.isAnonymous;
  const showError = (e) => setError(api.friendlyError(e));
  // Listener errors that arrive just after signing out are expected; ignore those.
  const listenError = (e) => auth.currentUser && showError(e);

  // Runs an action with a "busy" flag and shows any error in plain words.
  const run = async (fn) => {
    setError(null);
    setBusy(true);
    try {
      await fn();
    } catch (e) {
      showError(e);
    } finally {
      setBusy(false);
    }
  };

  // ---------- Live listeners ----------

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  // Re-check waiting times every 30 s, so escalation shows without a reload.
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);

  // Survivor: follow each of this session's cases.
  useEffect(() => {
    const stops = myCaseIds.map((id) => api.watchCase(id, (c) => setCases((all) => ({ ...all, [id]: c })), listenError));
    return () => stops.forEach((stop) => stop());
  }, [myCaseIds]);

  // Either side: the open chat.
  const chatOpen = (screen === 'caseChat' || screen === 'helperChat') && activeCaseId;
  useEffect(() => {
    if (!chatOpen) return undefined;
    setMessages([]);
    return api.watchMessages(activeCaseId, setMessages, listenError);
  }, [chatOpen, activeCaseId]);

  // Survivor: peer circle, only while it is open.
  useEffect(() => {
    if (screen !== 'peer') return undefined;
    return api.watchPeer(setPeerMessages, listenError);
  }, [screen]);

  // Helper: own profile (approval + availability).
  const helperUid = isHelper ? user.uid : null;
  useEffect(() => {
    setProfile(null);
    if (!helperUid) return undefined;
    return api.watchProfile(helperUid, setProfile, listenError);
  }, [helperUid]);

  // Helper: open requests, only while approved AND available.
  const canSeeQueue = !!profile && profile.approved && profile.available;
  const role = profile ? profile.role : null;
  useEffect(() => {
    setQueue([]);
    if (!canSeeQueue) return undefined;
    return api.watchQueue(role, setQueue, listenError);
  }, [canSeeQueue, role]);

  // Helper: cases this helper accepted.
  const approved = !!profile && profile.approved;
  useEffect(() => {
    setHelperCases([]);
    if (!helperUid || !approved) return undefined;
    return api.watchMyCases(helperUid, setHelperCases, listenError);
  }, [helperUid, approved]);

  // ---------- Survivor actions ----------

  const start = () =>
    run(async () => {
      await api.startAnonymous();
      setScreen('home');
    });

  const openCase = (id) => {
    setMyCaseIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
    setActiveCaseId(id);
    setScreen('status');
  };

  const createRequest = (data) => run(async () => openCase(await api.createCase(data)));

  const findCase = (id) =>
    run(async () => {
      if (!(await api.caseExists(id))) throw new Error('We could not find a case with that ID. Check it and try again.');
      openCase(id);
    });

  const sendVictimMessage = (text) => api.sendMessage(activeCaseId, 'victim', 'Survivor', text).catch(showError);
  const sendPeerMessage = (text) => api.sendPeer(pseudonym, text).catch(showError);

  // Wipe everything from memory, sign out, and show a harmless weather screen.
  const clearAll = () => {
    setMyCaseIds([]);
    setCases({});
    setActiveCaseId(null);
    setMessages([]);
    setPeerMessages([]);
    setPseudonym(makePseudonym());
    setError(null);
  };
  const quickExit = () => {
    setScreen('exit');
    clearAll();
    api.leave().catch(() => {});
  };

  // ---------- Helper actions ----------

  const helperSignIn = (form) =>
    run(async () => {
      await api.signInHelper(form);
      setScreen('volunteer');
    });

  const helperSignUp = (form) =>
    run(async () => {
      await api.signUpHelper(form);
      setScreen('volunteer');
    });

  const helperSignOut = () => {
    clearAll();
    setScreen('welcome');
    api.leave().catch(() => {});
  };

  const toggleAvailable = (available) => run(() => api.setAvailable(user.uid, available));

  const acceptCase = (id) =>
    run(async () => {
      await api.acceptCase(id, profile, user.uid);
      const taken = queue.find((c) => c.id === id);
      setActiveCaseId(id);
      setScreen(taken && taken.type === 'urgent' ? 'volunteer' : 'helperChat');
    });

  const sendHelperMessage = (text) => {
    const c = helperCases.find((x) => x.id === activeCaseId);
    return api.sendMessage(activeCaseId, 'helper', c ? c.helperName : profile.displayName, text).catch(showError);
  };

  // ---------- What to show ----------

  const withStatus = (c) => ({ ...c, status: computeStatus(c, now) });
  const myCases = myCaseIds.map((id) => cases[id]).filter(Boolean).map(withStatus);
  const activeCase = cases[activeCaseId] ? withStatus(cases[activeCaseId]) : null;
  const matchedQueue = profile
    ? queue.filter((c) => isForMe(c, profile, now)).sort((a, b) => millis(a.createdAt) - millis(b.createdAt))
    : [];
  const home = () => setScreen('home');

  let content;
  switch (screen) {
    case 'welcome':
      content = <WelcomeScreen onContinue={start} onHelper={() => setScreen('helperAuth')} busy={busy} />;
      break;
    case 'home':
      content = <HomeScreen go={(name, id) => (id ? openCase(id) : setScreen(name))} onQuickExit={quickExit} requests={myCases} />;
      break;
    case 'request':
      content = <RequestScreen onBack={home} onQuickExit={quickExit} onSubmit={createRequest} busy={busy} />;
      break;
    case 'report':
      content = <ReportScreen onBack={home} onQuickExit={quickExit} onSubmit={(d) => createRequest({ type: 'urgent', ...d })} busy={busy} />;
      break;
    case 'findCase':
      content = <FindCaseScreen onBack={home} onQuickExit={quickExit} onFind={findCase} busy={busy} />;
      break;
    case 'status':
      content = <StatusScreen request={activeCase} onBack={home} onQuickExit={quickExit} onChat={() => setScreen('caseChat')} />;
      break;
    case 'caseChat':
      content = (
        <ChatScreen
          title={`Chat · ${activeCaseId}`}
          subtitle={`You are talking privately with ${activeCase ? activeCase.helperName : 'your helper'}.`}
          me={`Case ${activeCaseId}`}
          messages={messages.map((m) => ({ from: m.from === 'victim' ? 'me' : m.name, text: m.text }))}
          onSend={sendVictimMessage}
          onBack={() => setScreen('status')}
          onQuickExit={quickExit}
        />
      );
      break;
    case 'peer':
      content = (
        <ChatScreen
          title="Survivor peer circle"
          subtitle="A group of survivors and peer volunteers. Everyone uses a pseudonym."
          me={pseudonym}
          messages={peerMessages.map((m) => ({ from: user && m.uid === user.uid ? 'me' : m.pseudonym, text: m.text }))}
          onSend={sendPeerMessage}
          onBack={home}
          onQuickExit={quickExit}
        />
      );
      break;
    case 'learn':
      content = <LearnScreen onBack={home} onQuickExit={quickExit} />;
      break;
    case 'helperAuth':
      content = (
        <HelperAuthScreen onBack={() => setScreen('welcome')} onSignIn={helperSignIn} onSignUp={helperSignUp} busy={busy} />
      );
      break;
    case 'volunteer':
      content = (
        <VolunteerScreen
          profile={profile}
          queue={matchedQueue}
          myCases={helperCases}
          onToggleAvailable={toggleAvailable}
          onAccept={acceptCase}
          onOpenChat={(id) => {
            setActiveCaseId(id);
            setScreen('helperChat');
          }}
          onSignOut={helperSignOut}
          busy={busy}
        />
      );
      break;
    case 'helperChat': {
      const c = helperCases.find((x) => x.id === activeCaseId);
      content = (
        <ChatScreen
          title={`Case ${activeCaseId}`}
          subtitle={c ? `${c.type === 'peer' ? 'Peer support' : c.kind} · ${c.language}. Be patient and kind; never ask for names or places.` : ''}
          me={c ? c.helperName : ''}
          messages={messages.map((m) => ({ from: m.from === 'helper' ? 'me' : `Case ${activeCaseId}`, text: m.text }))}
          onSend={sendHelperMessage}
          onBack={() => setScreen('volunteer')}
        />
      );
      break;
    }
    case 'exit':
      content = (
        <ExitScreen
          onReturn={() => {
            setError(null);
            setScreen('welcome');
          }}
        />
      );
      break;
    default:
      content = null;
  }

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style={screen === 'exit' ? 'light' : 'dark'} />
      {content}
      {screen !== 'exit' && <ErrorBanner message={error} onClose={() => setError(null)} />}
    </View>
  );
}

function SetupNeeded() {
  return (
    <View style={{ flex: 1, backgroundColor: colors.background, padding: spacing.lg, justifyContent: 'center', gap: spacing.md }}>
      <Text style={{ fontSize: font.title, fontWeight: '800', color: colors.text }}>🏮 Almost ready</Text>
      <Text style={{ fontSize: font.body, color: colors.text }}>
        Lantern Circle needs a Firebase project before real survivors and helpers can connect.
      </Text>
      <Text style={{ fontSize: font.body, color: colors.textMuted }}>
        Open src/firebase.js and paste your project's config. The README has step-by-step instructions.
      </Text>
    </View>
  );
}

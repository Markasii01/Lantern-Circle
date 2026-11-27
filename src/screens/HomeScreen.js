import React from 'react';
import { Text } from 'react-native';
import { Screen, OptionCard, Label, Card, Muted } from '../components';
import { colors, font } from '../theme';

// Main menu for survivors and people reporting.
// requests: this session's cases, each with its current status worked out.
export default function HomeScreen({ go, onQuickExit, requests }) {
  return (
    <Screen onQuickExit={onQuickExit}>
      <Text style={{ fontSize: font.title + 4, fontWeight: '800', color: colors.text }}>
        How can we help today?
      </Text>
      <Muted>Everything here is anonymous. Take your time.</Muted>

      {requests.map((r) => (
        <Card key={r.id} style={{ borderColor: colors.primary, backgroundColor: colors.primaryLight }}>
          <Text style={{ fontWeight: '700', color: colors.text }}>
            {r.type === 'urgent' ? 'Your report' : 'Your case'} {r.id}
          </Text>
          <Muted>{statusText(r)}</Muted>
          <Text onPress={() => go('status', r.id)} style={{ color: colors.primaryDark, fontWeight: '700', marginTop: 6 }}>
            View ›
          </Text>
        </Card>
      ))}

      <Label>Get support</Label>
      <OptionCard icon="🙋🏾‍♀️" title="Request support" description="Get matched with a real peer or professional" onPress={() => go('request')} />
      <OptionCard icon="🔑" title="I have a case ID" description="Go back to a case you opened before" onPress={() => go('findCase')} />
      <OptionCard icon="👥" title="Survivor peer circle" description="Talk with others under a pseudonym" onPress={() => go('peer')} />

      <Label>Protect a girl</Label>
      <OptionCard tone="urgent" icon="🚨" title="Report a girl at risk" description="Goes to verified triage staff only" onPress={() => go('report')} />

      <Label>Learn</Label>
      <OptionCard icon="📚" title="Learn and understand" description="Reviewed facts about FGM, health and rights" onPress={() => go('learn')} />
    </Screen>
  );
}

export function statusText(r) {
  if (r.status === 'accepted') return `✅ ${r.helperName} is with you`;
  if (r.status === 'escalated') return '⏳ No reply yet — we have asked more helpers';
  if (r.status === 'triage') return '⏳ Waiting for verified triage staff';
  return '⏳ Finding an available helper…';
}

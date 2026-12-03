import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Screen, OptionCard, Label, Muted, NightCard } from '../components';
import { colors, font, radius, spacing, shadow } from '../theme';

// Main menu for survivors and people reporting.
// requests: this session's cases, each with its current status worked out.
export default function HomeScreen({ go, onQuickExit, requests }) {
  return (
    <Screen onQuickExit={onQuickExit}>
      <NightCard>
        <Text style={{ color: colors.primaryLight, fontSize: font.small, fontWeight: '800', letterSpacing: 1.2 }}>
          🏮  YOU ARE SAFE HERE
        </Text>
        <Text style={{ color: colors.white, fontSize: font.title + 4, fontWeight: '800', letterSpacing: -0.3 }}>
          How can we help today?
        </Text>
        <Text style={{ color: '#E9DCCF', fontSize: font.body - 1, lineHeight: 22 }}>
          Everything here is anonymous. Take your time — real people are on the other side.
        </Text>
      </NightCard>

      {requests.length > 0 && (
        <>
          <Label>Your cases</Label>
          {requests.map((r) => (
            <CaseCard key={r.id} r={r} onPress={() => go('status', r.id)} />
          ))}
        </>
      )}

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

function CaseCard({ r, onPress }) {
  const done = r.status === 'accepted';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => ({
        backgroundColor: done ? colors.successLight : colors.primaryLight,
        borderRadius: radius.md,
        padding: spacing.md,
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        boxShadow: shadow,
        opacity: pressed ? 0.9 : 1,
      })}
    >
      <View
        style={{
          width: 12,
          height: 12,
          borderRadius: 6,
          backgroundColor: done ? colors.success : colors.primary,
          boxShadow: `0px 0px 0px 6px ${done ? 'rgba(46,125,91,0.18)' : 'rgba(232,131,58,0.22)'}`,
        }}
      />
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '800', color: colors.text, letterSpacing: 0.5 }}>
          {r.type === 'urgent' ? 'Report' : 'Case'} {r.id}
        </Text>
        <Muted>{statusText(r)}</Muted>
      </View>
      <Text style={{ color: done ? colors.success : colors.primaryDark, fontWeight: '800' }}>View ›</Text>
    </Pressable>
  );
}

export function statusText(r) {
  if (r.status === 'accepted') return `${r.helperName} is with you`;
  if (r.status === 'escalated') return 'No reply yet — we have asked more helpers';
  if (r.status === 'triage') return 'Waiting for verified triage staff';
  return 'Finding an available helper…';
}

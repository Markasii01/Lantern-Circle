import React from 'react';
import { Text, View } from 'react-native';
import { Screen, Card, Muted, Button, Label, Glow } from '../components';
import { colors, font, spacing } from '../theme';
import { statusText } from './HomeScreen';

// Shows where a request is in the flow: sent → matching → accepted.
// Updates live: the moment a real helper accepts, this screen changes.
export default function StatusScreen({ request, onBack, onQuickExit, onChat }) {
  if (!request) {
    return (
      <Screen title="Your request" onBack={onBack} onQuickExit={onQuickExit}>
        <Muted>Loading your case…</Muted>
      </Screen>
    );
  }
  const urgent = request.type === 'urgent';
  const accepted = request.status === 'accepted';
  const steps = urgent
    ? ['Report received', 'Verifying with triage staff', 'Handed to the right channel']
    : ['Request sent', request.status === 'escalated' ? 'Asking more helpers' : 'Matching helpers', 'Helper accepted'];
  const current = accepted ? 3 : 1; // index of the step in progress (3 = all done)

  return (
    <Screen title={urgent ? 'Report status' : 'Your request'} onBack={onBack} onQuickExit={onQuickExit}>
      <View style={{ alignItems: 'center', gap: spacing.xs }}>
        <Glow size={150} icon={accepted ? '🤝' : urgent ? '🛡️' : '🏮'} />
        <Text style={{ fontSize: font.title, fontWeight: '800', color: colors.text, textAlign: 'center' }}>
          {accepted ? (urgent ? 'Your report is with staff' : 'Someone is with you') : 'Your light is on'}
        </Text>
        <Muted style={{ textAlign: 'center', maxWidth: 320 }}>{statusText(request)}</Muted>
      </View>

      <Card style={{ alignItems: 'center', gap: 6, borderStyle: 'dashed', borderWidth: 2, borderColor: colors.primary, backgroundColor: colors.primaryLight, boxShadow: 'none' }}>
        <Label>Your anonymous case ID</Label>
        <Text selectable style={{ fontSize: font.hero, fontWeight: '800', color: colors.primaryDark, letterSpacing: 2 }}>
          {request.id}
        </Text>
        <Muted style={{ textAlign: 'center' }}>Write it down. It is the only way back to your case — no account needed.</Muted>
      </Card>

      <Card style={{ paddingVertical: spacing.lg }}>
        {steps.map((s, i) => {
          const done = i < current;
          const active = i === current;
          const last = i === steps.length - 1;
          return (
            <View key={s} style={{ flexDirection: 'row', gap: spacing.md }}>
              <View style={{ alignItems: 'center', width: 32 }}>
                <View
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: done ? colors.success : active ? colors.primary : colors.border,
                    boxShadow: active ? '0px 0px 0px 6px rgba(232,131,58,0.22)' : 'none',
                  }}
                >
                  <Text style={{ color: colors.white, fontWeight: '800' }}>{done ? '✓' : i + 1}</Text>
                </View>
                {!last && <View style={{ width: 3, flex: 1, minHeight: 22, backgroundColor: done ? colors.success : colors.border, borderRadius: 2 }} />}
              </View>
              <View style={{ flex: 1, paddingTop: 5, paddingBottom: last ? 0 : spacing.md }}>
                <Text style={{ fontSize: font.body, color: done || active ? colors.text : colors.textMuted, fontWeight: active ? '800' : '600' }}>
                  {s}
                </Text>
                {active && <Muted>In progress…</Muted>}
              </View>
            </View>
          );
        })}
      </Card>

      {request.status === 'escalated' && (
        <Card style={{ backgroundColor: colors.primaryLight, borderColor: 'transparent', boxShadow: 'none' }}>
          <Muted style={{ color: colors.text }}>
            Helpers who speak other languages can now see your request too, and staff are next. You are not
            forgotten. You can close the app and come back later with your case ID.
          </Muted>
        </Card>
      )}
      {urgent && accepted && (
        <Card style={{ backgroundColor: colors.successLight, borderColor: 'transparent', boxShadow: 'none' }}>
          <Muted style={{ color: colors.text }}>
            A trained person has verified your report. Police are never sent automatically by the app.
          </Muted>
        </Card>
      )}

      {!urgent && accepted && <Button label={`Message ${request.helperName.split(' ')[0]}`} onPress={onChat} />}
      <Button variant="secondary" label="Back to home" onPress={onBack} />
    </Screen>
  );
}


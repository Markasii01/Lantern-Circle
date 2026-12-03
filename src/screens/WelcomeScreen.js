import React from 'react';
import { Text, View } from 'react-native';
import { Screen, Button, Card, Muted, Glow, IconBubble } from '../components';
import { colors, font, spacing } from '../theme';

// First screen: a lantern glowing in a circle of light, then privacy in plain words.
export default function WelcomeScreen({ onContinue, onHelper, busy }) {
  return (
    <Screen>
      <View style={{ alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm }}>
        <Glow size={190} />
        <Text style={{ fontSize: font.hero + 4, fontWeight: '800', color: colors.text, letterSpacing: -0.5 }}>
          Lantern Circle
        </Text>
        <Text style={{ fontSize: font.body + 2, color: colors.primaryDark, fontWeight: '700' }}>Help that finds you</Text>
        <Muted style={{ textAlign: 'center', maxWidth: 320 }}>
          A safe, anonymous place for FGM survivors and girls at risk to reach real people who can help.
        </Muted>
      </View>

      <Card style={{ gap: spacing.md, paddingVertical: spacing.lg }}>
        <Point icon="🙈" title="No names needed" text="You get a random case ID. We never ask who you are." />
        <Point icon="🤝" title="Real, checked helpers" text="Peer survivors, verified professionals or trained staff, matched to you." />
        <Point icon="🚪" title="Quick exit" text="Tap “Quick exit” at the top any time to leave instantly." />
      </Card>

      <Button label={busy ? 'Connecting…' : 'Get started'} disabled={busy} onPress={onContinue} />

      <Muted style={{ textAlign: 'center' }}>
        In an emergency, call <Text style={{ fontWeight: '800', color: colors.text }}>999</Text> or the free child
        helpline <Text style={{ fontWeight: '800', color: colors.text }}>116</Text>.
      </Muted>

      <View style={{ height: 1, backgroundColor: colors.border, marginVertical: spacing.xs }} />

      <Text
        onPress={onHelper}
        accessibilityRole="link"
        style={{ textAlign: 'center', color: colors.textMuted, fontSize: font.small + 1 }}
      >
        Volunteer or staff?{'  '}
        <Text style={{ color: colors.primaryDark, fontWeight: '700' }}>Helper sign in ›</Text>
      </Text>
      <Muted style={{ textAlign: 'center', fontSize: font.small - 1 }}>A USIU-Africa student project</Muted>
    </Screen>
  );
}

function Point({ icon, title, text }) {
  return (
    <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
      <IconBubble icon={icon} size={44} />
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '700', fontSize: font.body, color: colors.text }}>{title}</Text>
        <Muted>{text}</Muted>
      </View>
    </View>
  );
}

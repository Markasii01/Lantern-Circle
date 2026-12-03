import React, { useState } from 'react';
import { Text, Pressable, View } from 'react-native';
import { Screen, Card, Muted, IconBubble } from '../components';
import { LEARN_TOPICS } from '../data';
import { colors, font, spacing } from '../theme';

// Expandable list of reviewed facts. Tap a topic to open it.
export default function LearnScreen({ onBack, onQuickExit }) {
  const [open, setOpen] = useState(0);

  return (
    <Screen title="Learn and understand" subtitle="Short, reviewed facts. Tap a topic to open it." onBack={onBack} onQuickExit={onQuickExit}>
      {LEARN_TOPICS.map((t, i) => (
        <Pressable key={t.title} onPress={() => setOpen(open === i ? -1 : i)} accessibilityRole="button">
          <Card style={open === i && { borderColor: colors.primary, borderWidth: 2 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <IconBubble icon={t.icon} size={42} />
              <Text style={{ flex: 1, fontSize: font.body + 1, fontWeight: '700', color: colors.text }}>{t.title}</Text>
              <Text style={{ color: colors.primaryDark, fontSize: 22, fontWeight: '800' }}>{open === i ? '−' : '+'}</Text>
            </View>
            {open === i && <Muted style={{ marginTop: spacing.md, fontSize: font.body, lineHeight: 24 }}>{t.body}</Muted>}
          </Card>
        </Pressable>
      ))}
      <Muted style={{ textAlign: 'center' }}>Sources: WHO, UNICEF, KDHS 2022, UN General Assembly (2012).</Muted>
    </Screen>
  );
}

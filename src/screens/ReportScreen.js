import React, { useState } from 'react';
import { Text, TextInput, View } from 'react-native';
import { Screen, Card, Label, Chips, Button, Muted, IconBubble } from '../components';
import { styles } from '../components';
import { colors, font, spacing } from '../theme';

const WHEN = ['Within days', 'Within weeks', 'Not sure'];

// Report a girl at risk. Only goes to human triage staff (slide 12).
export default function ReportScreen({ onBack, onQuickExit, onSubmit, busy }) {
  const [area, setArea] = useState('');
  const [when, setWhen] = useState(WHEN[2]);
  const [details, setDetails] = useState('');

  return (
    <Screen title="Report a girl at risk" onBack={onBack} onQuickExit={onQuickExit}>
      <Card style={{ backgroundColor: colors.urgentLight, borderColor: '#F0C2BB', gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <IconBubble icon="🚨" tone="urgent" size={40} />
          <Text style={{ flex: 1, fontWeight: '800', color: colors.urgent, fontSize: font.body }}>
            In danger right now? Call 999 or 116 (free).
          </Text>
        </View>
        <Muted style={{ color: colors.text }}>
          Your report is read only by verified staff, who decide the next safe step. Police are never sent
          automatically. You stay anonymous.
        </Muted>
      </Card>

      <Label>General area (county or town)</Label>
      <TextInput value={area} onChangeText={setArea} placeholder="e.g. Kajiado" style={input} placeholderTextColor={colors.textMuted} />

      <Label>When might it happen?</Label>
      <Chips options={WHEN} value={when} onChange={setWhen} />

      <Label>What do you know? (optional)</Label>
      <TextInput
        value={details}
        onChangeText={setDetails}
        placeholder="Only share what you are comfortable with. No names needed."
        placeholderTextColor={colors.textMuted}
        multiline
        style={[input, { minHeight: 110, textAlignVertical: 'top' }]}
      />

      <Button variant="urgent" label={busy ? 'Sending…' : 'Send to triage staff'} disabled={!area.trim() || busy} onPress={() => onSubmit({ area, when, details })} />
    </Screen>
  );
}

const input = styles.input;

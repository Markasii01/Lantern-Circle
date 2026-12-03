import React, { useState } from 'react';
import { Text } from 'react-native';
import { Screen, OptionCard, Label, Chips, Button, Muted, Card } from '../components';
import { colors, spacing } from '../theme';
import { HELP_TYPES, LANGUAGES, PROFESSIONAL_KINDS } from '../data';

// Step-by-step form: what help → (which professional) → language → send.
export default function RequestScreen({ onBack, onQuickExit, onSubmit, busy }) {
  const [type, setType] = useState(null);
  const [kind, setKind] = useState(PROFESSIONAL_KINDS[0]);
  const [language, setLanguage] = useState(LANGUAGES[0]);

  return (
    <Screen title="Request support" subtitle="Two quick choices, then a real person is asked to help you." onBack={onBack} onQuickExit={onQuickExit}>
      <Label>1. What kind of help?</Label>
      {HELP_TYPES.map((t) => (
        <OptionCard
          key={t.id}
          icon={t.icon}
          title={t.title}
          description={t.description}
          selected={type === t.id}
          onPress={() => setType(t.id)}
        />
      ))}

      {type === 'professional' && (
        <>
          <Label>Which professional?</Label>
          <Chips options={PROFESSIONAL_KINDS} value={kind} onChange={setKind} />
        </>
      )}

      <Label>2. Preferred language</Label>
      <Chips options={LANGUAGES} value={language} onChange={setLanguage} />

      <Card style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center', backgroundColor: colors.primaryLight, borderColor: 'transparent', boxShadow: 'none' }}>
        <Text style={{ fontSize: 22 }}>🔒</Text>
        <Muted style={{ flex: 1, color: colors.text }}>We will not ask your name. You get a case ID to follow your request.</Muted>
      </Card>

      <Button
        label={busy ? 'Sending…' : 'Send request'}
        disabled={!type || busy}
        onPress={() => onSubmit({ type, kind: type === 'professional' ? kind : null, language })}
      />
    </Screen>
  );
}

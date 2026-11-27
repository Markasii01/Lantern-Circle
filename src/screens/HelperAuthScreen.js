import React, { useState } from 'react';
import { Text } from 'react-native';
import { Screen, Field, Button, Muted, Label, Chips, MultiChips, Card } from '../components';
import { LANGUAGES, PROFESSIONAL_KINDS, ROLES } from '../data';
import { colors, font } from '../theme';

// Sign in or apply as a helper (peer volunteer, professional or triage staff).
// New helpers can't see any case until an admin approves them.
export default function HelperAuthScreen({ onBack, onSignIn, onSignUp, busy }) {
  const [mode, setMode] = useState('signIn'); // 'signIn' | 'signUp'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [roleLabel, setRoleLabel] = useState(ROLES[0].label);
  const [kind, setKind] = useState(PROFESSIONAL_KINDS[0]);
  const [languages, setLanguages] = useState([LANGUAGES[0]]);

  const role = ROLES.find((r) => r.label === roleLabel).id;
  const signingUp = mode === 'signUp';
  const ready = email.trim() && password.length >= 6 && (!signingUp || (displayName.trim() && languages.length > 0));

  const submit = () => {
    if (!ready || busy) return;
    if (signingUp) onSignUp({ email, password, displayName, role, kind, languages });
    else onSignIn({ email, password });
  };

  return (
    <Screen title={signingUp ? 'Apply to be a helper' : 'Helper sign in'} onBack={onBack}>
      <Chips options={['Sign in', 'Apply']} value={signingUp ? 'Apply' : 'Sign in'} onChange={(v) => setMode(v === 'Apply' ? 'signUp' : 'signIn')} />

      <Field label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" autoCorrect={false} keyboardType="email-address" placeholder="you@example.org" />
      <Field label="Password" value={password} onChangeText={setPassword} secureTextEntry placeholder="At least 6 characters" onSubmitEditing={submit} />

      {signingUp && (
        <>
          <Field
            label="First name or initial"
            value={displayName}
            onChangeText={setDisplayName}
            maxLength={30}
            placeholder="e.g. Amani or Dr. W."
          />
          <Muted>Survivors will see this name, so first name or an initial is enough.</Muted>

          <Label>I want to help as</Label>
          <Chips options={ROLES.map((r) => r.label)} value={roleLabel} onChange={setRoleLabel} />

          {role === 'professional' && (
            <>
              <Label>My profession</Label>
              <Chips options={PROFESSIONAL_KINDS} value={kind} onChange={setKind} />
            </>
          )}

          <Label>Languages I can support in</Label>
          <MultiChips options={LANGUAGES} values={languages} onChange={setLanguages} />

          <Card style={{ backgroundColor: colors.primaryLight, borderColor: 'transparent' }}>
            <Text style={{ fontWeight: '700', color: colors.text, fontSize: font.body }}>What happens next</Text>
            <Muted>
              The Lantern Circle team checks every helper before they can see any request. You will be able to
              sign in now, but cases appear only after you are approved.
            </Muted>
          </Card>
        </>
      )}

      <Button
        label={busy ? 'Please wait…' : signingUp ? 'Send application' : 'Sign in'}
        disabled={!ready || busy}
        onPress={submit}
      />
    </Screen>
  );
}

import React, { useState } from 'react';
import { Screen, Field, Button, Muted } from '../components';
import { normalizeCaseId } from '../data';

// Come back to a case later: the case ID is the only key, no account needed.
export default function FindCaseScreen({ onBack, onQuickExit, onFind, busy }) {
  const [text, setText] = useState('');
  const id = normalizeCaseId(text);

  return (
    <Screen title="Find my case" onBack={onBack} onQuickExit={onQuickExit}>
      <Muted>Type the case ID you were given, for example LC-7K2Q-9MXA.</Muted>
      <Field
        label="Case ID"
        value={text}
        onChangeText={setText}
        placeholder="LC-XXXX-XXXX"
        autoCapitalize="characters"
        autoCorrect={false}
        onSubmitEditing={() => id && onFind(id)}
      />
      {text.length > 0 && !id && <Muted>A case ID has 8 letters or numbers after “LC”.</Muted>}
      <Button label={busy ? 'Looking…' : 'Open my case'} disabled={!id || busy} onPress={() => onFind(id)} />
    </Screen>
  );
}

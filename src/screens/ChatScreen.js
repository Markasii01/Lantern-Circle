import React, { useState } from 'react';
import { Text, TextInput, View, Pressable } from 'react-native';
import { Screen, Muted, IconBubble, styles as s } from '../components';
import { colors, font, radius, spacing, shadow } from '../theme';

// A simple chat. Used for the peer circle and for talking with a matched helper.
// messages: [{ from: 'me' | name, text }]
export default function ChatScreen({ title, subtitle, me, messages, onSend, onBack, onQuickExit }) {
  const [text, setText] = useState('');

  const send = () => {
    if (!text.trim()) return;
    onSend(text.trim());
    setText('');
  };

  return (
    <Screen title={title} onBack={onBack} onQuickExit={onQuickExit}>
      {subtitle ? <Muted>{subtitle}</Muted> : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, alignSelf: 'flex-start', backgroundColor: colors.primaryLight, borderRadius: radius.pill, paddingVertical: 6, paddingLeft: 6, paddingRight: 14 }}>
        <IconBubble icon="🏮" size={26} />
        <Text style={{ color: colors.primaryDark, fontWeight: '700', fontSize: font.small }}>You appear as {me}</Text>
      </View>

      <View style={{ gap: spacing.sm, minHeight: 160, paddingVertical: spacing.sm }}>
        {messages.length === 0 && (
          <Muted style={{ textAlign: 'center', marginTop: spacing.lg }}>No messages yet. Say hello when you are ready.</Muted>
        )}
        {messages.map((m, i) => {
          const mine = m.from === 'me';
          const showName = !mine && (i === 0 || messages[i - 1].from !== m.from);
          return (
            <View key={i} style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '84%', gap: 2 }}>
              {showName && <Text style={{ fontSize: font.small - 1, fontWeight: '800', color: colors.primaryDark, marginLeft: 12 }}>{m.from}</Text>}
              <View
                style={{
                  backgroundColor: mine ? colors.primary : colors.white,
                  borderWidth: mine ? 0 : 1,
                  borderColor: colors.border,
                  borderRadius: radius.lg,
                  borderBottomRightRadius: mine ? 6 : radius.lg,
                  borderBottomLeftRadius: mine ? radius.lg : 6,
                  paddingVertical: 10,
                  paddingHorizontal: 14,
                  boxShadow: mine ? '0px 3px 10px rgba(232,131,58,0.25)' : shadow,
                }}
              >
                <Text style={{ fontSize: font.body, color: mine ? colors.white : colors.text, lineHeight: 22 }}>{m.text}</Text>
              </View>
            </View>
          );
        })}
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
        <TextInput
          value={text}
          onChangeText={setText}
          onSubmitEditing={send}
          placeholder="Type a message…"
          placeholderTextColor={colors.textMuted}
          style={[s.input, { flex: 1, borderRadius: radius.pill, paddingHorizontal: 18 }]}
        />
        <Pressable
          onPress={send}
          accessibilityRole="button"
          accessibilityLabel="Send message"
          style={{ backgroundColor: colors.primary, borderRadius: 26, width: 52, height: 52, alignItems: 'center', justifyContent: 'center', boxShadow: '0px 4px 12px rgba(232,131,58,0.35)' }}
        >
          <Text style={{ color: colors.white, fontSize: 20, fontWeight: '800' }}>➤</Text>
        </Pressable>
      </View>
      <Muted style={{ textAlign: 'center', fontSize: font.small }}>🔒 Please don't share real names, phone numbers or places.</Muted>
    </Screen>
  );
}

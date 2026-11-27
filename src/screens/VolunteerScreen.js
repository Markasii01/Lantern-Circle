import React from 'react';
import { Text, View } from 'react-native';
import { Screen, Card, Muted, Button, Label } from '../components';
import { ROLES } from '../data';
import { colors, font, spacing } from '../theme';

// The helper side. Real, approved helpers switch themselves "available",
// see requests matched to their role and languages, and the first to accept takes the case.
//   profile: volunteers/{uid} document (null while loading)
//   queue:   open requests matched to this helper
//   myCases: cases this helper has accepted
export default function VolunteerScreen({ profile, queue, myCases, onToggleAvailable, onAccept, onOpenChat, onSignOut, busy }) {
  if (!profile) {
    return (
      <Screen title="Helper dashboard">
        <Muted>Loading your profile… If this does not go away, sign out and apply again.</Muted>
        <Button variant="secondary" label="Sign out" onPress={onSignOut} />
      </Screen>
    );
  }

  const roleLabel = ROLES.find((r) => r.id === profile.role)?.label || profile.role;
  const about = [roleLabel, profile.kind, (profile.languages || []).join(', ')].filter(Boolean).join(' · ');

  if (!profile.approved) {
    return (
      <Screen title={`Hi ${profile.displayName}`}>
        <Muted>{about}</Muted>
        <Card style={{ backgroundColor: colors.primaryLight, borderColor: 'transparent', gap: spacing.sm }}>
          <Text style={{ fontWeight: '800', color: colors.text, fontSize: font.body }}>⏳ Waiting for approval</Text>
          <Muted>
            Thank you for applying. The Lantern Circle team will check your details. Once you are approved,
            requests will appear here. This page updates by itself.
          </Muted>
        </Card>
        <Button variant="secondary" label="Sign out" onPress={onSignOut} />
      </Screen>
    );
  }

  const isStaff = profile.role === 'staff';
  const active = myCases.filter((c) => c.status === 'accepted');

  return (
    <Screen title={`Hi ${profile.displayName}`}>
      <Muted>{about}</Muted>

      <Card
        style={{
          backgroundColor: profile.available ? colors.successLight : colors.card,
          borderColor: profile.available ? colors.success : colors.border,
          gap: spacing.sm,
        }}
      >
        <Text style={{ fontWeight: '800', color: colors.text, fontSize: font.body }}>
          {profile.available ? '🟢 You are available' : '⚪ You are offline'}
        </Text>
        <Muted>
          {profile.available
            ? 'New requests that match you will appear below.'
            : 'Go available when you have time to reply. Only available helpers are shown requests.'}
        </Muted>
        <Button
          variant={profile.available ? 'secondary' : 'primary'}
          label={profile.available ? 'Go offline' : 'Go available'}
          disabled={busy}
          onPress={() => onToggleAvailable(!profile.available)}
        />
      </Card>

      {profile.available && (
        <>
          <Label>Waiting for a helper ({queue.length})</Label>
          {queue.length === 0 && (
            <Card>
              <Muted>No one is waiting right now. Keep the app open — new requests appear here instantly.</Muted>
            </Card>
          )}
          {queue.map((r) => {
            const urgent = r.type === 'urgent';
            return (
              <Card key={r.id} style={{ gap: spacing.sm, borderColor: urgent ? colors.urgent : colors.border }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontWeight: '800', fontSize: font.body, color: colors.text }}>{r.id}</Text>
                  <Text style={{ color: urgent ? colors.urgent : colors.primaryDark, fontWeight: '700' }}>
                    {urgent ? 'URGENT REPORT' : r.type === 'peer' ? 'Peer support' : r.kind}
                  </Text>
                </View>
                {urgent ? (
                  <>
                    <Muted>Area: {r.area} · {r.when}</Muted>
                    {r.details ? <Text style={{ color: colors.text }}>{r.details}</Text> : null}
                  </>
                ) : (
                  <Muted>
                    Language: {r.language} · waiting {minutesAgo(r.createdAt)}
                  </Muted>
                )}
                <Button
                  variant={urgent ? 'urgent' : 'primary'}
                  label={urgent ? 'Take this report' : 'Accept this case'}
                  disabled={busy}
                  onPress={() => onAccept(r.id)}
                />
              </Card>
            );
          })}
        </>
      )}

      <Label>My cases ({active.length})</Label>
      {active.length === 0 && (
        <Card>
          <Muted>Cases you accept will stay here so you can keep talking.</Muted>
        </Card>
      )}
      {active.map((c) => (
        <Card key={c.id} style={{ gap: spacing.sm }}>
          <Text style={{ fontWeight: '700', color: colors.text }}>{c.id}</Text>
          <Muted>
            {c.type === 'urgent' ? `Report · ${c.area} · ${c.when}` : `${c.type === 'peer' ? 'Peer support' : c.kind} · ${c.language}`}
          </Muted>
          {c.type === 'urgent' ? (
            c.details ? <Text style={{ color: colors.text }}>{c.details}</Text> : null
          ) : (
            <Button label="Open chat" onPress={() => onOpenChat(c.id)} />
          )}
        </Card>
      ))}

      {isStaff && (
        <Muted>
          As triage staff you see urgent reports, and any request no one has answered for 30 minutes. Police are
          never contacted automatically — you decide the next safe step.
        </Muted>
      )}

      <Button variant="secondary" label="Sign out" onPress={onSignOut} />
    </Screen>
  );
}

function minutesAgo(ts) {
  const ms = ts && ts.toMillis ? Date.now() - ts.toMillis() : 0;
  const min = Math.max(0, Math.round(ms / 60000));
  return min < 1 ? 'just now' : `${min} min`;
}

import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { Screen, Card, Muted, Button, Label, NightCard, Glow } from '../components';
import { ROLES } from '../data';
import { colors, font, radius, spacing } from '../theme';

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
      <Screen>
        <View style={{ alignItems: 'center', gap: spacing.sm }}>
          <Glow size={150} icon="⏳" />
          <Text style={{ fontSize: font.title + 2, fontWeight: '800', color: colors.text }}>Thank you, {profile.displayName}</Text>
          <Muted style={{ textAlign: 'center' }}>{about}</Muted>
        </View>
        <Card style={{ gap: spacing.sm }}>
          <Text style={{ fontWeight: '800', color: colors.text, fontSize: font.body }}>Waiting for approval</Text>
          <Muted>
            The Lantern Circle team checks every helper before they can see any request, to keep survivors safe.
            Once you are approved, requests will appear here. This page updates by itself.
          </Muted>
        </Card>
        <Button variant="secondary" label="Sign out" onPress={onSignOut} />
      </Screen>
    );
  }

  const isStaff = profile.role === 'staff';
  const active = myCases.filter((c) => c.status === 'accepted');
  const on = profile.available;

  return (
    <Screen>
      <NightCard>
        <Text style={{ color: colors.primaryLight, fontSize: font.small, fontWeight: '800', letterSpacing: 1.2 }}>HELPER DASHBOARD</Text>
        <Text style={{ color: colors.white, fontSize: font.title + 2, fontWeight: '800' }}>Hi {profile.displayName}</Text>
        <Text style={{ color: '#E9DCCF', fontSize: font.small + 1 }}>{about}</Text>

        <Pressable
          onPress={() => !busy && onToggleAvailable(!on)}
          accessibilityRole="switch"
          accessibilityState={{ checked: on, disabled: busy }}
          style={{
            marginTop: spacing.sm,
            flexDirection: 'row',
            alignItems: 'center',
            gap: spacing.md,
            backgroundColor: on ? 'rgba(46,125,91,0.25)' : 'rgba(255,255,255,0.08)',
            borderRadius: radius.md,
            padding: spacing.md,
            opacity: busy ? 0.6 : 1,
          }}
        >
          <View style={{ width: 52, height: 30, borderRadius: 15, backgroundColor: on ? colors.success : '#6E625A', padding: 3, alignItems: on ? 'flex-end' : 'flex-start' }}>
            <View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: colors.white }} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ color: colors.white, fontWeight: '800', fontSize: font.body }}>{on ? 'You are available' : 'You are offline'}</Text>
            <Text style={{ color: '#E9DCCF', fontSize: font.small }}>
              {on ? 'Matched requests appear below instantly.' : 'Tap to go available when you have time.'}
            </Text>
          </View>
        </Pressable>

        <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs }}>
          <Stat n={on ? queue.length : '–'} label="waiting" />
          <Stat n={active.length} label="my cases" />
        </View>
      </NightCard>

      {on && (
        <>
          <Label>Waiting for a helper</Label>
          {queue.length === 0 && (
            <Card style={{ alignItems: 'center', gap: spacing.xs, paddingVertical: spacing.lg }}>
              <Text style={{ fontSize: 28 }}>🌙</Text>
              <Muted style={{ textAlign: 'center' }}>No one is waiting right now. Keep the app open — new requests appear here instantly.</Muted>
            </Card>
          )}
          {queue.map((r) => {
            const urgent = r.type === 'urgent';
            return (
              <Card key={r.id} style={{ gap: spacing.sm, borderLeftWidth: 5, borderLeftColor: urgent ? colors.urgent : colors.primary }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm }}>
                  <Text style={{ fontWeight: '800', fontSize: font.body, color: colors.text, letterSpacing: 0.5 }}>
                    {r.id}
                  </Text>
                  <Tag urgent={urgent}>{urgent ? 'URGENT REPORT' : r.type === 'peer' ? 'Peer support' : r.kind}</Tag>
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

      <Label>My cases</Label>
      {active.length === 0 && (
        <Card>
          <Muted>Cases you accept will stay here so you can keep talking.</Muted>
        </Card>
      )}
      {active.map((c) => (
        <Card key={c.id} style={{ gap: spacing.sm, borderLeftWidth: 5, borderLeftColor: colors.success }}>
          <Text style={{ fontWeight: '800', color: colors.text, letterSpacing: 0.5 }}>
            {c.id}
          </Text>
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

function Stat({ n, label }) {
  return (
    <View style={{ flex: 1, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: radius.sm, paddingVertical: 10, alignItems: 'center' }}>
      <Text style={{ color: colors.white, fontSize: font.title, fontWeight: '800' }}>{n}</Text>
      <Text style={{ color: '#E9DCCF', fontSize: font.small }}>{label}</Text>
    </View>
  );
}

function Tag({ urgent, children }) {
  return (
    <View style={{ backgroundColor: urgent ? colors.urgentLight : colors.primaryLight, borderRadius: radius.pill, paddingVertical: 4, paddingHorizontal: 10 }}>
      <Text style={{ color: urgent ? colors.urgent : colors.primaryDark, fontWeight: '800', fontSize: font.small - 1 }}>{children}</Text>
    </View>
  );
}

function minutesAgo(ts) {
  const ms = ts && ts.toMillis ? Date.now() - ts.toMillis() : 0;
  const min = Math.max(0, Math.round(ms / 60000));
  return min < 1 ? 'just now' : `${min} min`;
}

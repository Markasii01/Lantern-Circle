// Small reusable building blocks used by every screen.
//
// Design idea: a lantern in the dark. Soft rings of warm light (the "circle"),
// calm rounded cards, and one strong colour (lantern orange) for the next step.
// Quick exit is always in the same place at the top.
import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, ScrollView } from 'react-native';
import { colors, spacing, radius, font, shadow, maxWidth } from './theme';

// A screen wrapper: header with back button + "Quick exit", then scrollable content.
export function Screen({ title, subtitle, onBack, onQuickExit, children }) {
  return (
    <View style={styles.screen}>
      <View style={styles.headerWrap}>
        <View style={styles.header}>
          {onBack ? (
            <Pressable onPress={onBack} hitSlop={12} accessibilityRole="button" accessibilityLabel="Go back" style={styles.backButton}>
              <Text style={styles.headerLink}>‹  Back</Text>
            </Pressable>
          ) : (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={{ fontSize: 18 }}>🏮</Text>
              <Text style={styles.brand}>Lantern Circle</Text>
            </View>
          )}
          {onQuickExit && (
            <Pressable
              onPress={onQuickExit}
              style={styles.exitButton}
              accessibilityRole="button"
              accessibilityLabel="Quick exit. Leaves the app immediately"
            >
              <Text style={styles.exitText}>✕  Quick exit</Text>
            </Pressable>
          )}
        </View>
      </View>
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scroll}>
        <View style={styles.content}>
          {title ? (
            <View style={{ gap: 4, marginBottom: 2 }}>
              <Text style={styles.title}>{title}</Text>
              {subtitle ? <Muted>{subtitle}</Muted> : null}
            </View>
          ) : null}
          {children}
        </View>
      </ScrollView>
    </View>
  );
}

// The lantern with rings of light around it: help reaching outwards in a circle.
export function Glow({ size = 180, icon = '🏮', dark = false }) {
  const ring = (scale, color) => ({
    position: 'absolute',
    width: size * scale,
    height: size * scale,
    borderRadius: (size * scale) / 2,
    backgroundColor: color,
  });
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={ring(1, dark ? 'rgba(232,131,58,0.10)' : colors.glow)} />
      <View style={ring(0.72, dark ? 'rgba(232,131,58,0.18)' : colors.glow)} />
      <View style={ring(0.46, dark ? 'rgba(232,131,58,0.30)' : colors.glowStrong)} />
      <Text style={{ fontSize: size * 0.3 }}>{icon}</Text>
    </View>
  );
}

// Warm dark card ("night") used for reassurance messages.
export function NightCard({ children, style }) {
  return (
    <View style={[styles.nightCard, style]}>
      {/* soft rings of lantern light in the corner */}
      <View style={[styles.nightRing, { width: 260, height: 260, borderRadius: 130, right: -110, top: -110, backgroundColor: 'rgba(232,131,58,0.07)' }]} />
      <View style={[styles.nightRing, { width: 170, height: 170, borderRadius: 85, right: -65, top: -65, backgroundColor: 'rgba(232,131,58,0.10)' }]} />
      <View style={[styles.nightRing, { width: 90, height: 90, borderRadius: 45, right: -25, top: -25, backgroundColor: 'rgba(232,131,58,0.16)' }]} />
      {children}
    </View>
  );
}

// Round, softly tinted circle holding an emoji icon.
export function IconBubble({ icon, tone = 'normal', size = 48 }) {
  const bg = { normal: colors.primaryLight, urgent: '#F7D2CC', success: colors.successLight, onTint: colors.white }[tone];
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: size * 0.48 }}>{icon}</Text>
    </View>
  );
}

// Big, easy-to-tap button. variant: 'primary' | 'secondary' | 'urgent' | 'ghost'
export function Button({ label, onPress, variant = 'primary', disabled }) {
  const v = buttonVariants[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: v.bg, borderColor: v.border },
        variant === 'primary' && !disabled && { boxShadow: '0px 6px 18px rgba(232, 131, 58, 0.35)' },
        pressed && { opacity: 0.85, transform: [{ scale: 0.99 }] },
        disabled && { opacity: 0.4 },
      ]}
    >
      <Text style={[styles.buttonText, { color: v.text }]}>{label}</Text>
    </Pressable>
  );
}

// A tappable card with an icon bubble, title and short description.
export function OptionCard({ icon, title, description, onPress, selected, tone = 'normal' }) {
  const urgent = tone === 'urgent';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      style={({ pressed }) => [
        styles.card,
        styles.optionCard,
        urgent && { backgroundColor: colors.urgentLight, borderColor: '#F0C2BB' },
        selected && { borderColor: colors.primary, backgroundColor: colors.primaryLight, borderWidth: 2 },
        pressed && { opacity: 0.9 },
      ]}
    >
      <IconBubble icon={icon} tone={selected ? 'onTint' : urgent ? 'urgent' : 'normal'} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.optionTitle, urgent && { color: colors.urgent }]}>{title}</Text>
        {description ? <Text style={styles.muted}>{description}</Text> : null}
      </View>
      <View style={[styles.chevronDot, selected && { backgroundColor: colors.primary }]}>
        <Text style={[styles.chevron, selected && { color: colors.white }, urgent && !selected && { color: colors.urgent }]}>
          {selected ? '✓' : '›'}
        </Text>
      </View>
    </Pressable>
  );
}

export function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

// Row of pill-shaped choices (e.g. language).
export function Chips({ options, value, onChange }) {
  return (
    <View style={styles.chips}>
      {options.map((opt) => {
        const active = opt === value;
        return (
          <Pressable
            key={opt}
            onPress={() => onChange(opt)}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.chipText, active && { color: colors.white }]}>{opt}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// Like Chips, but several can be picked (e.g. languages a helper speaks).
export function MultiChips({ options, values, onChange }) {
  const toggle = (opt) => onChange(values.includes(opt) ? values.filter((v) => v !== opt) : [...values, opt]);
  return (
    <View style={styles.chips}>
      {options.map((opt) => {
        const active = values.includes(opt);
        return (
          <Pressable
            key={opt}
            onPress={() => toggle(opt)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: active }}
            style={[styles.chip, active && styles.chipActive]}
          >
            <Text style={[styles.chipText, active && { color: colors.white }]}>{active ? '✓ ' : ''}{opt}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// A labelled text box.
export function Field({ label, style, ...props }) {
  return (
    <View style={{ gap: spacing.sm }}>
      {label ? <Label>{label}</Label> : null}
      <TextInput placeholderTextColor={colors.textMuted} style={[styles.input, style]} {...props} />
    </View>
  );
}

// Red message at the bottom of the screen. Tap to close.
export function ErrorBanner({ message, onClose }) {
  if (!message) return null;
  return (
    <Pressable onPress={onClose} accessibilityRole="alert" style={styles.errorBanner}>
      <Text style={{ color: colors.white, fontWeight: '700', fontSize: font.body }}>{message}</Text>
      <Text style={{ color: colors.white, opacity: 0.8, fontSize: font.small }}>Tap to close</Text>
    </Pressable>
  );
}

// Small section heading with a lantern-orange dot.
export function Label({ children }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: spacing.xs }}>
      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary }} />
      <Text style={styles.label}>{children}</Text>
    </View>
  );
}

export function Muted({ children, style }) {
  return <Text style={[styles.muted, style]}>{children}</Text>;
}

const buttonVariants = {
  primary: { bg: colors.primary, border: colors.primary, text: colors.white },
  secondary: { bg: colors.white, border: colors.border, text: colors.text },
  urgent: { bg: colors.urgent, border: colors.urgent, text: colors.white },
  ghost: { bg: 'transparent', border: 'transparent', text: colors.primaryDark },
};

export const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  headerWrap: {
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  header: {
    width: '100%',
    maxWidth,
    alignSelf: 'center',
    paddingTop: 48,
    paddingHorizontal: spacing.md,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brand: { fontSize: font.body, fontWeight: '800', color: colors.primaryDark, letterSpacing: 0.2 },
  backButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
    backgroundColor: colors.primaryLight,
  },
  headerLink: { fontSize: font.body - 1, color: colors.primaryDark, fontWeight: '700' },
  exitButton: {
    backgroundColor: colors.night,
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
  },
  exitText: { color: colors.white, fontWeight: '700', fontSize: font.small },
  scroll: { flexGrow: 1 },
  content: {
    width: '100%',
    maxWidth,
    alignSelf: 'center',
    padding: spacing.md,
    paddingTop: spacing.lg,
    paddingBottom: 72,
    gap: spacing.md,
  },
  title: { fontSize: font.title + 4, fontWeight: '800', color: colors.text, letterSpacing: -0.3 },
  button: {
    paddingVertical: 17,
    borderRadius: radius.pill,
    alignItems: 'center',
    borderWidth: 1.5,
  },
  buttonText: { fontSize: font.body + 1, fontWeight: '800', letterSpacing: 0.2 },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    boxShadow: shadow,
  },
  nightCard: {
    backgroundColor: colors.night,
    borderRadius: radius.lg,
    padding: spacing.lg,
    overflow: 'hidden',
    gap: spacing.sm,
  },
  nightRing: { position: 'absolute' },
  optionCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: 14 },
  optionTitle: { fontSize: font.body + 1, fontWeight: '700', color: colors.text, marginBottom: 2 },
  chevronDot: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  chevron: { fontSize: 18, color: colors.primaryDark, fontWeight: '800', marginTop: -2 },
  muted: { fontSize: font.small + 1, color: colors.textMuted, lineHeight: 20 },
  label: { fontSize: font.small - 1, fontWeight: '800', color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1.2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontWeight: '700', color: colors.text },
  input: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: 14,
    fontSize: font.body,
    color: colors.text,
  },
  errorBanner: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    bottom: spacing.lg,
    maxWidth: maxWidth - spacing.md * 2,
    alignSelf: 'center',
    backgroundColor: colors.urgent,
    borderRadius: radius.md,
    padding: spacing.md,
    gap: 2,
    boxShadow: '0px 8px 24px rgba(192, 57, 43, 0.35)',
  },
});

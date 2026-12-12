import { useState } from "react";
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { useAppPreferences } from "@/providers/AppPreferencesProvider";

export function WelcomeSheet() {
  const { colors, preferences, finishOnboarding } = useAppPreferences();
  const [name, setName] = useState("");

  if (preferences.hasCompletedOnboarding) return null;

  return (
    <Modal visible animationType="fade" transparent>
      <View style={[styles.backdrop, { backgroundColor: colors.background }]}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={[styles.mark, { backgroundColor: colors.primarySoft }]}><Text style={[styles.markText, { color: colors.primary }]}>✦</Text></View>
          <Text style={[styles.eyebrow, { color: colors.primary }]}>WELCOME TO VIDYA SEVA</Text>
          <Text style={[styles.title, { color: colors.text }]}>What should we call you?</Text>
          <Text style={[styles.subtitle, { color: colors.mutedText }]}>Start with local reminders now. Google, Calendar, and Gmail can be connected later.</Text>
          <TextInput value={name} onChangeText={setName} autoFocus autoCapitalize="words" placeholder="Your name" placeholderTextColor={colors.subtleText} style={[styles.input, { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text }]} onSubmitEditing={() => void finishOnboarding(name)} />
          <Pressable style={[styles.button, { backgroundColor: colors.primary }]} onPress={() => void finishOnboarding(name)}><Text style={[styles.buttonText, { color: colors.inverseText }]}>Continue</Text></Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { alignItems: "center", flex: 1, justifyContent: "center", padding: 24 },
  card: { borderRadius: 28, borderWidth: 1, padding: 24, width: "100%" },
  mark: { alignItems: "center", borderRadius: 20, height: 52, justifyContent: "center", marginBottom: 22, width: 52 },
  markText: { fontSize: 24 }, eyebrow: { fontSize: 10, fontWeight: "900", letterSpacing: 1.2 },
  title: { fontSize: 25, fontWeight: "800", marginTop: 7 }, subtitle: { fontSize: 14, lineHeight: 20, marginTop: 9 },
  input: { borderRadius: 14, borderWidth: 1, fontSize: 16, height: 52, marginTop: 22, paddingHorizontal: 14 },
  button: { alignItems: "center", borderRadius: 14, marginTop: 12, paddingVertical: 16 }, buttonText: { fontSize: 15, fontWeight: "800" },
});

import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

type Props = { value: string; onChange: (value: string) => void; onOpenCreate: () => void; onExtract: () => void; isExtracting: boolean };

export function QuickAddBar({ value, onChange, onOpenCreate, onExtract, isExtracting }: Props) {
  const { colors } = useAppPreferences();
  return (
    <View style={[styles.bar, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
      <View style={styles.home}><Text style={[styles.homeIcon, { color: colors.primary }]}>⌂</Text></View>
      <TextInput value={value} onChangeText={onChange} onSubmitEditing={onOpenCreate} placeholder="Add a reminder..." placeholderTextColor={colors.subtleText} returnKeyType="next" style={[styles.input, { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text }]} />
      <Pressable accessibilityLabel="Suggest reminders with AI" disabled={!value.trim() || isExtracting} style={[styles.ai, { backgroundColor: colors.primarySoft, opacity: !value.trim() || isExtracting ? 0.55 : 1 }]} onPress={onExtract}><Text style={[styles.aiText, { color: colors.primary }]}>{isExtracting ? "…" : "✦"}</Text></Pressable>
      <Pressable accessibilityLabel="Create reminder manually" style={[styles.add, { backgroundColor: colors.primary }]} onPress={onOpenCreate}><Text style={[styles.addText, { color: colors.inverseText }]}>+</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { alignItems: "center", backgroundColor: "#FFFFFF", borderTopColor: "#E4EAF5", borderTopWidth: 1, flexDirection: "row", paddingHorizontal: 18, paddingVertical: 13 },
  home: { alignItems: "center", height: 45, justifyContent: "center", marginRight: 10, width: 38 },
  homeIcon: { color: "#1F62DB", fontSize: 26, fontWeight: "700" },
  input: { backgroundColor: "#F3F6FB", borderColor: "#E3E9F3", borderRadius: 16, borderWidth: 1, color: "#24324A", flex: 1, fontSize: 14, height: 48, paddingHorizontal: 15 },
  ai: { alignItems: "center", borderRadius: 14, height: 42, justifyContent: "center", marginLeft: 8, width: 42 },
  aiText: { fontSize: 18, fontWeight: "800" },
  add: { alignItems: "center", backgroundColor: "#1F62DB", borderRadius: 14, height: 42, justifyContent: "center", marginLeft: 8, width: 42 },
  addText: { color: "#FFFFFF", fontSize: 28, fontWeight: "400", marginTop: -2 },
});

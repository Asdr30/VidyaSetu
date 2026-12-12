import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import type { ReminderSuggestion } from "@/lib/reminder-api";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

type Props = {
  visible: boolean;
  suggestions: ReminderSuggestion[];
  onClose: () => void;
  onAdd: (suggestion: ReminderSuggestion) => void;
  onAddAll: () => void;
};

function dueText(dueAt: string | null) {
  if (!dueAt) return "Choose a date and time";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(dueAt));
}

export function SuggestionReviewSheet({ visible, suggestions, onClose, onAdd, onAddAll }: Props) {
  const { colors } = useAppPreferences();
  const readyToAdd = suggestions.filter((suggestion) => suggestion.due_at).length;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={[styles.backdrop, { backgroundColor: colors.overlay }]}>
        <Pressable style={styles.dismissArea} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <View style={styles.header}>
            <View style={styles.headerCopy}>
              <Text style={[styles.eyebrow, { color: colors.primary }]}>AI REVIEW</Text>
              <Text style={[styles.title, { color: colors.text }]}>Suggested reminders</Text>
              <Text style={[styles.subtitle, { color: colors.mutedText }]}>Review each suggestion before it is saved.</Text>
            </View>
            <Pressable style={[styles.close, { backgroundColor: colors.primarySoft }]} onPress={onClose}><Text style={[styles.closeText, { color: colors.primary }]}>×</Text></Pressable>
          </View>

          <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
            {suggestions.map((suggestion, index) => (
              <View key={`${suggestion.title}-${index}`} style={[styles.suggestion, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
                <View style={[styles.spark, { backgroundColor: colors.primarySoft }]}><Text style={[styles.sparkText, { color: colors.primary }]}>✦</Text></View>
                <View style={styles.copy}>
                  <Text style={[styles.suggestionTitle, { color: colors.text }]}>{suggestion.title}</Text>
                  <Text style={[styles.due, { color: suggestion.due_at ? colors.primary : colors.mutedText }]}>{dueText(suggestion.due_at)}</Text>
                  <Text style={[styles.reason, { color: colors.mutedText }]}>{suggestion.reason}</Text>
                </View>
                <Pressable style={[styles.addOne, { backgroundColor: colors.primary }]} onPress={() => onAdd(suggestion)}><Text style={[styles.addOneText, { color: colors.inverseText }]}>{suggestion.due_at ? "Add" : "Set time"}</Text></Pressable>
              </View>
            ))}
          </ScrollView>

          {readyToAdd > 0 && <Pressable style={[styles.addAll, { backgroundColor: colors.primary }]} onPress={onAddAll}><Text style={[styles.addAllText, { color: colors.inverseText }]}>Add {readyToAdd} scheduled reminder{readyToAdd === 1 ? "" : "s"}</Text></Pressable>}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end" }, dismissArea: { ...StyleSheet.absoluteFill },
  sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, maxHeight: "82%", minHeight: 300, padding: 20, paddingBottom: 28 },
  handle: { alignSelf: "center", borderRadius: 3, height: 5, marginBottom: 17, width: 48 },
  header: { alignItems: "flex-start", flexDirection: "row", justifyContent: "space-between", marginBottom: 18 }, headerCopy: { flex: 1 },
  eyebrow: { fontSize: 10, fontWeight: "900", letterSpacing: 1.2 }, title: { fontSize: 22, fontWeight: "800", marginTop: 5 }, subtitle: { fontSize: 13, marginTop: 4 },
  close: { alignItems: "center", borderRadius: 18, height: 36, justifyContent: "center", width: 36 }, closeText: { fontSize: 25, fontWeight: "500", marginTop: -3 },
  list: { flexGrow: 0 }, listContent: { gap: 10, paddingBottom: 8 },
  suggestion: { alignItems: "flex-start", borderRadius: 16, borderWidth: 1, flexDirection: "row", padding: 13 },
  spark: { alignItems: "center", borderRadius: 14, height: 30, justifyContent: "center", marginRight: 10, width: 30 }, sparkText: { fontSize: 15 },
  copy: { flex: 1, paddingRight: 6 }, suggestionTitle: { fontSize: 14, fontWeight: "800" }, due: { fontSize: 12, fontWeight: "800", marginTop: 4 }, reason: { fontSize: 11, lineHeight: 15, marginTop: 4 },
  addOne: { borderRadius: 10, marginTop: 1, paddingHorizontal: 10, paddingVertical: 8 }, addOneText: { fontSize: 11, fontWeight: "800" },
  addAll: { alignItems: "center", borderRadius: 14, marginTop: 12, paddingVertical: 15 }, addAllText: { fontSize: 14, fontWeight: "800" },
});

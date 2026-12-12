import { useState } from "react";
import { Alert, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

import type { NewPlannerEvent } from "@/lib/planner-events";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

type PickerMode = "date" | "start" | "end" | null;

type Props = {
  visible: boolean;
  onClose: () => void;
  onSave: (event: NewPlannerEvent) => Promise<boolean>;
};

function defaultStart() {
  const date = new Date();
  date.setHours(date.getHours() + 1, 0, 0, 0);
  return date;
}

function readableDate(date: Date) { return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(date); }
function readableTime(date: Date) { return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" }).format(date); }

export function CreateEventSheet({ visible, onClose, onSave }: Props) {
  const { colors, isDark } = useAppPreferences();
  const start = defaultStart();
  const [title, setTitle] = useState("");
  const [startAt, setStartAt] = useState(start);
  const [endAt, setEndAt] = useState(new Date(start.getTime() + 60 * 60 * 1000));
  const [notes, setNotes] = useState("");
  const [pickerMode, setPickerMode] = useState<PickerMode>(null);
  const [saving, setSaving] = useState(false);

  const pickerValue = pickerMode === "end" ? endAt : startAt;

  function updateDateTime(selected?: Date) {
    const mode = pickerMode;
    setPickerMode(null);
    if (!selected || !mode) return;

    if (mode === "date") {
      const nextStart = new Date(startAt);
      const nextEnd = new Date(endAt);
      nextStart.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
      nextEnd.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
      setStartAt(nextStart);
      setEndAt(nextEnd);
      return;
    }

    const current = mode === "start" ? startAt : endAt;
    const next = new Date(current);
    next.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
    if (mode === "start") setStartAt(next);
    if (mode === "end") setEndAt(next);
  }

  async function save() {
    if (!title.trim()) {
      Alert.alert("Add an event title", "For example: Client call or study session.");
      return;
    }
    if (endAt <= startAt) {
      Alert.alert("Check event duration", "The event must end after it starts.");
      return;
    }

    try {
      setSaving(true);
      const saved = await onSave({ title: title.trim(), startAt: startAt.toISOString(), endAt: endAt.toISOString(), notes: notes.trim() || null });
      if (saved) onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose}>
        <Pressable style={[styles.sheet, { backgroundColor: colors.surface }]} onPress={() => {}}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <View style={styles.header}><View><Text style={[styles.eyebrow, { color: colors.primary }]}>CALENDAR EVENT</Text><Text style={[styles.heading, { color: colors.text }]}>Add an event</Text></View><Pressable onPress={onClose}><Text style={[styles.close, { color: colors.primary }]}>×</Text></Pressable></View>
          <Text style={[styles.label, { color: colors.text }]}>What is happening?</Text>
          <TextInput value={title} onChangeText={setTitle} autoFocus placeholder="e.g. Client call" placeholderTextColor={colors.subtleText} style={[styles.input, { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text }]} />
          <Text style={[styles.label, { color: colors.text }]}>Date</Text>
          <Pressable style={[styles.selector, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]} onPress={() => setPickerMode("date")}><Text style={[styles.selectorValue, { color: colors.text }]}>{readableDate(startAt)}</Text><Text style={[styles.selectorIcon, { color: colors.primary }]}>▾</Text></Pressable>
          <View style={styles.timeRow}>
            <View style={styles.timeField}><Text style={[styles.label, { color: colors.text }]}>Starts</Text><Pressable style={[styles.selector, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]} onPress={() => setPickerMode("start")}><Text style={[styles.selectorValue, { color: colors.text }]}>{readableTime(startAt)}</Text><Text style={[styles.selectorIcon, { color: colors.primary }]}>▾</Text></Pressable></View>
            <View style={styles.timeField}><Text style={[styles.label, { color: colors.text }]}>Ends</Text><Pressable style={[styles.selector, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]} onPress={() => setPickerMode("end")}><Text style={[styles.selectorValue, { color: colors.text }]}>{readableTime(endAt)}</Text><Text style={[styles.selectorIcon, { color: colors.primary }]}>▾</Text></Pressable></View>
          </View>
          <Text style={[styles.label, { color: colors.text }]}>Notes <Text style={{ color: colors.subtleText }}>(optional)</Text></Text>
          <TextInput value={notes} onChangeText={setNotes} multiline placeholder="Anything useful to remember" placeholderTextColor={colors.subtleText} style={[styles.notesInput, { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text }]} />
          <View style={[styles.reminderInfo, { backgroundColor: colors.primarySoft }]}><Text style={[styles.reminderIcon, { color: colors.primary }]}>◷</Text><Text style={[styles.reminderCopy, { color: colors.primaryText }]}>A local reminder will alert you 10 minutes before this event.</Text></View>
          <Pressable disabled={saving} style={[styles.save, { backgroundColor: colors.primary, opacity: saving ? 0.65 : 1 }]} onPress={() => void save()}><Text style={[styles.saveText, { color: colors.inverseText }]}>{saving ? "Saving…" : "Save event"}</Text></Pressable>
          {pickerMode && <DateTimePicker value={pickerValue} mode={pickerMode === "date" ? "date" : "time"} display={pickerMode === "date" ? "default" : "spinner"} is24Hour={false} onChange={(_, selected) => updateDateTime(selected)} {...(Platform.OS === "ios" ? { themeVariant: isDark ? "dark" as const : "light" as const } : {})} />}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end" }, sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 30 }, handle: { alignSelf: "center", borderRadius: 3, height: 5, marginBottom: 17, width: 48 },
  header: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 18 }, eyebrow: { fontSize: 10, fontWeight: "900", letterSpacing: 1.2 }, heading: { fontSize: 22, fontWeight: "800", marginTop: 4 }, close: { fontSize: 30, lineHeight: 30 },
  label: { fontSize: 13, fontWeight: "800", marginBottom: 7, marginTop: 12 }, input: { borderRadius: 13, borderWidth: 1, fontSize: 15, height: 48, paddingHorizontal: 13 }, selector: { alignItems: "center", borderRadius: 13, borderWidth: 1, flexDirection: "row", height: 48, justifyContent: "space-between", paddingHorizontal: 13 }, selectorValue: { fontSize: 13, fontWeight: "700" }, selectorIcon: { fontSize: 15, fontWeight: "900" }, timeRow: { flexDirection: "row", gap: 12 }, timeField: { flex: 1 }, notesInput: { borderRadius: 13, borderWidth: 1, fontSize: 14, height: 66, padding: 12, textAlignVertical: "top" },
  reminderInfo: { alignItems: "center", borderRadius: 13, flexDirection: "row", marginTop: 14, padding: 12 }, reminderIcon: { fontSize: 18, marginRight: 9 }, reminderCopy: { flex: 1, fontSize: 12, fontWeight: "700", lineHeight: 17 },
  save: { alignItems: "center", borderRadius: 14, marginTop: 18, paddingVertical: 15 }, saveText: { fontSize: 15, fontWeight: "800" },
});

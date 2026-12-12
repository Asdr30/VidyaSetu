import { useState } from "react";
import { Alert, Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";

import { useAppPreferences } from "@/providers/AppPreferencesProvider";

type PickerMode = "date" | "time" | null;

type Props = {
  initialTitle: string;
  initialDueAt?: string;
  lockTitle?: boolean;
  heading?: string;
  submitLabel?: string;
  visible: boolean;
  onClose: () => void;
  onSave: (title: string, dueAt: string) => Promise<void>;
};

function defaultDateTime() {
  const date = new Date();
  date.setHours(date.getHours() + 1, 0, 0, 0);
  return date;
}

function readableDate(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" }).format(date);
}

function readableTime(date: Date) {
  return new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" }).format(date);
}

export function CreateReminderSheet({ initialTitle, initialDueAt, lockTitle = false, heading = "New reminder", submitLabel = "Schedule reminder", visible, onClose, onSave }: Props) {
  const { colors } = useAppPreferences();
  const [title, setTitle] = useState(initialTitle);
  const [dueAt, setDueAt] = useState(() => initialDueAt ? new Date(initialDueAt) : defaultDateTime());
  const [pickerMode, setPickerMode] = useState<PickerMode>(null);
  const [saving, setSaving] = useState(false);

  function updateDateTime(selected?: Date) {
    const mode = pickerMode;
    setPickerMode(null);
    if (!selected || !mode) return;

    const next = new Date(dueAt);
    if (mode === "date") next.setFullYear(selected.getFullYear(), selected.getMonth(), selected.getDate());
    if (mode === "time") next.setHours(selected.getHours(), selected.getMinutes(), 0, 0);
    setDueAt(next);
  }

  async function handleSave() {
    if (!title.trim()) {
      Alert.alert("Add a title", "Tell Vidya Seva what to remind you about.");
      return;
    }

    try {
      setSaving(true);
      await onSave(title.trim(), dueAt.toISOString());
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose}>
        <Pressable style={[styles.sheet, { backgroundColor: colors.surface }]} onPress={() => {}}>
          <View style={[styles.handle, { backgroundColor: colors.border }]} />
          <View style={styles.header}><Text style={[styles.heading, { color: colors.text }]}>{heading}</Text><Pressable onPress={onClose}><Text style={[styles.close, { color: colors.primary }]}>×</Text></Pressable></View>
          {lockTitle ? <View style={[styles.lockedTitle, { backgroundColor: colors.surfaceMuted }]}><Text style={[styles.lockedTitleText, { color: colors.text }]}>{title}</Text></View> : <><Text style={[styles.label, { color: colors.text }]}>What do you need to do?</Text><TextInput value={title} onChangeText={setTitle} placeholder="e.g. Email the client" placeholderTextColor={colors.subtleText} style={[styles.titleInput, { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text }]} autoFocus /></>}
          <View style={styles.dateRow}>
            <View style={styles.field}><Text style={[styles.label, { color: colors.text }]}>Date</Text><Pressable style={[styles.selector, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]} onPress={() => setPickerMode("date")}><Text style={[styles.selectorValue, { color: colors.text }]}>{readableDate(dueAt)}</Text><Text style={[styles.selectorIcon, { color: colors.primary }]}>▾</Text></Pressable></View>
            <View style={styles.field}><Text style={[styles.label, { color: colors.text }]}>Time</Text><Pressable style={[styles.selector, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]} onPress={() => setPickerMode("time")}><Text style={[styles.selectorValue, { color: colors.text }]}>{readableTime(dueAt)}</Text><Text style={[styles.selectorIcon, { color: colors.primary }]}>▾</Text></Pressable></View>
          </View>
          <Text style={[styles.help, { color: colors.mutedText }]}>Tap a field to choose the date or scroll to a time.</Text>
          <Pressable disabled={saving} style={[styles.saveButton, { backgroundColor: colors.primary, opacity: saving ? 0.65 : 1 }]} onPress={() => void handleSave()}><Text style={[styles.saveText, { color: colors.inverseText }]}>{saving ? "Saving…" : submitLabel}</Text></Pressable>
          {pickerMode && <DateTimePicker value={dueAt} mode={pickerMode} display={pickerMode === "time" ? "spinner" : "default"} is24Hour={false} onChange={(_, selected) => updateDateTime(selected)} {...(Platform.OS === "ios" ? { themeVariant: colors.background === "#101927" ? "dark" as const : "light" as const } : {})} />}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end" }, sheet: { borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 20, paddingBottom: 30 }, handle: { alignSelf: "center", borderRadius: 4, height: 5, marginBottom: 18, width: 48 },
  header: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 22 }, heading: { fontSize: 22, fontWeight: "800" }, close: { fontSize: 29, lineHeight: 29 }, label: { fontSize: 13, fontWeight: "800", marginBottom: 8 }, titleInput: { borderRadius: 14, borderWidth: 1, fontSize: 15, height: 50, paddingHorizontal: 14 }, lockedTitle: { borderRadius: 14, padding: 15 }, lockedTitleText: { fontSize: 15, fontWeight: "700" },
  dateRow: { flexDirection: "row", gap: 12, marginTop: 17 }, field: { flex: 1 }, selector: { alignItems: "center", borderRadius: 14, borderWidth: 1, flexDirection: "row", height: 48, justifyContent: "space-between", paddingHorizontal: 12 }, selectorValue: { fontSize: 13, fontWeight: "700" }, selectorIcon: { fontSize: 15, fontWeight: "900" }, help: { fontSize: 12, marginTop: 10 }, saveButton: { alignItems: "center", borderRadius: 15, marginTop: 22, paddingVertical: 15 }, saveText: { fontSize: 15, fontWeight: "800" },
});

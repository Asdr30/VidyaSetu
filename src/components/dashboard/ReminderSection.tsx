import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Reminder } from "@/lib/reminder-db";
import { ReminderRow } from "./ReminderRow";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

type Props = { title: string; reminders: Reminder[]; emptyText: string; onToggle: (reminder: Reminder) => void; onEditTime: (reminder: Reminder) => void; onViewAll: () => void };

export function ReminderSection({ title, reminders, emptyText, onToggle, onEditTime, onViewAll }: Props) {
  const { colors } = useAppPreferences();
  const preview = reminders.slice(0, 2);
  return (
    <View>
      <View style={styles.header}>
        <View style={styles.titleRow}><Text style={[styles.title, { color: colors.text }]}>{title}</Text><Text style={[styles.count, { backgroundColor: colors.primarySoft, color: colors.primary }]}>{reminders.length}</Text></View>
        {reminders.length > 2 && <Pressable onPress={onViewAll}><Text style={[styles.viewAll, { color: colors.primary }]}>View all →</Text></Pressable>}
      </View>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        {preview.length === 0 ? <Text style={[styles.empty, { color: colors.subtleText }]}>{emptyText}</Text> : preview.map((reminder, index) => (
          <ReminderRow key={reminder.id} reminder={reminder} isLast={index === preview.length - 1} onToggle={() => onToggle(reminder)} onEditTime={() => onEditTime(reminder)} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 12, marginTop: 28 },
  titleRow: { alignItems: "center", flexDirection: "row", gap: 8 },
  title: { color: "#17233A", fontSize: 21, fontWeight: "800" },
  count: { backgroundColor: "#E2ECFF", borderRadius: 12, color: "#1F62DB", fontSize: 12, fontWeight: "800", overflow: "hidden", paddingHorizontal: 8, paddingVertical: 3 },
  viewAll: { color: "#1F62DB", fontSize: 13, fontWeight: "800" },
  card: { backgroundColor: "#FFFFFF", borderColor: "#E4EAF5", borderRadius: 20, borderWidth: 1, overflow: "hidden" },
  empty: { color: "#8290A5", fontSize: 14, padding: 18 },
});

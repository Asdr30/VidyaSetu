import { Pressable, StyleSheet, Text, View } from "react-native";
import type { Reminder } from "@/lib/reminder-db";
import { formatDueTime } from "@/lib/reminder-utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

type Props = { reminder: Reminder; isLast?: boolean; onToggle: () => void; onEditTime: () => void };

export function ReminderRow({ reminder, isLast = false, onToggle, onEditTime }: Props) {
  const { colors } = useAppPreferences();
  return (
    <View style={[styles.row, !isLast && [styles.border, { borderBottomColor: colors.border }]]}>
      <Pressable onPress={onToggle} hitSlop={10} style={[styles.checkCircle, { borderColor: colors.subtleText }]} />
      <View style={styles.content}>
        <Text style={[styles.title, { color: colors.text }]}>{reminder.title}</Text>
        <Text style={[styles.category, { color: colors.subtleText }]}>{reminder.category}</Text>
      </View>
      <Pressable style={[styles.timePill, { backgroundColor: colors.primarySoft }]} onPress={onEditTime}><Text style={[styles.time, { color: colors.primary }]}>{formatDueTime(reminder.dueAt)}</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { alignItems: "center", flexDirection: "row", minHeight: 76, paddingHorizontal: 16 },
  border: { borderBottomColor: "#EDF1F7", borderBottomWidth: 1 },
  checkCircle: { borderColor: "#BFC9D9", borderRadius: 12, borderWidth: 1.5, height: 24, marginRight: 13, width: 24 },
  content: { flex: 1 },
  title: { color: "#28364C", fontSize: 15, fontWeight: "700" },
  category: { color: "#8290A5", fontSize: 12, marginTop: 4 },
  timePill: { backgroundColor: "#EEF4FF", borderRadius: 10, marginLeft: 8, paddingHorizontal: 8, paddingVertical: 5 },
  time: { color: "#346FCF", fontSize: 11, fontWeight: "700" },
});

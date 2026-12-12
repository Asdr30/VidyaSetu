import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { SidebarMenu } from "@/components/navigation/SidebarMenu";
import { ScreenHeader } from "@/components/navigation/ScreenHeader";
import { getReminders, type Reminder, updateReminderCompletion, updateReminderNotificationId } from "@/lib/reminder-db";
import { formatDueTime } from "@/lib/reminder-utils";
import { scheduleReminderNotification } from "@/lib/reminder-notifications";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

export default function CompletedScreen() {
  const { colors, isDark } = useAppPreferences();
  const router = useRouter();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  async function load() {
    const saved = await getReminders();
    setReminders(saved.filter((reminder) => reminder.completed));
  }

  useEffect(() => {
    let isMounted = true;
    async function bootstrap() {
      const saved = await getReminders();
      if (isMounted) {
        setReminders(saved.filter((reminder) => reminder.completed));
        setLoading(false);
      }
    }
    void bootstrap();
    return () => { isMounted = false; };
  }, []);

  async function restoreReminder(reminder: Reminder) {
    await updateReminderCompletion(reminder.id, false);
    const notification = await scheduleReminderNotification(reminder.title, reminder.dueAt, reminder.id);
    await updateReminderNotificationId(reminder.id, notification.notificationId);
    if (notification.reason === "permission-denied") {
      Alert.alert("Reminder restored", "It is active again, but phone notifications are currently disabled.");
    }
    await load();
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Completed" subtitle={`${reminders.length} task${reminders.length === 1 ? "" : "s"} saved in history`} onBack={() => router.back()} onMenuPress={() => setMenuOpen(true)} />
        {loading ? <ActivityIndicator color={colors.primary} style={styles.loader} /> : reminders.length === 0 ? <Text style={[styles.empty, { color: colors.subtleText }]}>Complete a reminder and it will be saved here.</Text> : <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>{reminders.map((reminder, index) => <CompletedRow key={reminder.id} reminder={reminder} isLast={index === reminders.length - 1} onRestore={() => restoreReminder(reminder)} />)}</View>}
      </ScrollView>
      <SidebarMenu visible={menuOpen} onClose={() => setMenuOpen(false)} />
    </SafeAreaView>
  );
}

function CompletedRow({ reminder, isLast, onRestore }: { reminder: Reminder; isLast: boolean; onRestore: () => void }) {
  const { colors } = useAppPreferences();
  return <View style={[styles.row, !isLast && [styles.border, { borderBottomColor: colors.border }]]}><View style={[styles.doneCircle, { backgroundColor: colors.primary }]}><Text style={[styles.check, { color: colors.inverseText }]}>✓</Text></View><View style={styles.copy}><Text style={[styles.title, { color: colors.subtleText }]}>{reminder.title}</Text><Text style={[styles.detail, { color: colors.subtleText }]}>{reminder.category} · {formatDueTime(reminder.dueAt)}</Text></View><Pressable style={[styles.restore, { backgroundColor: colors.primarySoft }]} onPress={onRestore}><Text style={[styles.restoreText, { color: colors.primary }]}>Restore</Text></Pressable></View>;
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: "#F5F8FF", flex: 1 },
  content: { padding: 20, paddingBottom: 36 },
  loader: { marginTop: 70 },
  empty: { color: "#8290A5", fontSize: 14, marginTop: 30, textAlign: "center" },
  card: { backgroundColor: "#FFFFFF", borderColor: "#E4EAF5", borderRadius: 20, borderWidth: 1, overflow: "hidden" },
  row: { alignItems: "center", flexDirection: "row", minHeight: 82, paddingHorizontal: 16 },
  border: { borderBottomColor: "#EDF1F7", borderBottomWidth: 1 },
  doneCircle: { alignItems: "center", backgroundColor: "#1F62DB", borderRadius: 12, height: 24, justifyContent: "center", marginRight: 12, width: 24 },
  check: { color: "#FFFFFF", fontSize: 14, fontWeight: "800" },
  copy: { flex: 1 },
  title: { color: "#8290A5", fontSize: 15, fontWeight: "700", textDecorationLine: "line-through" },
  detail: { color: "#9EA9BB", fontSize: 12, marginTop: 4 },
  restore: { backgroundColor: "#EAF2FF", borderRadius: 10, marginLeft: 8, paddingHorizontal: 9, paddingVertical: 7 },
  restoreText: { color: "#1F62DB", fontSize: 11, fontWeight: "800" },
});

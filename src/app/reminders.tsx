import { StatusBar } from "expo-status-bar";
import { useEffect, useMemo, useState } from "react";
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { ReminderRow } from "@/components/dashboard/ReminderRow";
import { CreateReminderSheet } from "@/components/dashboard/CreateReminderSheet";
import { SidebarMenu } from "@/components/navigation/SidebarMenu";
import { ScreenHeader } from "@/components/navigation/ScreenHeader";
import { getReminders, type Reminder, updateReminderCompletion, updateReminderDueAt, updateReminderNotificationId } from "@/lib/reminder-db";
import { cancelReminderNotification, scheduleReminderNotification } from "@/lib/reminder-notifications";
import { groupActiveReminders } from "@/lib/reminder-utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

export default function RemindersScreen() {
  const { colors, isDark } = useAppPreferences();
  const router = useRouter();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [loading, setLoading] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);

  async function load() {
    setReminders(await getReminders());
  }

  useEffect(() => {
    let isMounted = true;
    async function bootstrap() {
      const saved = await getReminders();
      if (isMounted) {
        setReminders(saved);
        setLoading(false);
      }
    }
    void bootstrap();
    return () => { isMounted = false; };
  }, []);

  async function completeReminder(reminder: Reminder) {
    await cancelReminderNotification(reminder.notificationId);
    await updateReminderNotificationId(reminder.id, null);
    await updateReminderCompletion(reminder.id, true);
    await load();
  }

  async function updateReminderTime(title: string, dueAt: string) {
    if (!editingReminder) return;
    await cancelReminderNotification(editingReminder.notificationId);
    await updateReminderDueAt(editingReminder.id, dueAt);
    const notification = await scheduleReminderNotification(title, dueAt, editingReminder.id);
    await updateReminderNotificationId(editingReminder.id, notification.notificationId);
    if (notification.reason === "permission-denied") {
      Alert.alert("Time updated", "The reminder is saved, but phone notifications are currently disabled.");
    }
    await load();
  }

  const { todayReminders, upcomingReminders } = useMemo(() => groupActiveReminders(reminders), [reminders]);
  const total = todayReminders.length + upcomingReminders.length;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Reminders" subtitle={`${total} active reminder${total === 1 ? "" : "s"}`} onBack={() => router.back()} onMenuPress={() => setMenuOpen(true)} />
        {loading ? <ActivityIndicator color={colors.primary} style={styles.loader} /> : <>
          <ReminderGroup title="Today" reminders={todayReminders} onComplete={completeReminder} onEditTime={setEditingReminder} emptyText="Nothing is due today." />
          <ReminderGroup title="Upcoming" reminders={upcomingReminders} onComplete={completeReminder} onEditTime={setEditingReminder} emptyText="Your upcoming plans will appear here." />
        </>}
      </ScrollView>
      <SidebarMenu visible={menuOpen} onClose={() => setMenuOpen(false)} />
      {editingReminder && <CreateReminderSheet initialTitle={editingReminder.title} initialDueAt={editingReminder.dueAt} lockTitle heading="Change reminder time" submitLabel="Save new time" visible onClose={() => setEditingReminder(null)} onSave={updateReminderTime} />}
    </SafeAreaView>
  );
}

function ReminderGroup({ title, reminders, emptyText, onComplete, onEditTime }: { title: string; reminders: Reminder[]; emptyText: string; onComplete: (reminder: Reminder) => void; onEditTime: (reminder: Reminder) => void }) {
  const { colors } = useAppPreferences();
  return <View style={styles.group}><Text style={[styles.groupTitle, { color: colors.text }]}>{title}</Text><View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>{reminders.length === 0 ? <Text style={[styles.empty, { color: colors.subtleText }]}>{emptyText}</Text> : reminders.map((reminder, index) => <ReminderRow key={reminder.id} reminder={reminder} isLast={index === reminders.length - 1} onToggle={() => onComplete(reminder)} onEditTime={() => onEditTime(reminder)} />)}</View></View>;
}

const styles = StyleSheet.create({
  safeArea: { backgroundColor: "#F5F8FF", flex: 1 },
  content: { padding: 20, paddingBottom: 36 },
  loader: { marginTop: 70 },
  group: { marginBottom: 28 },
  groupTitle: { color: "#17233A", fontSize: 21, fontWeight: "800", marginBottom: 12 },
  card: { backgroundColor: "#FFFFFF", borderColor: "#E4EAF5", borderRadius: 20, borderWidth: 1, overflow: "hidden" },
  empty: { color: "#8290A5", fontSize: 14, padding: 18 },
});

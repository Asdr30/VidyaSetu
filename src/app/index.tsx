import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useFocusEffect } from "expo-router";
import { ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { DailySummaryCard } from "@/components/dashboard/DailySummaryCard";
import { CreateReminderSheet } from "@/components/dashboard/CreateReminderSheet";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { QuickAddBar } from "@/components/dashboard/QuickAddBar";
import { ReminderListSheet } from "@/components/dashboard/ReminderListSheet";
import { ReminderSection } from "@/components/dashboard/ReminderSection";
import { SuggestionReviewSheet } from "@/components/dashboard/SuggestionReviewSheet";
import { SidebarMenu } from "@/components/navigation/SidebarMenu";
import { addReminder, getReminders, initializeDatabase, type Reminder, updateReminderCompletion, updateReminderDueAt, updateReminderNotificationId } from "@/lib/reminder-db";
import { cancelReminderNotification, scheduleReminderNotification } from "@/lib/reminder-notifications";
import { groupActiveReminders, type ReminderGroup } from "@/lib/reminder-utils";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import { extractReminderSuggestions, type ReminderSuggestion } from "@/lib/reminder-api";

export default function HomeScreen() {
  const { colors, isDark } = useAppPreferences();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [quickInput, setQuickInput] = useState("");
  const [loading, setLoading] = useState(true);
  const [openGroup, setOpenGroup] = useState<ReminderGroup | null>(null);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [suggestions, setSuggestions] = useState<ReminderSuggestion[]>([]);
  const [isSuggestionReviewOpen, setIsSuggestionReviewOpen] = useState(false);
  const [isExtracting, setIsExtracting] = useState(false);

  async function loadReminders() {
    setReminders(await getReminders());
  }

  useEffect(() => {
    async function setupApp() {
      try {
        await initializeDatabase();
        await loadReminders();
      } finally {
        setLoading(false);
      }
    }
    void setupApp();
  }, []);

  useFocusEffect(
    useCallback(() => {
      if (!loading) {
        void loadReminders();
      }
    }, [loading]),
  );

  async function handleAddReminder(title: string, dueAt: string) {
    const reminderId = await addReminder(title, dueAt);
    const notification = await scheduleReminderNotification(title, dueAt, reminderId);
    await updateReminderNotificationId(reminderId, notification.notificationId);
    if (notification.reason === "permission-denied") {
      Alert.alert("Reminder saved", "Turn on notifications in phone settings if you want an alert at the scheduled time.");
    }
    setQuickInput("");
    await loadReminders();
  }

  async function handleExtractSuggestions() {
    const text = quickInput.trim();
    if (!text || isExtracting) return;

    try {
      setIsExtracting(true);
      const extracted = await extractReminderSuggestions(text);
      if (extracted.length === 0) {
        Alert.alert("No reminders found", "Try describing a task, deadline, or plan in more detail.");
        return;
      }
      setSuggestions(extracted);
      setIsSuggestionReviewOpen(true);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not contact the reminder assistant.";
      Alert.alert("Suggestion unavailable", message);
    } finally {
      setIsExtracting(false);
    }
  }

  async function handleAddSuggestion(suggestion: ReminderSuggestion) {
    if (!suggestion.due_at) {
      setQuickInput(suggestion.title);
      setSuggestions((current) => current.filter((item) => item !== suggestion));
      setIsSuggestionReviewOpen(false);
      setIsCreateOpen(true);
      return;
    }

    await handleAddReminder(suggestion.title, suggestion.due_at);
    const remaining = suggestions.filter((item) => item !== suggestion);
    setSuggestions(remaining);
    if (remaining.length === 0) setIsSuggestionReviewOpen(false);
  }

  async function handleAddAllSuggestions() {
    const scheduled = suggestions.filter((suggestion) => suggestion.due_at);
    for (const suggestion of scheduled) {
      await handleAddReminder(suggestion.title, suggestion.due_at!);
    }
    const remaining = suggestions.filter((suggestion) => !suggestion.due_at);
    setSuggestions(remaining);
    if (remaining.length === 0) setIsSuggestionReviewOpen(false);
    Alert.alert("Reminders added", `${scheduled.length} reminder${scheduled.length === 1 ? "" : "s"} saved to your phone.`);
  }

  async function handleToggleReminder(reminder: Reminder) {
    if (!reminder.completed) {
      await cancelReminderNotification(reminder.notificationId);
      await updateReminderNotificationId(reminder.id, null);
    }
    await updateReminderCompletion(reminder.id, !reminder.completed);
    await loadReminders();
  }

  async function handleUpdateReminderTime(title: string, dueAt: string) {
    if (!editingReminder) return;
    await cancelReminderNotification(editingReminder.notificationId);
    await updateReminderDueAt(editingReminder.id, dueAt);
    const notification = await scheduleReminderNotification(title, dueAt, editingReminder.id);
    await updateReminderNotificationId(editingReminder.id, notification.notificationId);
    if (notification.reason === "permission-denied") {
      Alert.alert("Time updated", "The reminder is saved, but phone notifications are currently disabled.");
    }
    await loadReminders();
  }

  const { todayReminders, upcomingReminders, completedToday } = useMemo(
    () => groupActiveReminders(reminders),
    [reminders],
  );
  const activeToday = todayReminders.length;
  const totalToday = activeToday + completedToday;
  const modalReminders = openGroup === "today" ? todayReminders : upcomingReminders;

  if (loading) {
    return (
      <SafeAreaView style={[styles.loadingScreen, { backgroundColor: colors.background }]}>
        <StatusBar style={isDark ? "light" : "dark"} />
        <ActivityIndicator color={colors.primary} size="large" />
        <Text style={[styles.loadingText, { color: colors.mutedText }]}>Preparing your dashboard...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : "height"}>
        <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <DashboardHeader onMenuPress={() => setIsMenuOpen(true)} />
          <DailySummaryCard activeCount={activeToday} completedCount={completedToday} totalCount={totalToday} />
          <ReminderSection title="Today" reminders={todayReminders} emptyText="No reminders for today. Enjoy your time!" onToggle={handleToggleReminder} onEditTime={setEditingReminder} onViewAll={() => setOpenGroup("today")} />
          <ReminderSection title="Upcoming" reminders={upcomingReminders} emptyText="No upcoming reminders yet." onToggle={handleToggleReminder} onEditTime={setEditingReminder} onViewAll={() => setOpenGroup("upcoming")} />
          <View style={[styles.briefCard, { backgroundColor: colors.primarySoft }]}>
            <View style={[styles.briefIcon, { backgroundColor: colors.primary }]}><Text style={[styles.briefIconText, { color: colors.inverseText }]}>✦</Text></View>
            <View style={styles.briefContent}>
              <Text style={[styles.briefLabel, { color: colors.primary }]}>COMING NEXT</Text>
              <Text style={[styles.briefTitle, { color: colors.primaryText }]}>Your connected daily brief</Text>
              <Text style={[styles.briefSubtitle, { color: colors.mutedText }]}>Gmail, Calendar, voice planning, and news will live here.</Text>
            </View>
          </View>
        </ScrollView>
        <QuickAddBar value={quickInput} onChange={setQuickInput} onOpenCreate={() => setIsCreateOpen(true)} onExtract={() => void handleExtractSuggestions()} isExtracting={isExtracting} />
      </KeyboardAvoidingView>
      <ReminderListSheet title={openGroup === "today" ? "Today's reminders" : "Upcoming"} reminders={modalReminders} visible={openGroup !== null} onClose={() => setOpenGroup(null)} onToggle={handleToggleReminder} onEditTime={setEditingReminder} />
      {isCreateOpen && <CreateReminderSheet initialTitle={quickInput} visible onClose={() => setIsCreateOpen(false)} onSave={handleAddReminder} />}
      {editingReminder && <CreateReminderSheet initialTitle={editingReminder.title} initialDueAt={editingReminder.dueAt} lockTitle heading="Change reminder time" submitLabel="Save new time" visible onClose={() => setEditingReminder(null)} onSave={handleUpdateReminderTime} />}
      <SuggestionReviewSheet visible={isSuggestionReviewOpen} suggestions={suggestions} onClose={() => setIsSuggestionReviewOpen(false)} onAdd={(suggestion) => void handleAddSuggestion(suggestion)} onAddAll={() => void handleAddAllSuggestions()} />
      <SidebarMenu visible={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#F5F8FF" },
  screen: { flex: 1 },
  loadingScreen: { alignItems: "center", flex: 1, justifyContent: "center" },
  loadingText: { color: "#66758E", fontSize: 14, marginTop: 14 },
  scrollView: { flex: 1 },
  scrollContent: { paddingBottom: 24, paddingHorizontal: 20 },
  briefCard: { alignItems: "center", backgroundColor: "#EAF2FF", borderRadius: 20, flexDirection: "row", marginTop: 26, padding: 17 },
  briefIcon: { alignItems: "center", backgroundColor: "#1F62DB", borderRadius: 18, height: 46, justifyContent: "center", width: 46 },
  briefIconText: { color: "#FFFFFF", fontSize: 20 },
  briefContent: { flex: 1, marginLeft: 13 },
  briefLabel: { color: "#3972C9", fontSize: 10, fontWeight: "800", letterSpacing: 1 },
  briefTitle: { color: "#1C407B", fontSize: 15, fontWeight: "800", marginTop: 3 },
  briefSubtitle: { color: "#5F769C", fontSize: 12, lineHeight: 17, marginTop: 3 },
});

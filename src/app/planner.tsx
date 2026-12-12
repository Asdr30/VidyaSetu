import { useCallback, useMemo, useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { CreateEventSheet } from "@/components/planner/CreateEventSheet";
import { ScreenHeader } from "@/components/navigation/ScreenHeader";
import { SidebarMenu } from "@/components/navigation/SidebarMenu";
import { findEventConflicts, getPlannerEvents, initializeDatabase, type PlannerEvent } from "@/lib/reminder-db";
import { createPlannerEventWithReminder, type NewPlannerEvent } from "@/lib/planner-events";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function monthStart(date: Date) { return new Date(date.getFullYear(), date.getMonth(), 1); }
function dayKey(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; }
function dayKeyFromIso(value: string) { return dayKey(new Date(value)); }

function monthDays(date: Date) {
  const first = monthStart(date);
  const totalDays = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = Array.from({ length: first.getDay() }, () => null);
  for (let day = 1; day <= totalDays; day += 1) cells.push(new Date(first.getFullYear(), first.getMonth(), day));
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function formatMonth(date: Date) { return new Intl.DateTimeFormat("en-IN", { month: "long", year: "numeric" }).format(date); }
function formatSelectedDay(date: Date) { return new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" }).format(date); }
function formatEventTime(event: PlannerEvent) {
  const start = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" }).format(new Date(event.startAt));
  const end = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit" }).format(new Date(event.endAt));
  return `${start}–${end}`;
}

export default function PlannerScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppPreferences();
  const [events, setEvents] = useState<PlannerEvent[]>([]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState(() => monthStart(new Date()));
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const green = isDark ? "#56D5A7" : "#17855F";
  const greenSoft = isDark ? "#163E35" : "#E7F6EF";

  const load = useCallback(async () => {
    await initializeDatabase();
    setEvents(await getPlannerEvents());
  }, []);

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const eventsByDay = useMemo(() => {
    const result = new Map<string, PlannerEvent[]>();
    events.forEach((event) => {
      const key = dayKeyFromIso(event.startAt);
      result.set(key, [...(result.get(key) ?? []), event]);
    });
    return result;
  }, [events]);

  const selectedEvents = eventsByDay.get(dayKey(selectedDate)) ?? [];
  const cells = useMemo(() => monthDays(visibleMonth), [visibleMonth]);

  async function persistEvent(input: NewPlannerEvent) {
    const result = await createPlannerEventWithReminder(input);
    const eventDate = new Date(input.startAt);
    setVisibleMonth(monthStart(eventDate));
    setSelectedDate(eventDate);
    await load();
    if (result.notification.reason === "permission-denied") {
      Alert.alert("Event saved", "Turn on notifications in phone settings for the 10-minute event alert.");
    }
  }

  async function saveEvent(input: NewPlannerEvent): Promise<boolean> {
    const conflicts = await findEventConflicts(input.startAt, input.endAt);
    if (conflicts.length === 0) {
      await persistEvent(input);
      return true;
    }

    return new Promise((resolve) => {
      const names = conflicts.slice(0, 2).map((event) => event.title).join(" and ");
      Alert.alert("Schedule clash", `This overlaps ${names}. You can change the time or save it anyway.`, [
        { text: "Change time", style: "cancel", onPress: () => resolve(false) },
        { text: "Save anyway", onPress: () => { void persistEvent(input).then(() => resolve(true)).catch(() => resolve(false)); } },
      ]);
    });
  }

  function moveMonth(offset: number) {
    const next = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + offset, 1);
    setVisibleMonth(next);
    setSelectedDate(next);
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <StatusBar style={isDark ? "light" : "dark"} />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Calendar" subtitle={`${events.length} planned event${events.length === 1 ? "" : "s"}`} onBack={() => router.back()} onMenuPress={() => setMenuOpen(true)} />

        <View style={[styles.calendarCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.monthHeader}>
            <Pressable accessibilityLabel="Previous month" style={[styles.monthButton, { backgroundColor: greenSoft }]} onPress={() => moveMonth(-1)}><Text style={[styles.monthArrow, { color: green }]}>‹</Text></Pressable>
            <View><Text style={[styles.monthTitle, { color: colors.text }]}>{formatMonth(visibleMonth)}</Text><Text style={[styles.monthHint, { color: colors.mutedText }]}>Green dates have events</Text></View>
            <Pressable accessibilityLabel="Next month" style={[styles.monthButton, { backgroundColor: greenSoft }]} onPress={() => moveMonth(1)}><Text style={[styles.monthArrow, { color: green }]}>›</Text></Pressable>
          </View>
          <View style={styles.weekRow}>{weekdays.map((day) => <Text key={day} style={[styles.weekday, { color: colors.subtleText }]}>{day}</Text>)}</View>
          <View style={styles.grid}>
            {cells.map((date, index) => {
              if (!date) return <View key={`blank-${index}`} style={styles.dayCell} />;
              const key = dayKey(date);
              const count = eventsByDay.get(key)?.length ?? 0;
              const isSelected = key === dayKey(selectedDate);
              const isToday = key === dayKey(new Date());
              return <Pressable key={key} style={styles.dayCell} onPress={() => setSelectedDate(date)}><View style={[styles.dayCircle, isSelected && { backgroundColor: green }, isToday && !isSelected && { borderColor: green, borderWidth: 1 }]}><Text style={[styles.dayNumber, { color: isSelected ? "#FFFFFF" : colors.text }]}>{date.getDate()}</Text>{count > 0 && <View style={[styles.eventCount, { backgroundColor: isSelected ? "#FFFFFF" : green }]}><Text style={[styles.eventCountText, { color: isSelected ? green : "#FFFFFF" }]}>{count}</Text></View>}</View></Pressable>;
            })}
          </View>
        </View>

        <View style={styles.sectionHeader}><View><Text style={[styles.sectionTitle, { color: colors.text }]}>Plan for</Text><Text style={[styles.selectedDate, { color: green }]}>{formatSelectedDay(selectedDate)}</Text></View><Pressable style={[styles.addButton, { backgroundColor: green }]} onPress={() => setCreateOpen(true)}><Text style={styles.addButtonText}>+ Add event</Text></Pressable></View>
        {selectedEvents.length === 0 ? <View style={[styles.empty, { backgroundColor: colors.surface, borderColor: colors.border }]}><Text style={[styles.emptyTitle, { color: colors.text }]}>No events on this day</Text><Text style={[styles.emptyCopy, { color: colors.mutedText }]}>Add a meeting, class, or focused work session.</Text></View> : <View style={[styles.list, { backgroundColor: colors.surface, borderColor: colors.border }]}>{selectedEvents.map((event, index) => <EventRow key={event.id} event={event} isLast={index === selectedEvents.length - 1} green={green} greenSoft={greenSoft} />)}</View>}
      </ScrollView>
      <CreateEventSheet visible={createOpen} onClose={() => setCreateOpen(false)} onSave={saveEvent} />
      <SidebarMenu visible={menuOpen} onClose={() => setMenuOpen(false)} />
    </SafeAreaView>
  );
}

function EventRow({ event, isLast, green, greenSoft }: { event: PlannerEvent; isLast: boolean; green: string; greenSoft: string }) {
  const { colors } = useAppPreferences();
  return <View style={[styles.eventRow, !isLast && { borderBottomColor: colors.border, borderBottomWidth: 1 }]}><View style={[styles.eventMarker, { backgroundColor: greenSoft }]}><Text style={[styles.eventMarkerText, { color: green }]}>•</Text></View><View style={{ flex: 1 }}><Text style={[styles.eventTitle, { color: colors.text }]}>{event.title}</Text><Text style={[styles.eventTime, { color: green }]}>{formatEventTime(event)}</Text>{event.notes && <Text style={[styles.eventNotes, { color: colors.mutedText }]} numberOfLines={1}>{event.notes}</Text>}</View></View>;
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 }, content: { padding: 20, paddingBottom: 40 },
  calendarCard: { borderRadius: 22, borderWidth: 1, padding: 16 }, monthHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between" }, monthButton: { alignItems: "center", borderRadius: 14, height: 38, justifyContent: "center", width: 38 }, monthArrow: { fontSize: 29, fontWeight: "400", lineHeight: 32 }, monthTitle: { fontSize: 17, fontWeight: "800", textAlign: "center" }, monthHint: { fontSize: 11, marginTop: 3, textAlign: "center" },
  weekRow: { flexDirection: "row", marginTop: 22 }, weekday: { flex: 1, fontSize: 10, fontWeight: "800", textAlign: "center" }, grid: { flexDirection: "row", flexWrap: "wrap", marginTop: 8 }, dayCell: { alignItems: "center", height: 48, justifyContent: "center", width: "14.2857%" }, dayCircle: { alignItems: "center", borderRadius: 18, height: 36, justifyContent: "center", position: "relative", width: 36 }, dayNumber: { fontSize: 13, fontWeight: "800" }, eventCount: { alignItems: "center", borderRadius: 8, height: 16, justifyContent: "center", position: "absolute", right: -6, top: -5, width: 16 }, eventCountText: { fontSize: 9, fontWeight: "900" },
  sectionHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 12, marginTop: 26 }, sectionTitle: { fontSize: 20, fontWeight: "800" }, selectedDate: { fontSize: 12, fontWeight: "800", marginTop: 3 }, addButton: { borderRadius: 11, paddingHorizontal: 12, paddingVertical: 9 }, addButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "800" },
  empty: { borderRadius: 20, borderWidth: 1, padding: 22 }, emptyTitle: { fontSize: 16, fontWeight: "800" }, emptyCopy: { fontSize: 13, lineHeight: 19, marginTop: 6 }, list: { borderRadius: 20, borderWidth: 1, overflow: "hidden" }, eventRow: { alignItems: "flex-start", flexDirection: "row", padding: 16 }, eventMarker: { alignItems: "center", borderRadius: 12, height: 24, justifyContent: "center", marginRight: 12, marginTop: 1, width: 24 }, eventMarkerText: { fontSize: 22, lineHeight: 22 }, eventTitle: { fontSize: 15, fontWeight: "800" }, eventTime: { fontSize: 12, fontWeight: "800", marginTop: 5 }, eventNotes: { fontSize: 12, marginTop: 4 },
});

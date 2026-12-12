import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import type { Reminder } from "@/lib/reminder-db";
import { ReminderRow } from "./ReminderRow";

type Props = { title: string; reminders: Reminder[]; visible: boolean; onClose: () => void; onToggle: (reminder: Reminder) => void; onEditTime: (reminder: Reminder) => void };

export function ReminderListSheet({ title, reminders, visible, onClose, onToggle, onEditTime }: Props) {
  return (
    <Modal animationType="slide" transparent visible={visible} onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <Pressable style={styles.dismissArea} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={styles.header}>
            <View><Text style={styles.title}>{title}</Text><Text style={styles.subtitle}>{reminders.length} reminder{reminders.length === 1 ? "" : "s"}</Text></View>
            <Pressable style={styles.close} onPress={onClose}><Text style={styles.closeText}>×</Text></Pressable>
          </View>
          <ScrollView style={styles.list} contentContainerStyle={styles.listContent} showsVerticalScrollIndicator={false}>
            {reminders.map((reminder, index) => <ReminderRow key={reminder.id} reminder={reminder} isLast={index === reminders.length - 1} onToggle={() => onToggle(reminder)} onEditTime={() => onEditTime(reminder)} />)}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: "rgba(16, 31, 55, 0.35)", flex: 1, justifyContent: "flex-end" },
  dismissArea: { ...StyleSheet.absoluteFill },
  sheet: { backgroundColor: "#FFFFFF", borderTopLeftRadius: 28, borderTopRightRadius: 28, height: "72%", minHeight: 250, padding: 20 },
  handle: { alignSelf: "center", backgroundColor: "#D8E0EC", borderRadius: 4, height: 5, marginBottom: 18, width: 48 },
  header: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 18 },
  title: { color: "#17233A", fontSize: 22, fontWeight: "800" },
  subtitle: { color: "#8290A5", fontSize: 13, marginTop: 4 },
  close: { alignItems: "center", backgroundColor: "#EEF4FF", borderRadius: 18, height: 36, justifyContent: "center", width: 36 },
  closeText: { color: "#1F62DB", fontSize: 25, fontWeight: "500", marginTop: -3 },
  list: { flex: 1 },
  listContent: { paddingBottom: 10 },
});

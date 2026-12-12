import { type Href, useRouter } from "expo-router";
import { Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

type Props = { visible: boolean; onClose: () => void };

const mainItems: { label: string; icon: string; href: Href }[] = [
  { label: "Home", icon: "⌂", href: "/" },
  { label: "Reminders", icon: "✓", href: "/reminders" },
  { label: "Calendar", icon: "◷", href: "/planner" },
  { label: "Completed", icon: "☑", href: "/completed" },
];

const connectedItems: { label: string; icon: string; href?: Href }[] = [
  { label: "Inbox", icon: "✉" },
  { label: "News brief", icon: "✦" },
  { label: "Settings", icon: "⚙", href: "/settings" },
];

export function SidebarMenu({ visible, onClose }: Props) {
  const router = useRouter();
  const { colors, preferences } = useAppPreferences();
  function goTo(href: Href) {
    onClose();
    router.navigate(href);
  }

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={[styles.drawer, { backgroundColor: colors.surface }]}>
          <View style={styles.profileRow}>
            <View style={[styles.avatar, { backgroundColor: colors.primarySoft }]}><Text style={[styles.avatarText, { color: colors.primary }]}>{preferences.displayName.charAt(0).toUpperCase()}</Text></View>
            <View><Text style={[styles.name, { color: colors.text }]}>{preferences.displayName}</Text><Text style={[styles.subtitle, { color: colors.mutedText }]}>Your personal space</Text></View>
          </View>
          <Text style={[styles.sectionLabel, { color: colors.subtleText }]}>YOUR SPACE</Text>
          {mainItems.map((item) => <Pressable key={item.label} style={styles.item} onPress={() => goTo(item.href)}><Text style={[styles.icon, { color: colors.primary }]}>{item.icon}</Text><Text style={[styles.itemText, { color: colors.text }]}>{item.label}</Text></Pressable>)}
          <Text style={[styles.sectionLabel, styles.nextLabel, { color: colors.subtleText }]}>CONNECTED LIFE</Text>
          {connectedItems.map((item) => item.href ? <Pressable key={item.label} style={styles.item} onPress={() => goTo(item.href as Href)}><Text style={[styles.disabledIcon, { color: colors.primary }]}>{item.icon}</Text><Text style={[styles.disabledText, { color: colors.text }]}>{item.label}</Text></Pressable> : <View key={item.label} style={[styles.item, styles.disabledItem]}><Text style={[styles.disabledIcon, { color: colors.mutedText }]}>{item.icon}</Text><Text style={[styles.disabledText, { color: colors.mutedText }]}>{item.label}</Text><Text style={[styles.soon, { color: colors.primary }]}>Soon</Text></View>)}
          <Text style={[styles.footer, { color: colors.subtleText }]}>VIDYA SEVA · YOUR DAY, IN ONE PLACE</Text>
        </View>
        <Pressable style={[styles.backdrop, { backgroundColor: colors.overlay }]} onPress={onClose} />
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, flexDirection: "row" },
  backdrop: { backgroundColor: "rgba(16, 31, 55, 0.42)", flex: 1 },
  drawer: { backgroundColor: "#FFFFFF", minWidth: 292, paddingHorizontal: 20, paddingTop: 62, width: "79%" },
  profileRow: { alignItems: "center", flexDirection: "row", marginBottom: 34 },
  avatar: { alignItems: "center", backgroundColor: "#DDE9FF", borderRadius: 24, height: 48, justifyContent: "center", marginRight: 12, width: 48 },
  avatarText: { color: "#1F62DB", fontSize: 18, fontWeight: "800" },
  name: { color: "#17233A", fontSize: 17, fontWeight: "800" },
  subtitle: { color: "#75829A", fontSize: 12, marginTop: 3 },
  sectionLabel: { color: "#8090AA", fontSize: 10, fontWeight: "800", letterSpacing: 1.2, marginBottom: 10 },
  nextLabel: { marginTop: 28 },
  item: { alignItems: "center", borderRadius: 13, flexDirection: "row", minHeight: 50, paddingHorizontal: 12 },
  icon: { color: "#1F62DB", fontSize: 21, marginRight: 14, textAlign: "center", width: 22 },
  itemText: { color: "#233755", fontSize: 15, fontWeight: "700" },
  disabledItem: { opacity: 0.56 },
  disabledIcon: { color: "#65748C", fontSize: 19, marginRight: 14, textAlign: "center", width: 22 },
  disabledText: { color: "#65748C", flex: 1, fontSize: 15, fontWeight: "700" },
  soon: { color: "#1F62DB", fontSize: 10, fontWeight: "800" },
  footer: { bottom: 30, color: "#97A4B8", fontSize: 9, fontWeight: "800", left: 20, letterSpacing: 0.8, position: "absolute" },
});

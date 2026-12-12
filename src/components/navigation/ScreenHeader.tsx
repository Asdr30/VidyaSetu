import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

type Props = { title: string; subtitle: string; onBack: () => void; onMenuPress: () => void };

export function ScreenHeader({ title, subtitle, onBack, onMenuPress }: Props) {
  const { colors } = useAppPreferences();
  return (
    <View style={styles.header}>
      <Pressable style={styles.iconButton} onPress={onBack}><Text style={[styles.back, { color: colors.primary }]}>‹</Text></Pressable>
      <View style={styles.copy}><Text style={[styles.title, { color: colors.text }]}>{title}</Text><Text style={[styles.subtitle, { color: colors.mutedText }]}>{subtitle}</Text></View>
      <Pressable style={styles.iconButton} onPress={onMenuPress}><Text style={[styles.menu, { color: colors.primary }]}>☰</Text></Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: "center", flexDirection: "row", marginBottom: 24, marginTop: 12 },
  iconButton: { alignItems: "center", height: 42, justifyContent: "center", width: 42 },
  back: { color: "#1F62DB", fontSize: 38, fontWeight: "400", marginTop: -6 },
  menu: { color: "#1F62DB", fontSize: 24, fontWeight: "800" },
  copy: { flex: 1, marginLeft: 6 },
  title: { color: "#17233A", fontSize: 24, fontWeight: "800" },
  subtitle: { color: "#75829A", fontSize: 13, marginTop: 3 },
});

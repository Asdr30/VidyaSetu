import { Pressable, StyleSheet, Text, View } from "react-native";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

export function DashboardHeader({ onMenuPress }: { onMenuPress: () => void }) {
  const { colors, preferences } = useAppPreferences();
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : hour < 22 ? "Good evening" : "Good night";
  const initial = preferences.displayName.charAt(0).toUpperCase();
  return (
    <>
      <View style={styles.topBar}>
        <Pressable style={styles.menuButton} onPress={onMenuPress}>
          <Text style={[styles.menuIcon, { color: colors.primaryText }]}>☰</Text>
          <View style={[styles.notificationDot, { borderColor: colors.background }]} />
        </Pressable>
        <Text style={[styles.appName, { color: colors.primaryText }]}>VIDYA SEVA</Text>
        <View style={[styles.profileCircle, { backgroundColor: colors.primarySoft }]}>
          <Text style={[styles.profileText, { color: colors.primary }]}>{initial}</Text>
        </View>
      </View>

      <View style={styles.welcomeSection}>
        <Text style={[styles.greeting, { color: colors.text }]}>{greeting}, {preferences.displayName}</Text>
        <Text style={[styles.subtitle, { color: colors.mutedText }]}>Your daily command center</Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  topBar: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginTop: 12 },
  menuButton: { alignItems: "center", height: 42, justifyContent: "center", position: "relative", width: 42 },
  menuIcon: { color: "#183B80", fontSize: 25, fontWeight: "700" },
  notificationDot: { backgroundColor: "#FF6574", borderColor: "#F5F8FF", borderRadius: 6, borderWidth: 2, height: 10, position: "absolute", right: 4, top: 5, width: 10 },
  appName: { color: "#17346F", fontSize: 15, fontWeight: "800", letterSpacing: 1.6 },
  profileCircle: { alignItems: "center", backgroundColor: "#DDE9FF", borderRadius: 16, height: 32, justifyContent: "center", width: 32 },
  profileText: { color: "#1F62DB", fontSize: 13, fontWeight: "800" },
  welcomeSection: { marginTop: 28 },
  greeting: { color: "#17233A", fontSize: 28, fontWeight: "800", letterSpacing: -0.6 },
  subtitle: { color: "#75829A", fontSize: 14, marginTop: 6 },
});

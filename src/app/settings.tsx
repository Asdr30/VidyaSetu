import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";

import { ScreenHeader } from "@/components/navigation/ScreenHeader";
import { SidebarMenu } from "@/components/navigation/SidebarMenu";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";
import type { ThemeMode } from "@/lib/reminder-db";

const themeOptions: { label: string; value: ThemeMode; icon: string }[] = [
  { label: "Light", value: "light", icon: "☀" },
  { label: "Dark", value: "dark", icon: "☾" },
  { label: "System", value: "system", icon: "◐" },
];

export default function SettingsScreen() {
  const router = useRouter();
  const { colors, preferences, updateDisplayName, updateThemeMode } = useAppPreferences();
  const [menuOpen, setMenuOpen] = useState(false);
  const [name, setName] = useState(preferences.displayName);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  async function saveName() {
    await updateDisplayName(name);
    Alert.alert("Profile updated", "Your dashboard greeting has been updated.");
  }

  function unavailable(feature: string) {
    Alert.alert(`${feature} is next`, "We will connect this securely through Google after the FastAPI backend is ready.");
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <ScreenHeader title="Settings" subtitle="Make Vidya Seva yours" onBack={() => router.back()} onMenuPress={() => setMenuOpen(true)} />

        <SectionLabel label="PROFILE" color={colors.subtleText} />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.fieldLabel, { color: colors.text }]}>Display name</Text>
          <View style={styles.nameRow}>
            <TextInput value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor={colors.subtleText} style={[styles.nameInput, { backgroundColor: colors.surfaceMuted, borderColor: colors.border, color: colors.text }]} />
            <Pressable style={[styles.saveName, { backgroundColor: colors.primary }]} onPress={() => void saveName()}><Text style={[styles.saveNameText, { color: colors.inverseText }]}>Save</Text></Pressable>
          </View>
          <Pressable style={[styles.accountRow, { borderTopColor: colors.border }]} onPress={() => unavailable("Google account")}>
            <View style={[styles.googleMark, { backgroundColor: colors.primarySoft }]}><Text style={[styles.googleText, { color: colors.primary }]}>G</Text></View>
            <View style={styles.accountCopy}><Text style={[styles.rowTitle, { color: colors.text }]}>Google account</Text><Text style={[styles.rowSubtitle, { color: colors.mutedText }]}>Not connected</Text></View>
            <Text style={[styles.connectText, { color: colors.primary }]}>Connect</Text>
          </Pressable>
        </View>

        <SectionLabel label="APPEARANCE" color={colors.subtleText} />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {themeOptions.map((option, index) => <Pressable key={option.value} style={[styles.themeRow, index < themeOptions.length - 1 && { borderBottomColor: colors.border, borderBottomWidth: 1 }]} onPress={() => void updateThemeMode(option.value)}>
            <Text style={[styles.themeIcon, { color: colors.primary }]}>{option.icon}</Text><Text style={[styles.rowTitle, { color: colors.text, flex: 1 }]}>{option.label}</Text>
            <View style={[styles.radio, { borderColor: preferences.themeMode === option.value ? colors.primary : colors.border }]}>{preferences.themeMode === option.value && <View style={[styles.radioDot, { backgroundColor: colors.primary }]} />}</View>
          </Pressable>)}
        </View>

        <SectionLabel label="CONNECTED SERVICES" color={colors.subtleText} />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <ServiceRow icon="◷" title="Google Calendar" subtitle="Turn events into reminders" colors={colors} onPress={() => unavailable("Google Calendar")} />
          <ServiceRow icon="✉" title="Gmail inbox" subtitle="Find reminder-worthy emails" colors={colors} onPress={() => unavailable("Gmail inbox")} last />
        </View>

        <SectionLabel label="NOTIFICATIONS" color={colors.subtleText} />
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.notificationRow}><View style={{ flex: 1 }}><Text style={[styles.rowTitle, { color: colors.text }]}>Local reminders</Text><Text style={[styles.rowSubtitle, { color: colors.mutedText }]}>Alerts scheduled on this phone</Text></View><Switch value={notificationsEnabled} onValueChange={setNotificationsEnabled} trackColor={{ false: colors.border, true: colors.primary }} /></View>
        </View>

        <Text style={[styles.footer, { color: colors.subtleText }]}>Your reminders currently stay on this device.</Text>
      </ScrollView>
      <SidebarMenu visible={menuOpen} onClose={() => setMenuOpen(false)} />
    </SafeAreaView>
  );
}

function SectionLabel({ label, color }: { label: string; color: string }) { return <Text style={[styles.sectionLabel, { color }]}>{label}</Text>; }
function ServiceRow({ icon, title, subtitle, colors, onPress, last = false }: { icon: string; title: string; subtitle: string; colors: ReturnType<typeof useAppPreferences>["colors"]; onPress: () => void; last?: boolean }) { return <Pressable onPress={onPress} style={[styles.serviceRow, !last && { borderBottomColor: colors.border, borderBottomWidth: 1 }]}><View style={[styles.serviceIcon, { backgroundColor: colors.primarySoft }]}><Text style={[styles.serviceIconText, { color: colors.primary }]}>{icon}</Text></View><View style={{ flex: 1 }}><Text style={[styles.rowTitle, { color: colors.text }]}>{title}</Text><Text style={[styles.rowSubtitle, { color: colors.mutedText }]}>{subtitle}</Text></View><Text style={[styles.connectText, { color: colors.primary }]}>Connect</Text></Pressable>; }

const styles = StyleSheet.create({
  safeArea: { flex: 1 }, content: { padding: 20, paddingBottom: 42 }, sectionLabel: { fontSize: 10, fontWeight: "800", letterSpacing: 1.2, marginBottom: 10, marginTop: 26 }, card: { borderRadius: 20, borderWidth: 1, overflow: "hidden" }, fieldLabel: { fontSize: 13, fontWeight: "800", marginBottom: 8, paddingHorizontal: 16, paddingTop: 16 }, nameRow: { flexDirection: "row", padding: 16, paddingTop: 0, paddingBottom: 18 }, nameInput: { borderRadius: 12, borderWidth: 1, flex: 1, fontSize: 15, height: 47, paddingHorizontal: 13 }, saveName: { alignItems: "center", borderRadius: 12, justifyContent: "center", marginLeft: 9, paddingHorizontal: 14 }, saveNameText: { fontSize: 13, fontWeight: "800" }, accountRow: { alignItems: "center", borderTopWidth: 1, flexDirection: "row", minHeight: 78, paddingHorizontal: 16 }, googleMark: { alignItems: "center", borderRadius: 16, height: 36, justifyContent: "center", marginRight: 12, width: 36 }, googleText: { fontSize: 18, fontWeight: "900" }, accountCopy: { flex: 1 }, rowTitle: { fontSize: 15, fontWeight: "800" }, rowSubtitle: { fontSize: 12, marginTop: 4 }, connectText: { fontSize: 12, fontWeight: "800" }, themeRow: { alignItems: "center", flexDirection: "row", minHeight: 56, paddingHorizontal: 16 }, themeIcon: { fontSize: 19, marginRight: 13, width: 22 }, radio: { alignItems: "center", borderRadius: 10, borderWidth: 2, height: 20, justifyContent: "center", width: 20 }, radioDot: { borderRadius: 5, height: 10, width: 10 }, serviceRow: { alignItems: "center", flexDirection: "row", minHeight: 78, paddingHorizontal: 16 }, serviceIcon: { alignItems: "center", borderRadius: 16, height: 38, justifyContent: "center", marginRight: 12, width: 38 }, serviceIconText: { fontSize: 19, fontWeight: "700" }, notificationRow: { alignItems: "center", flexDirection: "row", minHeight: 75, paddingHorizontal: 16 }, footer: { fontSize: 12, lineHeight: 17, marginTop: 20, textAlign: "center" },
});

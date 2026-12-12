import { StyleSheet, Text, View } from "react-native";
import { useAppPreferences } from "@/providers/AppPreferencesProvider";

type Props = { activeCount: number; completedCount: number; totalCount: number };

export function DailySummaryCard({ activeCount, completedCount, totalCount }: Props) {
  const { colors } = useAppPreferences();
  const progress = totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100);

  return (
    <View style={[styles.card, { backgroundColor: colors.primary }]}>
      <View>
        <Text style={[styles.label, { color: colors.primarySoft }]}>TODAY</Text>
        <Text style={[styles.title, { color: colors.inverseText }]}>
          {activeCount === 0 ? "You are all caught up!" : `${activeCount} task${activeCount === 1 ? "" : "s"} left`}
        </Text>
        <Text style={[styles.subtitle, { color: colors.primarySoft }]}>{completedCount} completed · {totalCount} total</Text>
      </View>
      <View style={[styles.progressCircle, { backgroundColor: colors.surface }]}><Text style={[styles.progress, { color: colors.primary }]}>{progress}%</Text></View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: "center", backgroundColor: "#1F62DB", borderRadius: 24, flexDirection: "row", justifyContent: "space-between", marginTop: 24, padding: 22 },
  label: { color: "#BCD5FF", fontSize: 11, fontWeight: "800", letterSpacing: 1.2 },
  title: { color: "#FFFFFF", fontSize: 22, fontWeight: "800", marginTop: 7 },
  subtitle: { color: "#D7E6FF", fontSize: 13, marginTop: 6 },
  progressCircle: { alignItems: "center", backgroundColor: "#FFFFFF", borderRadius: 34, height: 68, justifyContent: "center", width: 68 },
  progress: { color: "#1F62DB", fontSize: 15, fontWeight: "800" },
});

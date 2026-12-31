import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { C, STATUS_COLOR, STATUS_FLOW, STATUS_LABEL, rupee } from "@/lib/constants";
import type { BookingEvent, Estimate } from "@/lib/api";

export function Screen({
  title,
  subtitle,
  back,
  right,
  children,
  refreshing,
  onRefresh,
  footer,
}: {
  title?: string;
  subtitle?: string;
  back?: boolean;
  right?: React.ReactNode;
  children: React.ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  footer?: React.ReactNode;
}) {
  return (
    <SafeAreaView style={s.safe} edges={["top", "left", "right"]}>
      {(title || back || right) && (
        <View style={s.header}>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
            {back && (
              <Pressable onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))} hitSlop={12} style={s.backBtn}>
                <Text style={{ fontSize: 20, color: C.ink }}>‹</Text>
              </Pressable>
            )}
            <View style={{ flex: 1 }}>
              {title && <Text style={s.title}>{title}</Text>}
              {subtitle && <Text style={s.subtitle}>{subtitle}</Text>}
            </View>
          </View>
          {right}
        </View>
      )}
      <ScrollView
        contentContainerStyle={s.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={C.brand} /> : undefined}
      >
        {children}
      </ScrollView>
      {footer && <View style={s.footer}>{footer}</View>}
    </SafeAreaView>
  );
}

export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Button({
  title,
  onPress,
  variant = "primary",
  disabled,
  loading,
  style,
}: {
  title: string;
  onPress?: () => void;
  variant?: "primary" | "dark" | "ghost" | "danger";
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}) {
  const bg = { primary: C.brand, dark: C.ink, ghost: C.white, danger: C.white }[variant];
  const fg = { primary: C.white, dark: C.white, ghost: C.ink, danger: C.danger }[variant];
  const border = variant === "ghost" ? C.line : variant === "danger" ? "#fecdd3" : bg;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [s.btn, { backgroundColor: bg, borderColor: border, opacity: disabled ? 0.5 : pressed ? 0.85 : 1 }, style]}
    >
      {loading ? <ActivityIndicator color={fg} /> : <Text style={[s.btnText, { color: fg }]}>{title}</Text>}
    </Pressable>
  );
}

export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return (
    <View style={{ gap: 6 }}>
      <Text style={s.label}>{label}</Text>
      <TextInput placeholderTextColor={C.faint} {...props} style={[s.input, props.style]} />
    </View>
  );
}

export function Label({ children }: { children: React.ReactNode }) {
  return <Text style={s.label}>{children}</Text>;
}

export function Chip({ label, active, onPress, sub }: { label: string; active?: boolean; onPress?: () => void; sub?: string }) {
  return (
    <Pressable onPress={onPress} style={[s.chip, active && { backgroundColor: C.ink, borderColor: C.ink }]}>
      <Text style={[s.chipText, active && { color: C.white }]}>{label}</Text>
      {sub && <Text style={[s.chipSub, active && { color: "#cbd5e1" }]}>{sub}</Text>}
    </Pressable>
  );
}

export function ErrorText({ children }: { children?: string | null }) {
  if (!children) return null;
  return <Text style={s.error}>{children}</Text>;
}

export function StatusBadge({ status }: { status: string }) {
  const c = STATUS_COLOR[status] ?? STATUS_COLOR.cancelled;
  return (
    <View style={[s.badge, { backgroundColor: c.bg }]}>
      <Text style={[s.badgeText, { color: c.fg }]}>{STATUS_LABEL[status] ?? status}</Text>
    </View>
  );
}

export function Timeline({ status, events }: { status: string; events: BookingEvent[] }) {
  if (status === "cancelled") {
    const ev = events.find((e) => e.status === "cancelled");
    return (
      <View style={{ gap: 4 }}>
        <Text style={{ fontWeight: "700", color: C.ink }}>This move was cancelled</Text>
        {ev?.note && <Text style={{ color: C.muted }}>{ev.note}</Text>}
      </View>
    );
  }
  const idx = STATUS_FLOW.indexOf(status);
  const at = (st: string) => events.find((e) => e.status === st && !(e.note ?? "").startsWith("Payment"))?.createdAt;
  return (
    <View>
      {STATUS_FLOW.map((st, i) => {
        const done = i <= idx;
        const time = at(st);
        return (
          <View key={st} style={{ flexDirection: "row", gap: 12 }}>
            <View style={{ alignItems: "center" }}>
              <View style={[s.dot, done ? { backgroundColor: C.brand, borderColor: C.brand } : null, i === idx && { borderColor: "#a7f3d0", borderWidth: 4 }]}>
                <Text style={{ color: done ? C.white : C.faint, fontSize: 11, fontWeight: "800" }}>{done ? "✓" : i + 1}</Text>
              </View>
              {i < STATUS_FLOW.length - 1 && <View style={[s.rail, i < idx && { backgroundColor: C.brand }]} />}
            </View>
            <View style={{ paddingBottom: 18, flex: 1 }}>
              <Text style={{ fontWeight: "700", color: done ? C.ink : C.faint }}>{STATUS_LABEL[st]}</Text>
              {time && (
                <Text style={{ fontSize: 12, color: C.muted }}>
                  {new Date(time).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}
                </Text>
              )}
            </View>
          </View>
        );
      })}
    </View>
  );
}

export function EstimateCard({ est, loading }: { est: Estimate | null; loading?: boolean }) {
  if (!est)
    return (
      <View style={[s.card, { alignItems: "center", borderStyle: "dashed" }]}>
        <Text style={{ color: C.muted }}>{loading ? "Calculating…" : "Pick two different areas to see a price"}</Text>
      </View>
    );
  return (
    <View style={[s.estimate, loading && { opacity: 0.7 }]}>
      <View style={{ padding: 18 }}>
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }}>
          <View>
            <Text style={s.estimateKicker}>BAGWALA POOLED VAN</Text>
            <Text style={s.estimatePrice}>{rupee(est.price)}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={s.estimateMeta}>{est.distanceKm} km</Text>
            <Text style={s.estimateMeta}>~{est.etaHours} hrs</Text>
          </View>
        </View>
        <View style={{ flexDirection: "row", gap: 8, marginTop: 14 }}>
          {[
            ["Base", est.breakdown.baseFee],
            ["Distance", est.breakdown.distanceFee],
            ["Bags", est.breakdown.bagFee],
          ].map(([l, v]) => (
            <View key={l} style={s.breakBox}>
              <Text style={{ color: "#a7f3d0", fontSize: 11 }}>{l}</Text>
              <Text style={{ color: C.white, fontWeight: "700" }}>{rupee(v as number)}</Text>
            </View>
          ))}
        </View>
      </View>
      <View style={s.saveBar}>
        <Text style={{ color: C.ink }}>
          Cab <Text style={{ textDecorationLine: "line-through" }}>{rupee(est.cabFare)}</Text>
        </Text>
        <Text style={{ color: C.ink, fontWeight: "800" }}>
          You save {rupee(est.savings)} ({est.savingsPct}%)
        </Text>
      </View>
    </View>
  );
}

export function Loading() {
  return (
    <View style={{ padding: 40, alignItems: "center" }}>
      <ActivityIndicator color={C.brand} />
    </View>
  );
}

export const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: "row", alignItems: "center", paddingHorizontal: 18, paddingTop: 8, paddingBottom: 10, gap: 8 },
  backBtn: { width: 34, height: 34, borderRadius: 12, backgroundColor: C.white, alignItems: "center", justifyContent: "center", borderWidth: 1, borderColor: C.line },
  title: { fontSize: 24, fontWeight: "800", color: C.ink, letterSpacing: -0.5 },
  subtitle: { fontSize: 13, color: C.muted, marginTop: 2 },
  content: { padding: 18, paddingTop: 6, gap: 14, paddingBottom: 40, width: "100%", maxWidth: 640, alignSelf: "center" },
  footer: { padding: 16, paddingBottom: 24, backgroundColor: C.white, borderTopWidth: 1, borderTopColor: C.line },
  card: { backgroundColor: C.white, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: C.line, gap: 10 },
  btn: { borderRadius: 14, paddingVertical: 14, paddingHorizontal: 16, alignItems: "center", justifyContent: "center", borderWidth: 1 },
  btnText: { fontSize: 15, fontWeight: "700" },
  label: { fontSize: 11, fontWeight: "700", color: C.muted, letterSpacing: 0.8, textTransform: "uppercase" },
  input: { borderWidth: 1, borderColor: C.line, backgroundColor: C.white, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: C.ink },
  chip: { borderWidth: 1, borderColor: C.line, backgroundColor: C.white, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8, alignItems: "center" },
  chipText: { fontWeight: "600", color: C.ink, fontSize: 14 },
  chipSub: { fontSize: 11, color: C.muted },
  error: { backgroundColor: "#fff1f2", color: "#be123c", padding: 12, borderRadius: 12, overflow: "hidden" },
  badge: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: "flex-start" },
  badgeText: { fontSize: 12, fontWeight: "700" },
  dot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: C.line, backgroundColor: C.white, alignItems: "center", justifyContent: "center" },
  rail: { width: 2, flex: 1, backgroundColor: C.line, minHeight: 16 },
  estimate: { backgroundColor: C.brandDark, borderRadius: 18, overflow: "hidden" },
  estimateKicker: { color: "#a7f3d0", fontSize: 11, letterSpacing: 1 },
  estimatePrice: { color: C.white, fontSize: 36, fontWeight: "800" },
  estimateMeta: { color: "#a7f3d0", fontSize: 13 },
  breakBox: { flex: 1, backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 12, padding: 8, alignItems: "center" },
  saveBar: { backgroundColor: C.saffron, paddingHorizontal: 18, paddingVertical: 12, flexDirection: "row", justifyContent: "space-between", flexWrap: "wrap", gap: 4 },
  row: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 8 },
  h2: { fontSize: 16, fontWeight: "800", color: C.ink },
  muted: { color: C.muted, fontSize: 13 },
  mono: { fontFamily: "monospace", color: C.faint, fontSize: 12 },
});

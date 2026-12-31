import { useCallback, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { api, type Booking } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { C, NEXT_ACTION, areaName, rupee } from "@/lib/constants";
import { Button, Card, ErrorText, Screen, StatusBadge, s } from "@/components/ui";

type Tab = "open" | "active" | "done";

function JobCard({ job, action, onAction, busy }: { job: Booking; action?: string; onAction?: () => void; busy?: boolean }) {
  return (
    <Card>
      <View style={s.row}>
        <View style={{ flex: 1 }}>
          <Text style={s.h2}>
            {areaName(job.pickupArea)} → {areaName(job.dropArea)}
          </Text>
          <Text style={s.muted}>
            {job.pickupDate} · {job.timeSlot} · {job.distanceKm} km
          </Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={{ fontSize: 18, fontWeight: "800", color: C.brand }}>{rupee(job.partnerEarning)}</Text>
          <Text style={{ fontSize: 10, color: C.faint }}>you earn</Text>
        </View>
      </View>
      <Text style={{ color: C.ink }}>
        <Text style={{ color: C.faint, fontWeight: "700" }}>FROM </Text>
        {job.pickupAddress}
      </Text>
      <Text style={{ color: C.ink }}>
        <Text style={{ color: C.faint, fontWeight: "700" }}>TO </Text>
        {job.dropAddress}
      </Text>
      <Text style={s.muted}>
        {job.bagCount} × {job.bagSize} bag{job.bagCount > 1 ? "s" : ""}
        {job.notes ? ` · ${job.notes}` : ""}
      </Text>
      {job.status !== "requested" && (
        <Text style={s.muted}>
          Customer: {job.customer.name}
          {job.customer.phone ? ` · ${job.customer.phone}` : ""}
        </Text>
      )}
      <View style={s.row}>
        <StatusBadge status={job.status} />
        <Text style={s.mono}>{job.trackingCode}</Text>
      </View>
      {action && onAction && <Button title={action} loading={busy} onPress={onAction} />}
    </Card>
  );
}

export default function PartnerJobs() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState<Booking[]>([]);
  const [mine, setMine] = useState<Booking[]>([]);
  const [tab, setTab] = useState<Tab>("open");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const [o, m] = await Promise.all([api<{ jobs: Booking[] }>("/partner/jobs/open"), api<{ jobs: Booking[] }>("/partner/jobs/mine")]);
      setOpen(o.jobs);
      setMine(m.jobs);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  async function run(id: string, path: "accept" | "advance") {
    setBusyId(id);
    setError(null);
    try {
      await api(`/partner/jobs/${id}/${path}`, { method: "POST" });
      if (path === "accept") setTab("active");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      await load();
      setBusyId(null);
    }
  }

  const active = mine.filter((j) => ["assigned", "picked_up", "in_transit"].includes(j.status));
  const done = mine.filter((j) => j.status === "delivered" || j.status === "cancelled");
  const list = tab === "open" ? open : tab === "active" ? active : done;

  return (
    <Screen
      title="Job board"
      subtitle={`Partner · ${user?.name ?? ""}`}
      refreshing={refreshing}
      onRefresh={async () => {
        setRefreshing(true);
        await load();
        setRefreshing(false);
      }}
      right={
        <Pressable
          onPress={async () => {
            await logout();
            router.replace("/");
          }}
        >
          <Text style={{ color: C.muted, fontWeight: "600" }}>Log out</Text>
        </Pressable>
      }
      footer={<Button title="View earnings" variant="dark" onPress={() => router.push("/partner/earnings")} />}
    >
      <View style={{ flexDirection: "row", backgroundColor: "#e2e8f0", borderRadius: 14, padding: 4 }}>
        {(
          [
            ["open", `Open (${open.length})`],
            ["active", `Active (${active.length})`],
            ["done", `Done (${done.length})`],
          ] as [Tab, string][]
        ).map(([k, l]) => (
          <Pressable key={k} onPress={() => setTab(k)} style={{ flex: 1, paddingVertical: 10, borderRadius: 10, alignItems: "center", backgroundColor: tab === k ? C.white : "transparent" }}>
            <Text style={{ fontWeight: "700", color: tab === k ? C.ink : C.muted }}>{l}</Text>
          </Pressable>
        ))}
      </View>
      <ErrorText>{error}</ErrorText>
      {list.length === 0 && (
        <Card>
          <Text style={[s.muted, { textAlign: "center" }]}>Nothing here right now. Pull to refresh.</Text>
        </Card>
      )}
      {list.map((j) => (
        <JobCard
          key={j.id}
          job={j}
          busy={busyId === j.id}
          action={tab === "open" ? "Accept job" : NEXT_ACTION[j.status]}
          onAction={tab === "done" ? undefined : () => run(j.id, tab === "open" ? "accept" : "advance")}
        />
      ))}
    </Screen>
  );
}

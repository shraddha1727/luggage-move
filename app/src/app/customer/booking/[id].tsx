import { useCallback, useEffect, useState } from "react";
import { Text, View } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { api, type Booking } from "@/lib/api";
import { C, areaName, rupee } from "@/lib/constants";
import { Button, Card, Chip, ErrorText, Label, Loading, Screen, StatusBadge, Timeline, s } from "@/components/ui";

export default function BookingDetail() {
  const { id, pay } = useLocalSearchParams<{ id: string; pay?: string }>();
  const [b, setB] = useState<Booking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [method, setMethod] = useState<"upi" | "card" | "cash">("upi");
  const [confirmCancel, setConfirmCancel] = useState(false);

  const load = useCallback(() => {
    api<{ booking: Booking }>(`/bookings/${id}`)
      .then((r) => setB(r.booking))
      .catch((e: Error) => setError(e.message));
  }, [id]);

  useEffect(() => {
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, [load]);

  async function act(path: "pay" | "cancel", body?: unknown) {
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ booking: Booking }>(`/bookings/${id}/${path}`, { method: "POST", body });
      setB(r.booking);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      setConfirmCancel(false);
    }
  }

  if (!b)
    return (
      <Screen back title="Booking">
        {error ? <ErrorText>{error}</ErrorText> : <Loading />}
      </Screen>
    );

  const needsPay = b.paymentStatus === "pending" && b.status !== "cancelled";
  const canCancel = ["requested", "assigned"].includes(b.status);

  return (
    <Screen back title={`${areaName(b.pickupArea)} → ${areaName(b.dropArea)}`} subtitle={`Tracking ${b.trackingCode}`}>
      {needsPay && (
        <Card style={{ borderColor: C.saffron, borderWidth: 2 }}>
          <Text style={s.h2}>{pay ? "Booking created! " : ""}Pay to confirm</Text>
          <Text style={s.muted}>Partners only see paid bookings.</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            {(["upi", "card", "cash"] as const).map((m) => (
              <View key={m} style={{ flex: 1 }}>
                <Chip label={m === "upi" ? "UPI" : m === "card" ? "Card" : "Cash"} active={method === m} onPress={() => setMethod(m)} />
              </View>
            ))}
          </View>
          <Button title={`Pay ${rupee(b.price)} (mock)`} loading={busy} onPress={() => act("pay", { method })} />
          <Text style={[s.muted, { textAlign: "center", fontSize: 11 }]}>MOCK payment: no money moves.</Text>
        </Card>
      )}

      <Card>
        <View style={s.row}>
          <StatusBadge status={b.status} />
          <Text style={s.mono}>{b.trackingCode}</Text>
        </View>
        <Label>Pickup · {areaName(b.pickupArea)}</Label>
        <Text style={{ color: C.ink }}>{b.pickupAddress}</Text>
        <Text style={s.muted}>
          {b.pickupDate} · {b.timeSlot}
        </Text>
        <Label>Drop · {areaName(b.dropArea)}</Label>
        <Text style={{ color: C.ink }}>{b.dropAddress}</Text>
        <Text style={s.muted}>
          {b.bagCount} × {b.bagSize} bag{b.bagCount > 1 ? "s" : ""} · {b.distanceKm} km
        </Text>
        <View style={[s.row, { borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10 }]}>
          <Text style={{ fontSize: 22, fontWeight: "800", color: C.ink }}>{rupee(b.price)}</Text>
          <Text style={{ color: C.brand, fontWeight: "700" }}>
            Saved {rupee(Math.max(0, b.cabFare - b.price))} vs cab
          </Text>
        </View>
        {b.paymentStatus !== "pending" && <Text style={s.mono}>Payment {b.paymentStatus} · {b.paymentRef}</Text>}
      </Card>

      {b.partner && (
        <Card style={{ backgroundColor: C.brandSoft, borderColor: "#a7f3d0" }}>
          <Text style={{ color: C.brandDark }}>
            Partner: <Text style={{ fontWeight: "800" }}>{b.partner.name}</Text>
            {b.partner.phone ? ` · ${b.partner.phone}` : ""}
          </Text>
        </Card>
      )}

      <Card>
        <Text style={s.h2}>Status</Text>
        <Timeline status={b.status} events={b.events} />
      </Card>

      <ErrorText>{error}</ErrorText>
      <Button title="Open public tracking" variant="ghost" onPress={() => router.push({ pathname: "/track", params: { code: b.trackingCode } })} />
      {canCancel && (
        <Button
          title={confirmCancel ? "Tap again to confirm cancel" : "Cancel move"}
          variant="danger"
          loading={busy}
          onPress={() => (confirmCancel ? act("cancel") : setConfirmCancel(true))}
        />
      )}
    </Screen>
  );
}

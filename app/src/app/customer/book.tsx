import { useEffect, useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { router } from "expo-router";
import { api, type Booking, type Estimate } from "@/lib/api";
import { AREAS, BAG_SIZES, C, TIME_SLOTS, areaName } from "@/lib/constants";
import { Button, Card, Chip, ErrorText, EstimateCard, Field, Label, Screen, s } from "@/components/ui";

function AreaPicker({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled?: string }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {AREAS.filter((a) => a.id !== disabled).map((a) => (
        <Chip key={a.id} label={a.name} active={value === a.id} onPress={() => onChange(a.id)} />
      ))}
    </ScrollView>
  );
}

function nextDays(n: number) {
  return Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      iso: d.toISOString().slice(0, 10),
      label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-IN", { weekday: "short" }),
      sub: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    };
  });
}

export default function Book() {
  const days = useMemo(() => nextDays(5), []);
  const [pickupArea, setPickupArea] = useState("bandra");
  const [dropArea, setDropArea] = useState("thane");
  const [pickupAddress, setPickupAddress] = useState("");
  const [dropAddress, setDropAddress] = useState("");
  const [bagCount, setBagCount] = useState(2);
  const [bagSize, setBagSize] = useState("medium");
  const [pickupDate, setPickupDate] = useState(days[1].iso);
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[1]);
  const [notes, setNotes] = useState("");
  const [est, setEst] = useState<Estimate | null>(null);
  const [estLoading, setEstLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (pickupArea === dropArea) return setEst(null);
    let alive = true;
    setEstLoading(true);
    api<Estimate>("/estimate", { body: { pickupArea, dropArea, bagCount, bagSize } })
      .then((r) => alive && setEst(r))
      .catch((e: Error) => alive && setError(e.message))
      .finally(() => alive && setEstLoading(false));
    return () => {
      alive = false;
    };
  }, [pickupArea, dropArea, bagCount, bagSize]);

  async function submit() {
    if (pickupAddress.trim().length < 3 || dropAddress.trim().length < 3) return setError("Please enter both pickup and drop addresses.");
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ booking: Booking }>("/bookings", {
        body: { pickupArea, dropArea, pickupAddress, dropAddress, bagCount, bagSize, pickupDate, timeSlot, notes: notes || undefined },
      });
      router.replace({ pathname: "/customer/booking/[id]", params: { id: r.booking.id, pay: "1" } });
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return (
    <Screen back title="Book a pickup" footer={<Button title="Continue to payment" loading={busy} disabled={!est} onPress={submit} />}>
      <Card>
        <Label>Pickup area</Label>
        <AreaPicker value={pickupArea} onChange={(v) => (v === dropArea ? (setDropArea(pickupArea), setPickupArea(v)) : setPickupArea(v))} />
        <Field label={`Pickup address in ${areaName(pickupArea)}`} value={pickupAddress} onChangeText={setPickupAddress} placeholder="Flat, building, street" />
        <View style={{ height: 4 }} />
        <Label>Drop area</Label>
        <AreaPicker value={dropArea} onChange={setDropArea} disabled={pickupArea} />
        <Field label={`Drop address in ${areaName(dropArea)}`} value={dropAddress} onChangeText={setDropAddress} placeholder="Flat, building, street" />
      </Card>

      <Card>
        <Label>Bag size</Label>
        <View style={{ flexDirection: "row", gap: 8 }}>
          {BAG_SIZES.map((b) => (
            <View key={b.id} style={{ flex: 1 }}>
              <Chip label={b.label} sub={b.hint} active={bagSize === b.id} onPress={() => setBagSize(b.id)} />
            </View>
          ))}
        </View>
        <View style={[s.row, { marginTop: 6 }]}>
          <Text style={{ fontWeight: "600", color: C.ink }}>Number of bags</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
            <Button title="−" variant="ghost" style={{ paddingVertical: 6, width: 44 }} onPress={() => setBagCount(Math.max(1, bagCount - 1))} />
            <Text style={{ fontSize: 18, fontWeight: "800", color: C.ink }}>{bagCount}</Text>
            <Button title="+" variant="ghost" style={{ paddingVertical: 6, width: 44 }} onPress={() => setBagCount(Math.min(10, bagCount + 1))} />
          </View>
        </View>
      </Card>

      <Card>
        <Label>Pickup day</Label>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
          {days.map((d) => (
            <Chip key={d.iso} label={d.label} sub={d.sub} active={pickupDate === d.iso} onPress={() => setPickupDate(d.iso)} />
          ))}
        </ScrollView>
        <Label>Time slot</Label>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
          {TIME_SLOTS.map((t) => (
            <Chip key={t} label={t.replace("-", " – ")} active={timeSlot === t} onPress={() => setTimeSlot(t)} />
          ))}
        </View>
        <Field label="Notes for partner (optional)" value={notes} onChangeText={setNotes} placeholder="e.g. 3rd floor, no lift" />
      </Card>

      <EstimateCard est={est} loading={estLoading} />
      <ErrorText>{error}</ErrorText>
    </Screen>
  );
}

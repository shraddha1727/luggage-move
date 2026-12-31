import { useCallback, useEffect, useState } from "react";
import { Text, View } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { api, type Tracking } from "@/lib/api";
import { C, areaName } from "@/lib/constants";
import { Button, Card, ErrorText, Field, Screen, StatusBadge, Timeline, s } from "@/components/ui";

export default function Track() {
  const params = useLocalSearchParams<{ code?: string }>();
  const [code, setCode] = useState(params.code ?? "");
  const [t, setT] = useState<Tracking | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const lookup = useCallback(async (c: string) => {
    if (!c.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ tracking: Tracking }>(`/track/${encodeURIComponent(c.trim().toUpperCase())}`);
      setT(r.tracking);
    } catch (e) {
      setT(null);
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }, []);

  useEffect(() => {
    if (params.code) lookup(params.code);
  }, [params.code, lookup]);

  return (
    <Screen back title="Track bags" subtitle="No login needed">
      <Card>
        <Field label="Tracking code" value={code} onChangeText={setCode} placeholder="BW-DEMO02" autoCapitalize="characters" />
        <Button title="Track" variant="dark" loading={busy} onPress={() => lookup(code)} />
        <Text style={[s.muted, { fontSize: 12 }]}>Demo codes: BW-DEMO01 (delivered), BW-DEMO02 (in transit)</Text>
      </Card>
      <ErrorText>{error}</ErrorText>
      {t && (
        <>
          <View style={{ backgroundColor: C.brandDark, borderRadius: 18, padding: 18, gap: 6 }}>
            <View style={s.row}>
              <Text style={{ color: "#a7f3d0", fontFamily: "monospace" }}>{t.trackingCode}</Text>
              <StatusBadge status={t.status} />
            </View>
            <Text style={{ color: C.white, fontSize: 24, fontWeight: "800" }}>
              {areaName(t.pickupArea)} → {areaName(t.dropArea)}
            </Text>
            <Text style={{ color: "#a7f3d0" }}>
              {t.bagCount} {t.bagSize} bag{t.bagCount > 1 ? "s" : ""} · {t.pickupDate}, {t.timeSlot}
            </Text>
            {t.partnerName && <Text style={{ color: C.white }}>Handled by {t.partnerName}</Text>}
          </View>
          <Card>
            <Timeline status={t.status} events={t.events} />
          </Card>
        </>
      )}
    </Screen>
  );
}

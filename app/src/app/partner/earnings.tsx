import { useEffect, useState } from "react";
import { Text, View } from "react-native";
import { api, type Earnings } from "@/lib/api";
import { C, areaName, rupee } from "@/lib/constants";
import { Card, ErrorText, Loading, Screen, s } from "@/components/ui";

export default function EarningsScreen() {
  const [e, setE] = useState<Earnings | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<Earnings>("/partner/earnings")
      .then(setE)
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <Screen back title="Earnings" subtitle="Partners keep 70% of each booking">
      <ErrorText>{error}</ErrorText>
      {!e && !error && <Loading />}
      {e && (
        <>
          <View style={{ backgroundColor: C.brandDark, borderRadius: 18, padding: 20 }}>
            <Text style={{ color: "#a7f3d0", fontSize: 11, letterSpacing: 1 }}>TOTAL EARNED</Text>
            <Text style={{ color: C.white, fontSize: 38, fontWeight: "800" }}>{rupee(e.total)}</Text>
            <Text style={{ color: "#a7f3d0" }}>{e.deliveredCount} deliveries completed</Text>
          </View>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <Card style={{ flex: 1 }}>
              <Text style={s.muted}>Today</Text>
              <Text style={{ fontSize: 22, fontWeight: "800", color: C.ink }}>{rupee(e.today)}</Text>
            </Card>
            <Card style={{ flex: 1 }}>
              <Text style={s.muted}>In progress</Text>
              <Text style={{ fontSize: 22, fontWeight: "800", color: C.ink }}>{rupee(e.pending)}</Text>
              <Text style={[s.muted, { fontSize: 11 }]}>{e.activeCount} active</Text>
            </Card>
          </View>
          <Card>
            <Text style={s.h2}>Recent deliveries</Text>
            {e.recent.length === 0 && <Text style={s.muted}>No deliveries yet.</Text>}
            {e.recent.map((r) => (
              <View key={r.id} style={[s.row, { borderTopWidth: 1, borderTopColor: C.line, paddingTop: 10 }]}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontWeight: "700", color: C.ink }}>
                    {areaName(r.pickupArea)} → {areaName(r.dropArea)}
                  </Text>
                  <Text style={s.muted}>
                    {r.trackingCode} · {r.bagCount} bag(s) · {new Date(r.deliveredAt).toLocaleDateString("en-IN")}
                  </Text>
                </View>
                <Text style={{ fontWeight: "800", color: C.brand }}>+{rupee(r.earning)}</Text>
              </View>
            ))}
          </Card>
          <Text style={[s.muted, { textAlign: "center", fontSize: 11 }]}>Payouts are mocked in this prototype.</Text>
        </>
      )}
    </Screen>
  );
}

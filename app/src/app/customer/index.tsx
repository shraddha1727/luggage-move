import { useCallback, useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router, useFocusEffect } from "expo-router";
import { api, type Booking } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { C, areaName, rupee } from "@/lib/constants";
import { Button, Card, ErrorText, Loading, Screen, StatusBadge, s } from "@/components/ui";

export default function CustomerHome() {
  const { user, logout } = useAuth();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    try {
      const r = await api<{ bookings: Booking[] }>("/bookings");
      setBookings(r.bookings);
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

  const saved = bookings?.filter((b) => b.status !== "cancelled").reduce((sum, b) => sum + Math.max(0, b.cabFare - b.price), 0) ?? 0;

  return (
    <Screen
      title={`Hi ${user?.name.split(" ")[0] ?? ""}`}
      subtitle="Your Bagwala moves"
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
      footer={<Button title="+ Book a luggage pickup" onPress={() => router.push("/customer/book")} />}
    >
      {saved > 0 && (
        <View style={{ backgroundColor: "#fff4e0", borderRadius: 16, padding: 14, borderWidth: 1, borderColor: "#ffd699" }}>
          <Text style={{ color: C.ink }}>
            You have saved <Text style={{ fontWeight: "800" }}>{rupee(saved)}</Text> vs cabs so far.
          </Text>
        </View>
      )}
      <Pressable onPress={() => router.push("/track")}>
        <Text style={{ color: C.brand, fontWeight: "700" }}>Track any booking by code →</Text>
      </Pressable>
      <ErrorText>{error}</ErrorText>
      {!bookings && !error && <Loading />}
      {bookings?.length === 0 && (
        <Card>
          <Text style={s.muted}>No moves yet. Book your first pickup below.</Text>
        </Card>
      )}
      {bookings?.map((b) => (
        <Pressable key={b.id} onPress={() => router.push({ pathname: "/customer/booking/[id]", params: { id: b.id } })}>
          <Card>
            <View style={s.row}>
              <Text style={s.h2}>
                {areaName(b.pickupArea)} → {areaName(b.dropArea)}
              </Text>
              <StatusBadge status={b.status} />
            </View>
            <Text style={s.muted}>
              {b.pickupDate} · {b.timeSlot} · {b.bagCount} {b.bagSize} bag{b.bagCount > 1 ? "s" : ""}
            </Text>
            <View style={s.row}>
              <Text style={s.mono}>{b.trackingCode}</Text>
              <Text style={{ fontWeight: "800", fontSize: 17, color: C.ink }}>
                {rupee(b.price)}
                {b.paymentStatus === "pending" && b.status !== "cancelled" ? <Text style={{ color: "#d97706", fontSize: 12 }}> Unpaid</Text> : null}
              </Text>
            </View>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}

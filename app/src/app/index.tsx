import { Redirect, router } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "@/lib/auth";
import { C } from "@/lib/constants";
import { Button, Loading } from "@/components/ui";

export default function Welcome() {
  const { user, ready } = useAuth();
  if (!ready) return <Loading />;
  if (user) return <Redirect href={user.role === "partner" ? "/partner" : "/customer"} />;

  return (
    <SafeAreaView style={st.safe}>
      <View style={st.top}>
        <View style={st.logo}>
          <Text style={st.logoText}>B</Text>
        </View>
        <Text style={st.brand}>
          Bag<Text style={{ color: C.saffron }}>wala</Text>
        </Text>
        <Text style={st.headline}>Your bags take the van.{"\n"}You take the local.</Text>
        <Text style={st.copy}>
          Book a doorstep luggage pickup anywhere in Mumbai. Bags ride a shared van to your drop, usually for half the cab fare.
        </Text>
      </View>
      <View style={st.bottom}>
        <Button title="Log in" onPress={() => router.push("/login")} variant="ghost" />
        <Button title="Create account" onPress={() => router.push("/signup")} variant="dark" />
        <Pressable onPress={() => router.push("/track")} style={{ alignItems: "center", padding: 8 }}>
          <Text style={{ color: C.white, fontWeight: "600" }}>Track a booking without logging in →</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.brand, justifyContent: "space-between" },
  top: { padding: 28, paddingTop: 48, gap: 14 },
  logo: { width: 56, height: 56, borderRadius: 18, backgroundColor: C.white, alignItems: "center", justifyContent: "center" },
  logoText: { fontSize: 28, fontWeight: "900", color: C.brand },
  brand: { fontSize: 22, fontWeight: "800", color: C.white },
  headline: { fontSize: 34, fontWeight: "800", color: C.white, letterSpacing: -0.8, lineHeight: 40, marginTop: 20 },
  copy: { fontSize: 16, color: "#d1fae5", lineHeight: 23 },
  bottom: { padding: 24, gap: 10 },
});

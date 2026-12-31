import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { useAuth } from "@/lib/auth";
import type { Role } from "@/lib/api";
import { C } from "@/lib/constants";
import { Button, Card, ErrorText, Field, Screen, s } from "./ui";

export default function AuthScreen({ mode }: { mode: "login" | "signup" }) {
  const { login, signup } = useAuth();
  const [role, setRole] = useState<Role>("customer");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const go = (r: Role) => router.replace(r === "partner" ? "/partner" : "/customer");

  async function submit(e?: string, p?: string) {
    setBusy(true);
    setError(null);
    try {
      const u = mode === "login" || e ? await login(e ?? email, p ?? password) : await signup({ name, email, password, phone: phone || undefined, role });
      go(u.role);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen back title={mode === "login" ? "Welcome back" : "Create account"} subtitle={mode === "login" ? "Log in to book or deliver" : "Move bags, or earn as a partner"}>
      <Card>
        {mode === "signup" && (
          <>
            <View style={{ flexDirection: "row", backgroundColor: "#f1f5f9", borderRadius: 12, padding: 4 }}>
              {(["customer", "partner"] as Role[]).map((r) => (
                <Pressable key={r} onPress={() => setRole(r)} style={{ flex: 1, paddingVertical: 10, borderRadius: 9, alignItems: "center", backgroundColor: role === r ? C.white : "transparent" }}>
                  <Text style={{ fontWeight: "700", color: role === r ? C.ink : C.muted }}>{r === "customer" ? "Moving bags" : "Partner"}</Text>
                </Pressable>
              ))}
            </View>
            <Field label="Full name" value={name} onChangeText={setName} placeholder="Riya Sharma" />
            <Field label="Phone (optional)" value={phone} onChangeText={setPhone} placeholder="+91 98xxx xxxxx" keyboardType="phone-pad" />
          </>
        )}
        <Field label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" autoCapitalize="none" keyboardType="email-address" />
        <Field label="Password" value={password} onChangeText={setPassword} placeholder="At least 6 characters" secureTextEntry />
        <ErrorText>{error}</ErrorText>
        <Button title={mode === "login" ? "Log in" : "Create account"} loading={busy} onPress={() => submit()} />
      </Card>

      {mode === "login" && (
        <Card>
          <Text style={[s.label, { textAlign: "center" }]}>Try a demo account</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button style={{ flex: 1 }} variant="ghost" title="Customer" disabled={busy} onPress={() => submit("customer@demo.com", "password123")} />
            <Button style={{ flex: 1 }} variant="ghost" title="Partner" disabled={busy} onPress={() => submit("partner@demo.com", "password123")} />
          </View>
        </Card>
      )}

      <Pressable onPress={() => router.replace(mode === "login" ? "/signup" : "/login")} style={{ alignItems: "center", padding: 8 }}>
        <Text style={s.muted}>
          {mode === "login" ? "New here? " : "Have an account? "}
          <Text style={{ color: C.brand, fontWeight: "700" }}>{mode === "login" ? "Sign up" : "Log in"}</Text>
        </Text>
      </Pressable>
    </Screen>
  );
}

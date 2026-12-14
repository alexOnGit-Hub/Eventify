import type { Session } from "@supabase/supabase-js";
import { router } from "expo-router";
import {
  ArrowLeft,
  AtSign,
  Building2,
  GraduationCap,
  KeyRound,
  LogOut,
  Mail,
  UserRound,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { styles } from "../styles/profile.styles";
import { supabase } from "../utils/supabase";

type Role = "student" | "organizacija";

type Profile = {
  id: string;
  username: string;
  role: Role;
};

const ROLE_LABELS: Record<Role, string> = {
  student: "Študent",
  organizacija: "Organizacija",
};

export default function ProfileScreen() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setLoading(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={styles.header}>
        <Pressable
          onPress={goBack}
          style={styles.backButton}
          accessibilityRole="button"
          accessibilityLabel="Nazaj"
          hitSlop={10}
        >
          <ArrowLeft size={26} color="#050505" strokeWidth={2.5} />
        </Pressable>
      </View>

      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#050505" />
        </View>
      ) : (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
          >
            {session ? <ProfileView session={session} /> : <AuthForm />}
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

function AuthForm() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [role, setRole] = useState<Role>("student");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const isLogin = mode === "login";

  const submit = async () => {
    setMessage(null);
    if (!email.trim() || password.length < 6) {
      setIsError(true);
      setMessage("Vpiši e-pošto in geslo z vsaj 6 znaki.");
      return;
    }

    const cleanUsername = username.trim();
    if (!isLogin && !/^[a-zA-Z0-9_.]{3,30}$/.test(cleanUsername)) {
      setIsError(true);
      setMessage(
        "Uporabniško ime: 3–30 znakov, samo črke, številke, _ in pika.",
      );
      return;
    }

    setBusy(true);

    if (!isLogin) {
      const { data: taken } = await supabase
        .from("profiles")
        .select("id")
        .eq("username", cleanUsername)
        .maybeSingle();
      if (taken) {
        setBusy(false);
        setIsError(true);
        setMessage("To uporabniško ime je že zasedeno.");
        return;
      }
    }

    const credentials = { email: email.trim(), password };
    const { data, error } = isLogin
      ? await supabase.auth.signInWithPassword(credentials)
      : await supabase.auth.signUp({
          ...credentials,
          options: { data: { username: cleanUsername, role } },
        });
    setBusy(false);

    if (error) {
      setIsError(true);
      setMessage(error.message);
    } else if (!isLogin && !data.session) {
      setIsError(false);
      setMessage(
        "Račun je ustvarjen. Potrdi ga s povezavo, ki smo ti jo poslali po e-pošti.",
      );
    }
  };

  return (
    <View>
      <Text style={styles.title}>{isLogin ? "Prijava" : "Registracija"}</Text>
      <Text style={styles.subtitle}>
        {isLogin
          ? "Prijavi se v svoj Eventify račun."
          : "Ustvari nov Eventify račun."}
      </Text>

      {!isLogin && (
        <>
          <View style={styles.inputWrap}>
            <AtSign size={20} color="#171717" />
            <TextInput
              value={username}
              onChangeText={setUsername}
              placeholder="Uporabniško ime"
              placeholderTextColor="#777"
              autoCapitalize="none"
              autoCorrect={false}
              style={styles.input}
            />
          </View>

          <Text style={styles.roleLabel}>Registriram se kot</Text>
          <View style={styles.roleRow}>
            {(["student", "organizacija"] as Role[]).map((r) => {
              const selected = role === r;
              const Icon = r === "student" ? GraduationCap : Building2;
              return (
                <Pressable
                  key={r}
                  onPress={() => setRole(r)}
                  style={[
                    styles.roleButton,
                    selected && styles.roleButtonSelected,
                  ]}
                  accessibilityRole="radio"
                  accessibilityState={{ selected }}
                >
                  <Icon size={22} color={selected ? "#fff" : "#050505"} />
                  <Text
                    style={[
                      styles.roleText,
                      selected && styles.roleTextSelected,
                    ]}
                  >
                    {ROLE_LABELS[r]}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </>
      )}

      <View style={styles.inputWrap}>
        <Mail size={20} color="#171717" />
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="E-pošta"
          placeholderTextColor="#777"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          style={styles.input}
        />
      </View>

      <View style={styles.inputWrap}>
        <KeyRound size={20} color="#171717" />
        <TextInput
          value={password}
          onChangeText={setPassword}
          placeholder="Geslo"
          placeholderTextColor="#777"
          secureTextEntry
          autoComplete={isLogin ? "password" : "new-password"}
          style={styles.input}
          onSubmitEditing={submit}
        />
      </View>

      {message && (
        <Text style={isError ? styles.errorText : styles.infoText}>
          {message}
        </Text>
      )}

      <Pressable
        style={[styles.primaryButton, busy && styles.buttonDisabled]}
        onPress={submit}
        disabled={busy}
      >
        {busy ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.primaryButtonText}>
            {isLogin ? "Prijava" : "Registracija"}
          </Text>
        )}
      </Pressable>

      <Pressable
        onPress={() => {
          setMode(isLogin ? "register" : "login");
          setMessage(null);
        }}
        style={styles.switchButton}
      >
        <Text style={styles.switchText}>
          {isLogin ? "Nimaš računa? " : "Že imaš račun? "}
          <Text style={styles.switchTextBold}>
            {isLogin ? "Registriraj se" : "Prijavi se"}
          </Text>
        </Text>
      </Pressable>
    </View>
  );
}

function ProfileView({ session }: { session: Session }) {
  const user = session.user;
  const [profile, setProfile] = useState<Profile | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [isError, setIsError] = useState(false);

  const memberSince = new Date(user.created_at).toLocaleDateString("sl-SI");

  useEffect(() => {
    const getProfile = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, username, role")
        .eq("id", user.id)
        .single();

      if (error) console.error("Error fetching profile:", error.message);
      else setProfile(data as Profile);
    };

    getProfile();
  }, [user.id]);

  const changePassword = async () => {
    setMessage(null);
    if (newPassword.length < 6) {
      setIsError(true);
      setMessage("Geslo mora imeti vsaj 6 znakov.");
      return;
    }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    setBusy(false);
    setIsError(!!error);
    setMessage(error ? error.message : "Geslo je spremenjeno.");
    if (!error) setNewPassword("");
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <View>
      <View style={styles.avatar}>
        <UserRound size={42} color="#fff" strokeWidth={2.2} />
      </View>
      <Text style={styles.email}>
        {profile ? `@${profile.username}` : user.email}
      </Text>
      {profile && (
        <View style={styles.roleBadge}>
          <Text style={styles.roleBadgeText}>{ROLE_LABELS[profile.role]}</Text>
        </View>
      )}
      <Text style={styles.memberSince}>{user.email}</Text>
      <Text style={styles.memberSince}>Član od {memberSince}</Text>

      <Text style={styles.sectionTitle}>Nastavitve</Text>

      <View style={styles.card}>
        <Text style={styles.cardLabel}>Spremeni geslo</Text>
        <View style={styles.inputWrap}>
          <KeyRound size={20} color="#171717" />
          <TextInput
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Novo geslo"
            placeholderTextColor="#777"
            secureTextEntry
            autoComplete="new-password"
            style={styles.input}
          />
        </View>
        {message && (
          <Text style={isError ? styles.errorText : styles.infoText}>
            {message}
          </Text>
        )}
        <Pressable
          style={[styles.secondaryButton, busy && styles.buttonDisabled]}
          onPress={changePassword}
          disabled={busy}
        >
          <Text style={styles.secondaryButtonText}>Shrani geslo</Text>
        </Pressable>
      </View>

      <Pressable style={styles.logoutButton} onPress={signOut}>
        <LogOut size={20} color="#fff" />
        <Text style={styles.primaryButtonText}>Odjava</Text>
      </Pressable>
    </View>
  );
}

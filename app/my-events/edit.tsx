import { Redirect, router, useLocalSearchParams } from "expo-router";
import { ArrowLeft } from "lucide-react-native";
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
import { styles } from "../../styles/myEvents.styles";
import {
  ljubljanaParts,
  ljubljanaToISO,
  type RawEvent,
} from "../../utils/mapEvent";
import { supabase } from "../../utils/supabase";
import { useProfile } from "../../utils/useProfile";

const EVENT_CATEGORIES = ["Šport", "Glasba", "Igre", "Gledališče", "Knjige", "Drugo"];

const pad = (n: number) => String(n).padStart(2, "0");

export default function EditEventScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const isEdit = !!id;
  const { session, loading: profileLoading, isOrganization } = useProfile();

  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [venue, setVenue] = useState("");
  const [city, setCity] = useState("");
  const [category, setCategory] = useState("Glasba");
  const [image, setImage] = useState("");
  const [link, setLink] = useState("");

  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id || !session) return;

    const getEvent = async () => {
      const { data, error } = await supabase
        .from("events")
        .select()
        .eq("event_id", id)
        .eq("createdBy", session.user.id)
        .single();

      if (error || !data) {
        setError("Dogodka ni mogoče naložiti.");
      } else {
        const raw = data as RawEvent;
        const d = ljubljanaParts(raw.event_date);
        setTitle(raw.event_name);
        setDate(`${d.year}-${pad(d.month + 1)}-${pad(d.day)}`);
        setTime(`${pad(d.hour)}:${pad(d.minute)}`);
        setVenue(raw.event_venue ?? "");
        setCity(raw.city ?? "");
        setCategory(raw.category);
        setImage(raw.event_image_url ?? "");
        setLink(raw.event_link ?? "");
      }
      setLoading(false);
    };

    getEvent();
  }, [id, session]);

  const goBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/my-events");
  };

  const save = async () => {
    setError(null);

    if (!title.trim() || !city.trim()) {
      setError("Naslov in mesto sta obvezna.");
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^\d{2}:\d{2}$/.test(time)) {
      setError("Datum vpiši kot LLLL-MM-DD, uro pa kot HH:MM.");
      return;
    }

    const eventDate = ljubljanaToISO(date, time);
    if (Number.isNaN(new Date(eventDate).getTime())) {
      setError("Datum ali ura ni veljavna.");
      return;
    }

    const payload = {
      event_name: title.trim(),
      event_date: eventDate,
      event_venue: venue.trim() || null,
      city: city.trim(),
      category,
      event_image_url: image.trim() || null,
      event_link: link.trim() || null,
    };

    setSaving(true);
    const { error } = isEdit
      ? await supabase.from("events").update(payload).eq("event_id", id)
      : await supabase.from("events").insert(payload);
    setSaving(false);

    if (error) {
      setError(error.message);
      return;
    }
    goBack();
  };

  if (!profileLoading && !isOrganization) {
    return <Redirect href="/profile" />;
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <View style={styles.header}>
        <Pressable
          onPress={goBack}
          style={styles.iconButton}
          accessibilityRole="button"
          accessibilityLabel="Nazaj"
          hitSlop={10}
        >
          <ArrowLeft size={26} color="#050505" strokeWidth={2.5} />
        </Pressable>
        <Text style={styles.headerTitle}>
          {isEdit ? "Uredi dogodek" : "Nov dogodek"}
        </Text>
        <View style={styles.headerSpacer} />
      </View>

      {profileLoading || loading ? (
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
            <Field label="Naslov *" value={title} onChangeText={setTitle} />

            <View style={styles.fieldRow}>
              <View style={{ flex: 1 }}>
                <Field
                  label="Datum *"
                  value={date}
                  onChangeText={setDate}
                  placeholder="2027-01-28"
                  keyboardType="numbers-and-punctuation"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Field
                  label="Ura *"
                  value={time}
                  onChangeText={setTime}
                  placeholder="20:00"
                  keyboardType="numbers-and-punctuation"
                />
              </View>
            </View>

            <Field label="Prizorišče" value={venue} onChangeText={setVenue} />
            <Field label="Mesto *" value={city} onChangeText={setCity} />

            <Text style={styles.label}>Kategorija</Text>
            <View style={styles.chips}>
              {EVENT_CATEGORIES.map((c) => {
                const selected = category === c;
                return (
                  <Pressable
                    key={c}
                    onPress={() => setCategory(c)}
                    style={[styles.chip, selected && styles.chipSelected]}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                      {c}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Field
              label="URL slike"
              value={image}
              onChangeText={setImage}
              placeholder="https://..."
              autoCapitalize="none"
              keyboardType="url"
            />
            <Field
              label="Povezava do dogodka"
              value={link}
              onChangeText={setLink}
              placeholder="https://..."
              autoCapitalize="none"
              keyboardType="url"
            />

            {error && <Text style={styles.errorText}>{error}</Text>}

            <Pressable
              style={[styles.primaryButton, saving && styles.buttonDisabled]}
              onPress={save}
              disabled={saving}
            >
              {saving ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {isEdit ? "Shrani spremembe" : "Dodaj dogodek"}
                </Text>
              )}
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}

function Field({
  label,
  ...props
}: { label: string } & React.ComponentProps<typeof TextInput>) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput placeholderTextColor="#999" style={styles.input} {...props} />
    </View>
  );
}

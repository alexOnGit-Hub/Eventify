import { router, type Href } from "expo-router";
import {
    CalendarPlus,
    ListChecks,
    LogIn,
    LogOut,
    Menu,
    UserRound,
} from "lucide-react-native";
import React, { useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { styles } from "../styles/userMenu.styles";
import { supabase } from "../utils/supabase";
import { useProfile } from "../utils/useProfile";

const ROLE_LABELS = {
  student: "Študent",
  organizacija: "Organizacija",
} as const;

export function UserMenu() {
  const { session, profile, isOrganization } = useProfile();
  const [open, setOpen] = useState(false);

  const go = (href: Href) => {
    setOpen(false);
    router.push(href);
  };

  const signOut = async () => {
    setOpen(false);
    const { error } = await supabase.auth.signOut();
    if (error) console.error("Error signing out:", error.message);
  };

  return (
    <>
      <Pressable
        onPress={() => setOpen(true)}
        style={styles.menuButton}
        accessibilityRole="button"
        accessibilityLabel="Meni"
        hitSlop={8}
      >
        <Menu size={24} color="#050505" strokeWidth={2.5} />
      </Pressable>

      <Modal
        visible={open}
        transparent
        animationType="fade"
        onRequestClose={() => setOpen(false)}
      >
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <SafeAreaView edges={["top"]}>
            <Pressable style={styles.card} onPress={() => {}}>
              {session ? (
                <>
                  <View style={styles.userHeader}>
                    <Text style={styles.username} numberOfLines={1}>
                      {profile ? `@${profile.username}` : session.user.email}
                    </Text>
                    {profile && (
                      <Text style={styles.role}>
                        {ROLE_LABELS[profile.role]}
                      </Text>
                    )}
                  </View>

                  <MenuItem
                    Icon={UserRound}
                    label="Moj račun"
                    onPress={() => go("/profile")}
                  />

                  {isOrganization && (
                    <>
                      <View style={styles.divider} />
                      <Text style={styles.sectionLabel}>Organizacija</Text>
                      <MenuItem
                        Icon={CalendarPlus}
                        label="Dodaj dogodek"
                        onPress={() => go("/my-events/edit")}
                      />
                      <MenuItem
                        Icon={ListChecks}
                        label="Moji dogodki"
                        onPress={() => go("/my-events")}
                      />
                    </>
                  )}

                  <View style={styles.divider} />
                  <MenuItem
                    Icon={LogOut}
                    label="Odjava"
                    onPress={signOut}
                    danger
                  />
                </>
              ) : (
                <MenuItem
                  Icon={LogIn}
                  label="Prijava / registracija"
                  onPress={() => go("/profile")}
                />
              )}
            </Pressable>
          </SafeAreaView>
        </Pressable>
      </Modal>
    </>
  );
}

function MenuItem({
  Icon,
  label,
  onPress,
  danger,
}: {
  Icon: React.ComponentType<{ size?: number; color?: string }>;
  label: string;
  onPress: () => void;
  danger?: boolean;
}) {
  return (
    <Pressable onPress={onPress} style={styles.item} accessibilityRole="button">
      <Icon size={22} color={danger ? "#c0262d" : "#050505"} />
      <Text style={[styles.itemText, danger && styles.itemTextDanger]}>
        {label}
      </Text>
    </Pressable>
  );
}

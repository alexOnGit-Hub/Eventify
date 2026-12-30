import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { supabase } from "./supabase";

export type Role = "student" | "organizacija";

export type Profile = {
  id: string;
  username: string;
  role: Role;
};

export function useProfile() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async (newSession: Session | null) => {
      setSession(newSession);

      if (!newSession) {
        setProfile(null);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("profiles")
        .select("id, username, role")
        .eq("id", newSession.user.id)
        .single();

      if (error) console.error("Error fetching profile:", error.message);
      setProfile(error ? null : (data as Profile));
      setLoading(false);
    };

    supabase.auth.getSession().then(({ data }) => load(data.session));

    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setTimeout(() => load(newSession), 0);
    });

    return () => data.subscription.unsubscribe();
  }, []);

  return {
    session,
    profile,
    loading,
    isOrganization: profile?.role === "organizacija",
  };
}

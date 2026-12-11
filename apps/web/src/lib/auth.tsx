"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { supabase } from "./supabase";

const JAVA_API_URL = (process.env.NEXT_PUBLIC_JAVA_API_URL || "http://localhost:8080").replace(/\/+$/, "");
const PENDING_CHAMBER_STORAGE_KEY = "nothighor_pending_chamber";

export interface AuthUser {
  id: string;
  email: string;
  full_name: string;
  full_name_bn?: string | null;
  preferred_locale?: string;
}

export interface AuthOrg {
  id: string;
  name: string;
  name_bn?: string | null;
  slug: string;
}

export interface RegisterResult {
  confirmationRequired: boolean;
  message?: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  organization: AuthOrg | null;
  role: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (payload: {
    email: string;
    password: string;
    full_name: string;
    chamber_name: string;
    district?: string;
  }) => Promise<RegisterResult>;
  createChamber: (chamberName: string, district?: string) => Promise<void>;
  acceptInvite: (payload: {
    email: string;
    password: string;
    full_name: string;
    token: string;
  }) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  organization: null,
  role: null,
  loading: true,
  login: async () => {},
  register: async () => ({ confirmationRequired: false }),
  createChamber: async () => {},
  acceptInvite: async () => {},
  logout: async () => {},
  refreshSession: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [organization, setOrganization] = useState<AuthOrg | null>(null);
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const inFlightHydrationRef = useRef<Promise<void> | null>(null);

  const readPendingChamber = () => {
    if (typeof window === "undefined") return null;
    try {
      const raw = localStorage.getItem(PENDING_CHAMBER_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as { chamberName?: string; district?: string }) : null;
    } catch {
      return null;
    }
  };

  const clearPendingChamber = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem(PENDING_CHAMBER_STORAGE_KEY);
    }
  };

  const runHydrate = useCallback(async () => {
    try {
      const {
        data: { user: supaUser },
      } = await supabase.auth.getUser();
      if (!supaUser) {
        setUser(null);
        setOrganization(null);
        setRole(null);
        localStorage.removeItem("nothighor_org_id");
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("id, email, full_name, full_name_bn, preferred_locale")
        .eq("id", supaUser.id)
        .maybeSingle();

      setUser({
        id: supaUser.id,
        email: profile?.email || supaUser.email || "",
        full_name:
          profile?.full_name ||
          (supaUser.user_metadata?.full_name as string) ||
          supaUser.email?.split("@")[0] ||
          "User",
        full_name_bn: profile?.full_name_bn || null,
        preferred_locale: profile?.preferred_locale || "bn",
      });

      const fetchActiveMemberships = () =>
        supabase
          .from("memberships")
          .select("organization_id, role, status, organizations(id, name, name_bn, slug)")
          .eq("user_id", supaUser.id)
          .eq("status", "ACTIVE")
          .order("joined_at", { ascending: true });

      let { data: memberships } = await fetchActiveMemberships();

      // Auto-provision chamber saved during pre-confirmation registration
      if (!memberships || memberships.length === 0) {
        const pendingLocal = readPendingChamber();
        const pendingChamberName =
          (supaUser.user_metadata?.pending_chamber_name as string | undefined) ||
          pendingLocal?.chamberName;
        const pendingDistrict =
          (supaUser.user_metadata?.pending_district as string | undefined) ||
          pendingLocal?.district ||
          "Dhaka";

        if (pendingChamberName) {
          const { error: rpcErr } = await supabase.rpc("create_chamber_for_user", {
            p_name: pendingChamberName.trim(),
            p_district: pendingDistrict.trim() || "Dhaka",
          });
          if (!rpcErr) {
            clearPendingChamber();
            const retry = await fetchActiveMemberships();
            memberships = retry.data;
          }
        }
      }

      const savedOrgId = typeof window !== "undefined" ? localStorage.getItem("nothighor_org_id") : null;
      const active =
        memberships?.find((m: any) => m.organization_id === savedOrgId) || memberships?.[0];

      if (active && active.organizations) {
        const orgRow: any = Array.isArray(active.organizations)
          ? active.organizations[0]
          : active.organizations;
        setOrganization({
          id: orgRow.id,
          name: orgRow.name,
          name_bn: orgRow.name_bn,
          slug: orgRow.slug,
        });
        setRole(active.role);
        localStorage.setItem("nothighor_org_id", orgRow.id);
      } else {
        setOrganization(null);
        setRole(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  const hydrateUser = useCallback(() => {
    if (inFlightHydrationRef.current) {
      return inFlightHydrationRef.current;
    }
    const task = runHydrate().finally(() => {
      inFlightHydrationRef.current = null;
    });
    inFlightHydrationRef.current = task;
    return task;
  }, [runHydrate]);

  useEffect(() => {
    hydrateUser();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" || event === "TOKEN_REFRESHED" || event === "USER_UPDATED") {
        if (session?.user) {
          hydrateUser();
        }
      } else if (event === "SIGNED_OUT") {
        setUser(null);
        setOrganization(null);
        setRole(null);
        setLoading(false);
      }
    });
    return () => subscription.unsubscribe();
  }, [hydrateUser]);

  const tryJavaBackend = async (path: string, body: Record<string, unknown>) => {
    const res = await fetch(`${JAVA_API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    return { res, json };
  };

  const login = async (email: string, password: string) => {
    const normalizedEmail = email.trim().toLowerCase();
    const pending = readPendingChamber();

    try {
      const { res, json } = await tryJavaBackend("/api/v1/auth/login", {
        email: normalizedEmail,
        password,
        chamberName: pending?.chamberName || "",
        district: pending?.district || "Dhaka",
      });

      if (!res.ok) {
        throw new Error(json.message || json.error || "Sign in failed.");
      }

      if (json.accessToken && json.refreshToken) {
        const { error: sessionErr } = await supabase.auth.setSession({
          access_token: json.accessToken,
          refresh_token: json.refreshToken,
        });
        if (sessionErr) throw new Error(sessionErr.message);
      }
      await hydrateUser();
      return;
    } catch (err: unknown) {
      // Only fall back directly to Supabase if the Java API server is unreachable (network TypeError).
      if (!(err instanceof TypeError)) {
        throw err;
      }
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password,
    });
    if (error) throw new Error(error.message);
    await hydrateUser();
  };

  const register = async (payload: {
    email: string;
    password: string;
    full_name: string;
    chamber_name: string;
    district?: string;
  }): Promise<RegisterResult> => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const cleanFullName = payload.full_name.trim();
    const cleanChamber = payload.chamber_name.trim();
    const cleanDistrict = (payload.district || "Dhaka").trim() || "Dhaka";

    if (typeof window !== "undefined") {
      localStorage.setItem(
        PENDING_CHAMBER_STORAGE_KEY,
        JSON.stringify({ chamberName: cleanChamber, district: cleanDistrict })
      );
    }

    try {
      const { res, json } = await tryJavaBackend("/api/v1/auth/register", {
        email: normalizedEmail,
        password: payload.password,
        fullName: cleanFullName,
        chamberName: cleanChamber,
        district: cleanDistrict,
      });

      if (!res.ok) {
        throw new Error(json.message || json.error || "Registration failed.");
      }

      if (json.confirmationRequired) {
        return {
          confirmationRequired: true,
          message:
            json.message ||
            "Account created! Please check your email inbox to confirm your address before signing in.",
        };
      }

      if (json.accessToken && json.refreshToken) {
        const { error: sessionErr } = await supabase.auth.setSession({
          access_token: json.accessToken,
          refresh_token: json.refreshToken,
        });
        if (sessionErr) throw new Error(sessionErr.message);
        clearPendingChamber();
        await hydrateUser();
      }
      return { confirmationRequired: false };
    } catch (err: unknown) {
      if (!(err instanceof TypeError)) {
        throw err;
      }
    }

    // Fallback when Java API is offline: call the Supabase chamber-signup Edge Function directly
    const { data: fnData, error: fnErr } = await supabase.functions.invoke("chamber-signup", {
      body: {
        mode: "register",
        email: normalizedEmail,
        password: payload.password,
        full_name: cleanFullName,
        chamber_name: cleanChamber,
        district: cleanDistrict,
      },
    });
    if (fnErr) {
      throw new Error(fnErr.message || "Registration failed.");
    }
    if (fnData?.error) {
      throw new Error(fnData.message || fnData.error || "Registration failed.");
    }
    if (fnData?.accessToken && fnData?.refreshToken) {
      const { error: sessionErr } = await supabase.auth.setSession({
        access_token: fnData.accessToken,
        refresh_token: fnData.refreshToken,
      });
      if (sessionErr) throw new Error(sessionErr.message);
      clearPendingChamber();
      await hydrateUser();
      return { confirmationRequired: false };
    }
    return {
      confirmationRequired: Boolean(fnData?.confirmationRequired),
      message: fnData?.message,
    };
  };

  const createChamber = async (chamberName: string, district?: string) => {
    const { error: rpcErr } = await supabase.rpc("create_chamber_for_user", {
      p_name: chamberName.trim(),
      p_district: (district || "Dhaka").trim() || "Dhaka",
    });
    if (rpcErr) throw new Error(rpcErr.message);
    clearPendingChamber();
    await hydrateUser();
  };

  const acceptInvite = async (payload: {
    email: string;
    password: string;
    full_name: string;
    token: string;
  }) => {
    const normalizedEmail = payload.email.trim().toLowerCase();
    const cleanFullName = payload.full_name.trim();
    const cleanToken = payload.token.trim();

    try {
      const { res, json } = await tryJavaBackend("/api/v1/auth/accept-invite", {
        email: normalizedEmail,
        password: payload.password,
        fullName: cleanFullName,
        token: cleanToken,
      });
      if (!res.ok) {
        throw new Error(json.message || json.error || "Failed to accept invitation.");
      }
      if (json.accessToken && json.refreshToken) {
        const { error: sessionErr } = await supabase.auth.setSession({
          access_token: json.accessToken,
          refresh_token: json.refreshToken,
        });
        if (sessionErr) throw new Error(sessionErr.message);
      }
      await hydrateUser();
      return;
    } catch (err: unknown) {
      if (!(err instanceof TypeError)) {
        throw err;
      }
    }

    const { data: fnData, error: fnErr } = await supabase.functions.invoke("chamber-signup", {
      body: {
        mode: "accept_invite",
        email: normalizedEmail,
        password: payload.password,
        full_name: cleanFullName,
        token: cleanToken,
      },
    });
    if (fnErr) throw new Error(fnErr.message);
    if (fnData?.error) throw new Error(fnData.message || fnData.error);
    if (fnData?.accessToken && fnData?.refreshToken) {
      const { error: sessionErr } = await supabase.auth.setSession({
        access_token: fnData.accessToken,
        refresh_token: fnData.refreshToken,
      });
      if (sessionErr) throw new Error(sessionErr.message);
    }
    await hydrateUser();
  };

  const logout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem("nothighor_org_id");
    setUser(null);
    setOrganization(null);
    setRole(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        organization,
        role,
        loading,
        login,
        register,
        createChamber,
        acceptInvite,
        logout,
        refreshSession: hydrateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}

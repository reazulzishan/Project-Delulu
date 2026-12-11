"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Cpu, FileCheck2, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/components/Toast";
import { LanguageSwitchPill, NothighorLogoMark } from "@/components/reference/primitives";

type AuthMode = "login" | "register" | "invite" | "reset";

export default function LoginPage() {
  const { user, loading, login, register, acceptInvite } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      router.replace("/dashboard");
    }
  }, [loading, user, router]);

  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [chamberName, setChamberName] = useState("");
  const [district, setDistrict] = useState("Dhaka");
  const [inviteToken, setInviteToken] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === "login") {
        await login(email, password);
        toast("Signed in to your chamber workspace.");
        router.replace("/dashboard");
      } else if (mode === "register") {
        const res = await register({ email, password, full_name: fullName, chamber_name: chamberName, district });
        if (res.confirmationRequired) {
          setNotice(
            res.message ||
              "Account created! Check your email inbox to confirm your address, then sign in here."
          );
          toast("Account created — please confirm your email before signing in.", "info");
          setMode("login");
        } else {
          toast("Chamber created! Welcome to Nothighor.");
          router.replace("/dashboard");
        }
      } else if (mode === "invite") {
        await acceptInvite({ email, password, full_name: fullName, token: inviteToken });
        toast("Invitation accepted! Welcome to your Chamber.");
        router.replace("/dashboard");
      } else if (mode === "reset") {
        await apiFetch("/auth/password-reset/request", {
          method: "POST",
          body: JSON.stringify({ email }),
        });
        setNotice("If an account exists for that email, Supabase has sent a password reset link.");
        toast("Password reset link sent.", "info");
        setMode("login");
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Operation failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-surface text-fg">
      {/* Left Olive-Ink Dark Showcase (.panel-dark) */}
      <div className="panel-dark hidden lg:flex lg:col-span-6 xl:col-span-7 bg-canvas p-12 flex-col justify-between relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-96"
          style={{
            background: "radial-gradient(64% 110% at 20% 0%, rgb(205 244 71 / 0.14), transparent 64%)",
          }}
        />

        <div className="relative z-10 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-full bg-lime text-[#11140d]">
              <NothighorLogoMark monochrome className="size-6 text-[#11140d]" />
            </span>
            <div>
              <div className="display text-xl leading-none">
                Nothi<span className="text-accent">ghor</span>
              </div>
              <div className="text-xs text-fg-muted mt-1">নথিঘর — আইনি কাজের বুদ্ধিমান অপারেটিং সিস্টেম</div>
            </div>
          </Link>
        </div>

        <div className="relative z-10 max-w-xl space-y-6">
          <p className="eyebrow eyebrow-tick text-fg-muted">BUILT FOR BANGLADESH CHAMBERS</p>
          <h1 className="display text-4xl xl:text-5xl leading-tight">
            Every case, every document — one intelligent chamber workspace.
          </h1>
          <p className="text-sm text-fg-muted leading-relaxed">
            Built for Advocates, Muhuris (মুহুরি), and Chamber Admins across District Judge Courts,
            CMM Courts, and the High Court Division — powered by our 4-pillar Java OOP backend
            engine, PostgreSQL RLS tenant isolation, and Bangla Legal Document Intelligence.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            {[
              {
                icon: FileCheck2,
                title: "11-Table LDMS Vault",
                desc: "Private UUID keys, SHA-256 checksums, Advocate verification & expiring signed links.",
              },
              {
                icon: Sparkles,
                title: "Bangla & English BLDI",
                desc: "Bilingual OCR, page-cited entity extraction & human-in-the-loop case sync.",
              },
              {
                icon: Cpu,
                title: "4-Pillar Java OOP Engine",
                desc: "Encapsulation, Abstraction, Inheritance & Polymorphism across roles and documents.",
              },
              {
                icon: Lock,
                title: "Strict RLS & Audit Logs",
                desc: "Multi-tenant PostgreSQL isolation + append-only immutable chamber activity feed.",
              },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="p-4 rounded-2xl bg-surface border border-line">
                  <Icon className="size-4 text-accent mb-2" />
                  <div className="display-sm text-sm text-fg">{f.title}</div>
                  <div className="text-xs text-fg-muted mt-1 leading-relaxed">{f.desc}</div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 cite text-fg-muted flex items-center justify-between">
          <span>Dhaka · Chattogram · Sylhet · Rajshahi</span>
          <span className="inline-flex items-center gap-1.5 text-accent">
            <ShieldCheck className="size-3.5" /> Java OOP + PostgreSQL RLS
          </span>
        </div>
      </div>

      {/* Right Auth Card */}
      <div className="lg:col-span-6 xl:col-span-5 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="flex items-center justify-between">
            <Link href="/" className="inline-flex items-center gap-2.5 lg:invisible">
              <NothighorLogoMark className="size-6" />
              <span className="display text-lg">
                Nothi<span className="text-accent">ghor</span>
              </span>
            </Link>
            <LanguageSwitchPill />
          </div>

          <div className="r-card border border-line bg-canvas card-raise p-7 sm:p-8 space-y-5">
            <div>
              <p className="eyebrow eyebrow-tick text-fg-muted">CHAMBER ACCESS</p>
              <h2 className="display text-2xl mt-2 text-fg">
                {mode === "login"
                  ? "Sign in to your Chamber"
                  : mode === "register"
                  ? "Register a New Law Chamber"
                  : mode === "invite"
                  ? "Accept Chamber Invitation"
                  : "Reset Account Password"}
              </h2>
              <p className="text-xs text-fg-muted mt-1.5 leading-relaxed">
                {mode === "login"
                  ? "Enter your chamber email and password to access live cases and LDMS records."
                  : mode === "register"
                  ? "Provision an isolated multi-tenant chamber workspace in seconds."
                  : mode === "invite"
                  ? "Paste the invitation token shared by your Chamber Admin."
                  : "Send a password reset link to your registered chamber email."}
              </p>
            </div>

            <div className="grid grid-cols-3 rounded-full border border-line-2 bg-surface p-1 text-xs font-medium">
              {[
                { id: "login", label: "Sign In" },
                { id: "register", label: "New Chamber" },
                { id: "invite", label: "Join Invite" },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setMode(t.id as AuthMode);
                    setError(null);
                    setNotice(null);
                  }}
                  className={`py-2 rounded-full transition ${
                    mode === t.id ? "bg-lime text-[#11140d] font-semibold" : "text-fg-muted hover:text-fg"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-flag/10 border border-flag/30 text-xs text-flag font-medium">
                {error}
              </div>
            )}

            {notice && (
              <div className="p-3 rounded-xl bg-lime/25 border border-lime-dim/40 text-xs text-fg font-medium">
                {notice}
              </div>
            )}

            {mode === "login" && (
              <div className="rounded-2xl border border-line-2 bg-surface p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="cite text-[10px] uppercase tracking-wider text-fg-muted">
                    Quick Demo Role Access (Akter &amp; Rahman Chambers)
                  </span>
                  <span className="cite text-[10px] text-accent">1-click autofill</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {[
                    { label: "Admin", mail: "admin@nothighor.bd" },
                    { label: "Advocate", mail: "advocate@nothighor.bd" },
                    { label: "Muhuri", mail: "muhuri@nothighor.bd" },
                    { label: "Client", mail: "client@nothighor.bd" },
                  ].map((demo) => (
                    <button
                      key={demo.label}
                      type="button"
                      onClick={() => {
                        setEmail(demo.mail);
                        setPassword("Nothighor@2026");
                        setError(null);
                        setNotice(null);
                      }}
                      className={`rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition ${
                        email === demo.mail
                          ? "border-accent bg-lime/35 text-fg"
                          : "border-line-2 bg-canvas text-fg-muted hover:text-fg"
                      }`}
                    >
                      {demo.label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {(mode === "register" || mode === "invite") && (
                <div>
                  <label className="label-text">Full Name</label>
                  <input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Advocate Farhana Akter"
                    className="input-field"
                  />
                </div>
              )}

              {mode === "register" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="label-text">Chamber Name</label>
                    <input
                      required
                      value={chamberName}
                      onChange={(e) => setChamberName(e.target.value)}
                      placeholder="Akter Law Chambers"
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="label-text">District / Bar</label>
                    <input
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="Dhaka"
                      className="input-field"
                    />
                  </div>
                </div>
              )}

              {mode === "invite" && (
                <div>
                  <label className="label-text">Invitation Token</label>
                  <input
                    required
                    value={inviteToken}
                    onChange={(e) => setInviteToken(e.target.value)}
                    placeholder="Paste invite token from Chamber Admin..."
                    className="input-field cite"
                  />
                </div>
              )}

              <div>
                <label className="label-text">Work Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="advocate@yourchamber.bd"
                  className="input-field"
                />
              </div>

              {mode !== "reset" && (
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-fg">Password</label>
                    {mode === "login" && (
                      <button
                        type="button"
                        onClick={() => {
                          setMode("reset");
                          setError(null);
                          setNotice(null);
                        }}
                        className="text-[11px] font-semibold text-accent hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="input-field"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={busy}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-lime px-6 text-sm font-semibold text-[#11140d] transition hover:-translate-y-px hover:bg-lime-dim disabled:opacity-50"
              >
                {busy
                  ? "Processing..."
                  : mode === "login"
                  ? "Sign In to Workspace"
                  : mode === "register"
                  ? "Create Isolated Chamber"
                  : mode === "invite"
                  ? "Accept Invite & Join"
                  : "Send Reset Link"}
                <ArrowRight className="size-4" />
              </button>
            </form>

            {mode === "reset" && (
              <button
                type="button"
                onClick={() => setMode("login")}
                className="w-full text-center text-xs font-semibold text-fg-muted hover:text-fg"
              >
                Back to Sign In
              </button>
            )}
          </div>

          <div className="text-center text-[11px] text-fg-muted flex items-center justify-center gap-1.5">
            <CheckCircle2 className="size-3.5 text-accent" />
            Live Java OOP Backend + Supabase PostgreSQL 17 RLS &amp; Private LDMS Storage
          </div>
        </div>
      </div>
    </div>
  );
}

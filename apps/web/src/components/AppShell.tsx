"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Bell,
  Briefcase,
  CalendarDays,
  Check,
  Cpu,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import { LanguageSwitchPill, NothighorLogoMark } from "@/components/reference/primitives";

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, organization, role, loading, logout } = useAuth();
  const { locale, t } = useI18n();
  const pathname = usePathname();
  const router = useRouter();
  const qc = useQueryClient();

  const [quickQuery, setQuickQuery] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [javaHealth, setJavaHealth] = useState<{ status: string; oopPillars?: number } | null>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    let active = true;
    const javaBase = (process.env.NEXT_PUBLIC_JAVA_API_URL || "http://localhost:8080").replace(/\/+$/, "");
    fetch(`${javaBase}/api/v1/health`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (active && d) setJavaHealth(d);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const { data: notifications = [] } = useQuery({
    queryKey: ["notifications", user?.id, organization?.id],
    queryFn: () => apiFetch("/notifications"),
    enabled: !!user && !!organization,
    refetchInterval: 30_000,
  });

  const markReadMut = useMutation({
    mutationFn: (id: string) => apiFetch(`/notifications/${id}/read`, { method: "PATCH" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["notifications"] }),
  });

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface text-fg">
        <div className="flex items-center gap-3 text-fg-muted text-sm font-medium">
          <NothighorLogoMark className="size-5 animate-pulse" />
          Initializing Nothighor Workspace...
        </div>
      </div>
    );
  }

  const unreadCount = notifications.filter((n: { is_read?: boolean }) => !n.is_read).length;

  const navItems =
    role === "CLIENT"
      ? [
          { href: "/dashboard", label: t("dashboard"), icon: LayoutDashboard },
          { href: "/cases", label: t("cases"), icon: Briefcase },
          { href: "/documents", label: t("documents"), icon: FileText },
        ]
      : [
          { href: "/dashboard", label: t("dashboard"), icon: LayoutDashboard },
          { href: "/cause-list", label: t("causeList"), icon: CalendarDays },
          { href: "/cases", label: t("cases"), icon: Briefcase },
          { href: "/clients", label: t("clients"), icon: Users },
          { href: "/documents", label: t("documents"), icon: FileText },
          { href: "/ai-search", label: t("aiSearch"), icon: Sparkles },
          { href: "/settings", label: t("settings"), icon: Settings },
        ];

  const initials = user.full_name
    .split(" ")
    .slice(0, 2)
    .map((s) => s[0])
    .join("")
    .toUpperCase();

  return (
    <div className="min-h-screen flex bg-surface text-fg">
      {/* Olive-Ink Dark Sidebar (.panel-dark) */}
      <aside className="panel-dark hidden lg:flex lg:w-64 flex-col bg-canvas border-r border-line shrink-0 sticky top-0 h-screen">
        <div className="px-5 py-5 border-b border-line flex items-center gap-3">
          <Link href="/" className="grid size-9 place-items-center rounded-full bg-lime text-[#11140d] shrink-0">
            <NothighorLogoMark monochrome className="size-5 text-[#11140d]" />
          </Link>
          <div className="min-w-0">
            <div className="display text-base leading-none text-fg flex items-center gap-2">
              <span>
                Nothi<span className="text-accent">ghor</span>
              </span>
              <span className="cite rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 text-[10px] text-accent">
                PRO
              </span>
            </div>
            <div className="text-xs text-fg-muted truncate mt-1">
              {locale === "bn" && organization?.name_bn ? organization.name_bn : organization?.name}
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition ${
                  active
                    ? "bg-surface-2 text-fg"
                    : "text-fg-muted hover:bg-surface hover:text-fg"
                }`}
              >
                {active ? (
                  <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-lime" />
                ) : null}
                <Icon className={`size-4 shrink-0 ${active ? "text-accent" : "text-fg-muted group-hover:text-fg"}`} />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-line space-y-3 bg-surface/60">
          {javaHealth ? (
            <div className="cite flex items-center gap-1.5 rounded-lg border border-line-2 bg-surface-2 px-2.5 py-1.5 text-[11px] text-accent">
              <Cpu className="size-3.5 shrink-0" />
              <span className="truncate">Java OOP API · {javaHealth.status}</span>
            </div>
          ) : null}
          <div className="flex items-center gap-3 px-1">
            <div className="size-9 rounded-full bg-lime text-[#11140d] flex items-center justify-center text-xs font-bold shrink-0">
              {initials}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-fg truncate">{user.full_name}</div>
              <div className="cite text-[10px] text-accent uppercase flex items-center gap-1 mt-0.5">
                <ShieldCheck className="size-3" /> {role}
              </div>
            </div>
          </div>
          <button
            onClick={() => {
              logout();
              router.replace("/login");
            }}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-full border border-line-2 bg-surface hover:bg-surface-2 text-xs font-medium text-fg transition"
          >
            <LogOut className="size-3.5" />
            {t("signOut")}
          </button>
        </div>
      </aside>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-canvas/85 backdrop-blur-xl border-b border-line px-4 lg:px-8 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3 flex-1 max-w-xl">
            <Link href="/" className="lg:hidden shrink-0">
              <NothighorLogoMark className="size-5" />
            </Link>
            {role !== "CLIENT" ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (quickQuery.trim()) {
                    router.push(`/ai-search?q=${encodeURIComponent(quickQuery.trim())}`);
                  }
                }}
                className="relative flex-1 hidden sm:block"
              >
                <Search className="size-4 text-fg-muted absolute left-3.5 top-2.5" />
                <input
                  value={quickQuery}
                  onChange={(e) => setQuickQuery(e.target.value)}
                  placeholder={t("searchPlaceholder")}
                  className="w-full pl-10 pr-4 py-2 text-xs bg-surface hover:bg-surface-2/70 focus:bg-canvas border border-line-2 focus:border-accent rounded-full focus:outline-none transition"
                />
              </form>
            ) : (
              <span className="display-sm text-sm text-fg truncate">
                {organization?.name} · Client Portal
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <LanguageSwitchPill />

            <div className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative grid size-9 place-items-center rounded-full border border-line-2 bg-canvas hover:bg-surface text-fg transition"
                aria-label="Notifications"
              >
                <Bell className="size-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-lime text-[#11140d] text-[10px] font-bold flex items-center justify-center ring-1 ring-[#11140d]/15">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-canvas rounded-2xl border border-line card-raise z-50 overflow-hidden">
                  <div className="px-4 py-3 border-b border-line flex items-center justify-between bg-surface">
                    <span className="display-sm text-xs text-fg">
                      Notifications ({unreadCount} unread)
                    </span>
                    <button
                      onClick={() => setNotifOpen(false)}
                      className="cite text-fg-muted hover:text-fg"
                    >
                      Close
                    </button>
                  </div>
                  <div className="max-h-96 overflow-y-auto divide-y divide-line">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-xs text-fg-muted">
                        You&apos;re all caught up. No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n: { id: string; is_read?: boolean; title: string; body: string; category: string; created_at: string }) => (
                        <div
                          key={n.id}
                          className={`p-3.5 text-xs flex items-start justify-between gap-2.5 ${
                            n.is_read ? "bg-canvas" : "bg-[#f4fbda]/55"
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-semibold text-fg">{n.title}</div>
                            <div className="text-fg-muted mt-0.5 leading-relaxed">{n.body}</div>
                            <div className="cite text-[10px] text-fg-muted mt-1">
                              {n.category} · {new Date(n.created_at).toLocaleString()}
                            </div>
                          </div>
                          {!n.is_read && (
                            <button
                              onClick={() => markReadMut.mutate(n.id)}
                              title="Mark as read"
                              className="p-1.5 rounded-full bg-lime text-[#11140d] hover:bg-lime-dim shrink-0"
                            >
                              <Check className="size-3.5" />
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="lg:hidden grid size-9 place-items-center rounded-full border border-line-2 bg-canvas hover:bg-surface text-fg transition"
              aria-label={mobileMenuOpen ? "Close workspace menu" : "Open workspace menu"}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="size-4" /> : <Menu className="size-4" />}
            </button>
          </div>
        </header>

        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-line bg-canvas px-4 py-4 space-y-3 z-20">
            <div className="grid grid-cols-2 gap-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition ${
                      active ? "bg-lime text-[#11140d] font-semibold" : "bg-surface text-fg hover:bg-surface-2"
                    }`}
                  >
                    <Icon className="size-3.5 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-line">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-fg truncate">{user.full_name}</div>
                <div className="cite text-[10px] text-fg-muted uppercase">{organization?.name || "No Chamber"} · {role || "USER"}</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  logout();
                  router.replace("/login");
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-line-2 bg-surface hover:bg-surface-2 text-xs font-semibold text-fg"
              >
                <LogOut className="size-3.5" />
                {t("signOut")}
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 lg:p-8 pb-24 lg:pb-10 max-w-[1400px] w-full mx-auto">
          {children}
        </main>

        <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-canvas/95 backdrop-blur border-t border-line flex justify-around py-2 z-30">
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            const active = item.href === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 text-[10px] font-semibold ${
                  active ? "text-accent" : "text-fg-muted"
                }`}
              >
                <Icon className="size-4" />
                <span>{item.label.split(" ")[0]}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

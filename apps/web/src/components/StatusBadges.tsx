"use client";

import React from "react";
import { CheckCircle2, Clock, AlertTriangle, Cpu, ShieldAlert, Archive } from "lucide-react";

export function ProcessingBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    UPLOADED: "bg-surface text-fg-muted border-line-2",
    PROCESSING: "bg-info/8 text-info border-info/30",
    COMPLETED: "bg-accent/8 text-accent border-accent/30",
    FAILED: "bg-flag/8 text-flag border-flag/30",
  };
  return (
    <span
      className={`cite inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] ${
        styles[status] || styles.UPLOADED
      }`}
    >
      <Cpu className="size-3" />
      OCR: {status}
    </span>
  );
}

export function ReviewBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING: "bg-flag/8 text-flag border-flag/30",
    NEEDS_CORRECTION: "bg-flag/15 text-flag border-flag/40",
    VERIFIED: "bg-lime/45 text-[#11140d] border-[#97bd12]",
  };
  return (
    <span
      className={`cite inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
        styles[status] || styles.PENDING
      }`}
    >
      {status === "VERIFIED" ? (
        <CheckCircle2 className="size-3" />
      ) : status === "NEEDS_CORRECTION" ? (
        <AlertTriangle className="size-3" />
      ) : (
        <Clock className="size-3" />
      )}
      {status}
    </span>
  );
}

export function LifecycleBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    DRAFT: "bg-surface text-fg-muted border-line-2",
    ACTIVE: "bg-accent/8 text-accent border-accent/30",
    ARCHIVED: "bg-surface-2 text-fg-muted border-line-2",
  };
  return (
    <span
      className={`cite inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] ${
        styles[status] || styles.ACTIVE
      }`}
    >
      {status === "ARCHIVED" && <Archive className="size-3" />}
      {status}
    </span>
  );
}

export function RestrictedBadge() {
  return (
    <span className="cite inline-flex items-center gap-1 rounded-md bg-[#11140d] px-2 py-0.5 text-[11px] text-[#cdf447]">
      <ShieldAlert className="size-3" /> Restricted
    </span>
  );
}

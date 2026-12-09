"use client";

import { useState } from "react";

export function CopyReference({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }
  return (
    <button type="button" onClick={copy} className="btn btn-outline min-h-11 px-4 text-sm">
      {copied ? "Copied" : "Copy reference"}
      <span className="sr-only" aria-live="polite">{copied ? `Reference ${value} copied` : ""}</span>
    </button>
  );
}

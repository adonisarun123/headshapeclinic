"use client";

export function PrintButton() {
  return (
    <button type="button" className="no-print tap underline" onClick={() => window.print()}>
      Print this page
    </button>
  );
}

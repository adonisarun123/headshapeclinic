"use client";

export function PrintButton() {
  return (
    <button type="button" className="no-print underline" onClick={() => window.print()}>
      Print this page
    </button>
  );
}

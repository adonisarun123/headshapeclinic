/** Small line icons for actions and steps. Decorative: always paired with visible text. */

export type UiIconName = "phone" | "whatsapp" | "video" | "pin" | "form" | "calendar" | "team" | "clipboard" | "arrow" | "clinic" | "info";

const PATHS: Record<UiIconName, string> = {
  phone: "M6.6 3.5h2.6l1.3 3.6-1.9 1.3a10.6 10.6 0 0 0 7 7l1.3-1.9 3.6 1.3v2.6a2 2 0 0 1-2.2 2A16.6 16.6 0 0 1 4.6 5.7a2 2 0 0 1 2-2.2Z",
  whatsapp:
    "M4.5 19.5 5.6 16A8.4 8.4 0 1 1 8.2 18.6Z M9.3 8.6c.3 2.7 2.4 4.9 5.2 5.4l1.1-1.2 1.6.8-.3 1.5c-.2.6-.8 1-1.5.9a7.4 7.4 0 0 1-6.3-6.3c-.1-.7.3-1.3.9-1.5l1.5-.3.8 1.6Z",
  video: "M3.5 7.5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2Z M15.5 10.5 20.5 7.5v9l-5-3",
  pin: "M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
  form: "M6.5 3.5h8l3 3v14h-11Z M14.5 3.5v3h3 M9 11h6 M9 14.5h6 M9 18h3.5",
  calendar: "M4.5 6.5a1.5 1.5 0 0 1 1.5-1.5h12a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5Z M4.5 10h15 M8.5 3v4 M15.5 3v4 M8 13.5h2 M11 13.5h2 M14 13.5h2 M8 16.5h2 M11 16.5h2",
  team: "M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z M3.5 19c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5 M16 11a2.5 2.5 0 1 0 0-5 M17.5 13.8c1.8.6 3 2.4 3 4.7",
  clipboard: "M8.5 5h-2v15.5h11V5h-2 M9 3.5h6V6.5H9Z M9 11l2 2 4-4 M9 16.5h6",
  arrow: "M5 12h14 M13 6l6 6-6 6",
  clinic: "M4 20.5V9l8-5.5L20 9v11.5 M4 20.5h16 M12 9.5v6 M9 12.5h6",
  info: "M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z M12 11v5.5 M12 7.75v.5",
};

export function UiIcon({ name, className }: { name: UiIconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true" focusable="false">
      <path d={PATHS[name]} />
    </svg>
  );
}

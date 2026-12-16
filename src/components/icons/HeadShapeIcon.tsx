/**
 * Head and ear shape diagrams. Each head is drawn from above with the face at the top,
 * the way clinicians sketch skull shapes. A dashed outline shows a typical head for comparison,
 * and the accent stroke marks the feature that gives each shape its name.
 *
 * Colours come from CSS: the outline uses currentColor, the accent uses --hs-accent.
 */

export type HeadShape =
  | "plagiocephaly"
  | "brachycephaly"
  | "sagittal"
  | "metopic"
  | "unicoronal"
  | "bicoronal"
  | "lambdoid"
  | "syndromic"
  | "ear"
  | "helmet"
  | "surgery"
  | "ear-moulding";

type Spec = {
  /** Head or ear outline. */
  outline: string;
  /** The feature that defines the shape. */
  accent?: string;
  /** Small marks: ears, nose, inner ear. */
  detail?: string;
  /** Show the typical head outline behind for comparison. */
  reference?: boolean;
};

const NORMAL = "M32 13 C41 13 47 22 47 33 C47 44 41 53 32 53 C23 53 17 44 17 33 C17 22 23 13 32 13 Z";
const EAR_OUTLINE =
  "M36 9 C25 9 18 18 18 29 C18 36 22 39 23 45 C24 52 28 56 33 56 C38 56 40 51 40 47 C40 42 44 39 45 31 C47 18 44 9 36 9 Z";
const EAR_INNER = "M33 19 C28 19 25 24 26 29 C27 34 31 34 31 38 C31 42 29 44 30 47";

const SPECS: Record<HeadShape, Spec> = {
  plagiocephaly: {
    outline: "M31 12 C41 11 48 18 49 28 C50 37 48 45 44 50 L36 54 C26 56 17 50 15 40 C13 29 18 14 31 12 Z",
    accent: "M44.5 49.5 L35.5 54",
    detail: "M31 12 L31 9 M15.5 30 C12 31 12 37 15.5 38 M49 24 C52.5 25 52.5 31 49 32",
    reference: true,
  },
  brachycephaly: {
    outline: "M32 15 C44 15 51 23 51 33 C51 41 48 47 45 49 L19 49 C16 47 13 41 13 33 C13 23 20 15 32 15 Z",
    accent: "M19.5 49 L44.5 49",
    detail: "M32 15 L32 12 M13 29 C9.5 30 9.5 36 13 37 M51 29 C54.5 30 54.5 36 51 37",
    reference: true,
  },
  sagittal: {
    outline: "M32 8 C40 8 44 19 44 32 C44 45 40 57 32 57 C24 57 20 45 20 32 C20 19 24 8 32 8 Z",
    accent: "M32 14 L32 51",
    detail: "M32 8 L32 5 M20 29 C16.5 30 16.5 36 20 37 M44 29 C47.5 30 47.5 36 44 37",
    reference: true,
  },
  metopic: {
    outline: "M32 9 L42 21 C47 27 48 35 46 42 C44 49 39 54 32 54 C25 54 20 49 18 42 C16 35 17 27 22 21 Z",
    accent: "M32 11 L32 25",
    detail: "M17.5 32 C14 33 14 39 17.5 40 M46.5 32 C50 33 50 39 46.5 40",
    reference: true,
  },
  unicoronal: {
    outline: "M35 11 C44 12 49 21 49 32 C49 45 42 54 32 54 C22 54 15 46 15 35 C15 27 18 21 23 17 Z",
    accent: "M23 17 L35 11",
    detail: "M36 11 L37 8 M15 32 C11.5 33 11.5 39 15 40 M49 30 C52.5 31 52.5 37 49 38",
    reference: true,
  },
  bicoronal: {
    outline: "M21 16 L43 16 C49 19 52 26 52 34 C52 45 44 52 32 52 C20 52 12 45 12 34 C12 26 15 19 21 16 Z",
    accent: "M21 16 L43 16",
    detail: "M32 16 L32 13 M12 31 C8.5 32 8.5 38 12 39 M52 31 C55.5 32 55.5 38 52 39",
    reference: true,
  },
  lambdoid: {
    outline: "M32 11 C42 11 48 19 48 30 C48 39 46 46 42 51 L34 55 C24 56 16 48 16 34 C16 21 22 11 32 11 Z",
    accent: "M42 51 L34 55",
    detail: "M32 11 L32 8 M16 30 C12.5 31 12.5 37 16 38 M48 34 C51.5 35 51.5 41 48 42",
    reference: true,
  },
  syndromic: {
    outline: NORMAL,
    accent: "M32 15 L32 51 M19 25 C24 21.5 40 21.5 45 25 M20 43 C25 46.5 39 46.5 44 43",
    detail: "M32 13 L32 10 M17 30 C13.5 31 13.5 37 17 38 M47 30 C50.5 31 50.5 37 47 38",
  },
  ear: {
    outline: EAR_OUTLINE,
    accent: "M24 14 C29 10 37 10 42 15",
    detail: EAR_INNER,
  },
  helmet: {
    outline: "M31 15 C40 14 46 21 46 31 C46 41 43 49 37 52 L30 53 C22 53 18 46 18 36 C18 25 22 16 31 15 Z",
    accent: "M40.5 9.5 C48 12.5 53 21 53 33 C53 48 45 59 32 59 C19 59 11 48 11 33 C11 21 16 12.5 23.5 9.5",
    detail: "M31 15 L31 12",
  },
  surgery: {
    outline: NORMAL,
    accent: "M17.5 30 L21 27 L24.5 31 L28 27 L31.5 31 L35 27 L38.5 31 L42 27 L46.5 30",
    detail: "M32 13 L32 10 M17 34 C13.5 35 13.5 41 17 42 M47 34 C50.5 35 50.5 41 47 42",
  },
  "ear-moulding": {
    outline: EAR_OUTLINE,
    accent: "M14.5 22 C17 9 31 3 42 8 C49 11 52 20 50 30",
    detail: EAR_INNER,
  },
};

export function HeadShapeIcon({ shape, className, title }: { shape: HeadShape; className?: string; title?: string }) {
  const s = SPECS[shape];
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {title && <title>{title}</title>}
      {s.reference && <path d={NORMAL} stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.5" strokeDasharray="2.5 3" />}
      <path d={s.outline} stroke="currentColor" strokeWidth="2.25" className="hs-outline" />
      {s.detail && <path d={s.detail} stroke="currentColor" strokeWidth="2" />}
      {s.accent && <path d={s.accent} stroke="var(--hs-accent, currentColor)" strokeWidth="3.25" className="hs-accent" />}
    </svg>
  );
}

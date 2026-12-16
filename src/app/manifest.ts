import type { MetadataRoute } from "next";
import { CLINIC_NAME } from "@/lib/site";

/** Web app manifest: name and icons for "Add to Home Screen" and Android tab colour. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: CLINIC_NAME,
    short_name: "Head Shape Clinic",
    description: "Assessment and care for babies with head shape concerns.",
    start_url: "/",
    display: "browser",
    background_color: "#222222",
    theme_color: "#222222",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

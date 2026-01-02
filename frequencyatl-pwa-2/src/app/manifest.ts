import { MetadataRoute } from "next";
import { BRAND } from "@/config/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BRAND.name} App`,
    short_name: "FrequencyATL",
    description: "Editorial underground zine feed + Atlanta shows.",
    start_url: "/",
    display: "standalone",
    background_color: BRAND.colors.paper,
    theme_color: BRAND.colors.ink,
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}

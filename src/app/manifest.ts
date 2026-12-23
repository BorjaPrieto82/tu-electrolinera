import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Tu Electrolinera",
    short_name: "Tu Electrolinera",
    description:
      "Puntos de recarga para coche eléctrico cerca de ti: por cercanía y potencia, con conector, operador y disponibilidad.",
    start_url: ".",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#059669",
    lang: "es",
    icons: [
      {
        src: "icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}

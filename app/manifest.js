export default function manifest() {
  return {
    name: "MusicZ", short_name: "MusicZ", description: "Music that moves your mood",
    start_url: "/", display: "standalone", background_color: "#f4efe6", theme_color: "#e2563b",
    orientation: "portrait-primary",
    categories: ["music", "audio"],
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" }
    ],
  };
}

// Safari web app manifest
export const SafariManifest = {
  name: "MusicZ",
  short_name: "MusicZ",
  start_url: "/",
  display: "standalone",
  background_color: "#f4efe6",
  theme_color: "#e2563b",
  icons: [
    { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
    { src: "/icon-512.png", sizes: "512x512", type: "image/png" }
  ]
};

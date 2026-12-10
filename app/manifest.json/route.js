import manifest from "@/app/manifest.js";

export async function GET() {
  return Response.json(manifest(), {
    headers: {
      "Content-Type": "application/manifest+json",
    },
  });
}
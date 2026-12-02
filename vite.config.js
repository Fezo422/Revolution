import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import { StudyGenerationError, generateStudyMaterial } from "./server/study-generation.mjs";

const MAX_REQUEST_BYTES = 6 * 1024 * 1024;

function localStudyApi() {
  return {
    name: "local-study-api",
    configureServer(server) {
      server.middlewares.use("/api/study", (request, response) => {
        response.setHeader("Content-Type", "application/json; charset=utf-8");
        response.setHeader("Cache-Control", "no-store");

        if (request.method === "GET") {
          response.end(JSON.stringify({
            provider: "OpenAI",
            configured: Boolean(process.env.OPENAI_API_KEY),
          }));
          return;
        }
        if (request.method !== "POST") {
          response.statusCode = 405;
          response.setHeader("Allow", "GET, POST");
          response.end(JSON.stringify({ error: "Use POST to generate study material." }));
          return;
        }

        const chunks = [];
        let receivedBytes = 0;
        let tooLarge = false;
        request.on("data", (chunk) => {
          receivedBytes += chunk.length;
          if (receivedBytes > MAX_REQUEST_BYTES) {
            tooLarge = true;
            response.statusCode = 413;
            response.end(JSON.stringify({ error: "This study request is too large. Select fewer or smaller sources." }));
            request.resume();
            return;
          }
          if (!tooLarge) chunks.push(chunk);
        });
        request.on("end", async () => {
          if (tooLarge) return;
          let payload;
          try {
            payload = JSON.parse(Buffer.concat(chunks).toString("utf8"));
          } catch {
            response.statusCode = 400;
            response.end(JSON.stringify({ error: "The study request must contain valid JSON." }));
            return;
          }
          try {
            const result = await generateStudyMaterial(payload);
            response.statusCode = 200;
            response.end(JSON.stringify(result));
          } catch (error) {
            if (error instanceof StudyGenerationError) {
              response.statusCode = error.status;
              response.end(JSON.stringify({ error: error.message }));
              return;
            }
            console.error("Local study generation failed:", error);
            response.statusCode = 500;
            response.end(JSON.stringify({ error: "An unexpected local study backend error occurred." }));
          }
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [
    react(),
    localStudyApi(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["favicon-32x32.png", "apple-touch-icon.png"],
      manifest: {
        name: "Deadline Dojo",
        short_name: "Deadline Dojo",
        description:
          "A study workspace for South African students — organize course sources, choose study formats, and track deadlines.",
        theme_color: "#6457b8",
        background_color: "#f8f7fb",
        display: "standalone",
        start_url: "/",
        icons: [
          {
            src: "pwa-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
          {
            src: "maskable-icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "maskable",
          },
        ],
      },
      workbox: {
        globPatterns: ["**/*.{js,css,html,png,svg,ico}"],
      },
    }),
  ],
});

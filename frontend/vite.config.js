import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import profile from "./src/profile.js";

const escapeHtml = (s) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Fills the title and link preview tags in index.html from src/profile.js at build time.
const profileMeta = {
  name: "profile-meta",
  transformIndexHtml: (html) =>
    html
      .replaceAll("%PROFILE_NAME%", () => escapeHtml(profile.name))
      .replaceAll("%PROFILE_TAGLINE%", () => escapeHtml(profile.tagline))
      .replaceAll("%PROFILE_DESCRIPTION%", () => escapeHtml(profile.description))
};

export default defineConfig({
  plugins: [react(), tailwindcss(), profileMeta]
});

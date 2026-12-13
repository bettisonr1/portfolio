import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import profile from "./src/profile.js";

// Puts the name from src/profile.js into the page <title> at build time.
const profileTitle = {
  name: "profile-title",
  transformIndexHtml: (html) => html.replace("%PROFILE_NAME%", profile.name)
};

export default defineConfig({
  plugins: [react(), tailwindcss(), profileTitle]
});

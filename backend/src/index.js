import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { connectMongo } from "./db/mongoose.js";
import healthRoutes from "./routes/health.js";
import contactRoutes from "./routes/contact.js";

const app = express();

app.use(cors({ origin: env.corsOrigin }));
app.use(express.json());

app.use("/health", healthRoutes);
app.use("/api/contact", contactRoutes);

app.get("/", (_req, res) => {
  res.json({ message: "Portfolio API running" });
});

async function start() {
  try {
    await connectMongo();
    app.listen(env.port, () => {
      console.log(`API listening on port ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start API:", error);
    process.exit(1);
  }
}

start();

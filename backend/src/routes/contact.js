import { Router } from "express";

const router = Router();

// Placeholder endpoint for contact form submissions.
router.post("/", (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: "name, email, and message are required" });
  }

  return res.status(202).json({
    success: true,
    received: { name, email, message }
  });
});

export default router;

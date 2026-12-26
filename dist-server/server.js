// server.ts
import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import multer from "multer";
import { Resend } from "resend";
import { z } from "zod";
import { initializeApp, getApps, getApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
var PORT = Number(process.env.PORT) || 3e3;
var ROOT_DIR = process.cwd();
var UPLOADS_DIR = path.resolve(ROOT_DIR, "uploads");
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}
var firebaseProjectId = "";
try {
  const configPath = path.resolve(ROOT_DIR, "firebase-applet-config.json");
  if (fs.existsSync(configPath)) {
    const raw = JSON.parse(fs.readFileSync(configPath, "utf-8"));
    if (raw.projectId && raw.projectId !== "remixed-project-id") {
      firebaseProjectId = raw.projectId;
    }
  }
} catch {
}
if (firebaseProjectId) {
  if (!getApps().length) {
    initializeApp({ projectId: firebaseProjectId });
  }
}
var rateBuckets = /* @__PURE__ */ new Map();
function rateLimit(maxRequests, windowMs) {
  return (req, res, next) => {
    const ip = req.headers["x-forwarded-for"]?.split(",")[0]?.trim() || req.ip || "unknown";
    const key = `${req.path}:${ip}`;
    const now = Date.now();
    const bucket = rateBuckets.get(key);
    if (!bucket || now > bucket.resetAt) {
      rateBuckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }
    if (bucket.count >= maxRequests) {
      res.status(429).json({ error: "Too many requests. Please try again shortly." });
      return;
    }
    bucket.count += 1;
    next();
  };
}
async function requireFirebaseAuth(req, res, next) {
  if (!firebaseProjectId || !getApps().length) {
    res.status(503).json({ error: "Authentication service is not configured." });
    return;
  }
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  if (!token) {
    res.status(401).json({ error: "Missing Authorization Bearer token." });
    return;
  }
  try {
    const decoded = await getAuth(getApp()).verifyIdToken(token);
    if (!decoded.email_verified) {
      res.status(403).json({ error: "Verified email required." });
      return;
    }
    req.authUser = decoded;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired authentication token." });
  }
}
function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  const from = process.env.RESEND_FROM_EMAIL?.trim() || "Tandon Finance & Insurance <onboarding@resend.dev>";
  const adminTo = process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || "";
  return { client: new Resend(apiKey), from, adminTo };
}
function escapeHtml(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}
var notifyEnquirySchema = z.object({
  leadId: z.string().min(1).max(128),
  serviceType: z.enum(["life", "motor"]),
  fullName: z.string().min(2).max(120),
  mobile: z.string().min(7).max(20),
  email: z.string().email().max(160),
  summary: z.string().max(500).optional().default("")
});
var notifyContactSchema = z.object({
  messageId: z.string().min(1).max(128),
  fullName: z.string().min(2).max(120),
  mobile: z.string().min(7).max(20),
  email: z.string().email().max(160),
  requiredService: z.string().min(2).max(80),
  message: z.string().min(5).max(2e3)
});
var reminderSchema = z.object({
  leadName: z.string().min(1).max(120),
  leadMobile: z.string().min(7).max(20),
  serviceType: z.enum(["life", "motor"]),
  scheduledAt: z.string().min(4).max(64),
  notes: z.string().max(1e3).optional().default(""),
  recipientEmail: z.string().email().max(160).optional()
});
var upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }
});
function detectImageExtension(buffer) {
  if (buffer.length < 12) return null;
  if (buffer[0] === 255 && buffer[1] === 216 && buffer[2] === 255) {
    return "jpg";
  }
  if (buffer[0] === 137 && buffer[1] === 80 && buffer[2] === 78 && buffer[3] === 71) {
    return "png";
  }
  if (buffer.subarray(0, 4).toString("ascii") === "RIFF" && buffer.subarray(8, 12).toString("ascii") === "WEBP") {
    return "webp";
  }
  return null;
}
async function startServer() {
  const app = express();
  app.set("trust proxy", 1);
  app.use(express.json({ limit: "256kb" }));
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", timestamp: (/* @__PURE__ */ new Date()).toISOString() });
  });
  app.get("/uploads/:filename", (req, res) => {
    const filename = path.basename(String(req.params.filename || ""));
    if (!/^[a-zA-Z0-9_\-]+\.(jpg|png|webp)$/.test(filename)) {
      res.status(400).json({ error: "Invalid filename." });
      return;
    }
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(403).json({ error: "Access denied." });
      return;
    }
    if (!fs.existsSync(targetPath)) {
      res.status(404).json({ error: "Asset not found." });
      return;
    }
    res.sendFile(targetPath);
  });
  app.post(
    "/api/upload",
    rateLimit(30, 6e4),
    requireFirebaseAuth,
    upload.single("image"),
    (req, res) => {
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: "No image file provided." });
        return;
      }
      const ext = detectImageExtension(file.buffer);
      if (!ext) {
        res.status(400).json({ error: "Only valid JPEG, PNG, or WebP images up to 2MB are supported." });
        return;
      }
      const safeName = `img_${Date.now()}_${crypto.randomBytes(6).toString("hex")}.${ext}`;
      const destPath = path.resolve(UPLOADS_DIR, safeName);
      if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(403).json({ error: "Invalid destination path." });
        return;
      }
      fs.writeFileSync(destPath, file.buffer);
      res.json({ url: `/uploads/${safeName}` });
    }
  );
  app.get("/api/email-status", requireFirebaseAuth, (_req, res) => {
    const resend = getResendClient();
    res.json({
      configured: Boolean(resend),
      hasAdminRecipient: Boolean(resend?.adminTo)
    });
  });
  app.post("/api/notify-enquiry", rateLimit(20, 6e4), async (req, res) => {
    const parsed = notifyEnquirySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid enquiry notification payload." });
      return;
    }
    const resend = getResendClient();
    if (!resend) {
      res.json({ ok: true, emailSent: false, configured: false });
      return;
    }
    const data = parsed.data;
    const serviceLabel = data.serviceType === "life" ? "Life Insurance" : "Motor Insurance";
    let sentAny = false;
    try {
      await resend.client.emails.send({
        from: resend.from,
        to: data.email,
        subject: `We received your ${serviceLabel} enquiry \u2013 Tandon Finance & Insurance`,
        html: `
          <div style="font-family: sans-serif; color: #102B46; line-height: 1.6;">
            <h2>Thank you, ${escapeHtml(data.fullName)}</h2>
            <p>We have received your <strong>${escapeHtml(serviceLabel)}</strong> enquiry (Reference: ${escapeHtml(data.leadId)}).</p>
            <p>An advisor from Tandon Finance &amp; Insurance will review your requirements and contact you on ${escapeHtml(data.mobile)}.</p>
            <p style="color: #64748b; font-size: 13px;">Tandon Finance &amp; Insurance \u2014 Protect What Matters. Secure What Comes Next.</p>
          </div>
        `
      });
      sentAny = true;
      if (resend.adminTo) {
        await resend.client.emails.send({
          from: resend.from,
          to: resend.adminTo,
          subject: `New ${serviceLabel} Lead: ${data.fullName}`,
          html: `
            <div style="font-family: sans-serif; color: #102B46; line-height: 1.6;">
              <h3>New ${escapeHtml(serviceLabel)} Enquiry</h3>
              <p><strong>Name:</strong> ${escapeHtml(data.fullName)}<br/>
              <strong>Mobile:</strong> ${escapeHtml(data.mobile)}<br/>
              <strong>Email:</strong> ${escapeHtml(data.email)}<br/>
              <strong>Summary:</strong> ${escapeHtml(data.summary || "N/A")}</p>
            </div>
          `
        });
      }
    } catch (err) {
      console.error("Resend enquiry email error:", err);
    }
    res.json({ ok: true, emailSent: sentAny, configured: true });
  });
  app.post("/api/notify-contact", rateLimit(20, 6e4), async (req, res) => {
    const parsed = notifyContactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Invalid contact payload." });
      return;
    }
    const resend = getResendClient();
    if (!resend) {
      res.json({ ok: true, emailSent: false, configured: false });
      return;
    }
    const data = parsed.data;
    let sentAny = false;
    try {
      await resend.client.emails.send({
        from: resend.from,
        to: data.email,
        subject: "Thank you for contacting Tandon Finance & Insurance",
        html: `
          <div style="font-family: sans-serif; color: #102B46; line-height: 1.6;">
            <h2>Thank you for reaching out, ${escapeHtml(data.fullName)}</h2>
            <p>We received your message regarding <strong>${escapeHtml(data.requiredService)}</strong> (Ref: ${escapeHtml(data.messageId)}).</p>
            <p>Our team will get back to you shortly.</p>
          </div>
        `
      });
      sentAny = true;
      if (resend.adminTo) {
        await resend.client.emails.send({
          from: resend.from,
          to: resend.adminTo,
          subject: `Contact Form: ${data.requiredService} \u2013 ${data.fullName}`,
          html: `
            <div style="font-family: sans-serif; color: #102B46; line-height: 1.6;">
              <h3>New Contact Form Message</h3>
              <p><strong>Name:</strong> ${escapeHtml(data.fullName)}<br/>
              <strong>Mobile:</strong> ${escapeHtml(data.mobile)}<br/>
              <strong>Email:</strong> ${escapeHtml(data.email)}<br/>
              <strong>Service:</strong> ${escapeHtml(data.requiredService)}</p>
              <p>${escapeHtml(data.message)}</p>
            </div>
          `
        });
      }
    } catch (err) {
      console.error("Resend contact email error:", err);
    }
    res.json({ ok: true, emailSent: sentAny, configured: true });
  });
  app.post(
    "/api/send-followup-reminder",
    rateLimit(30, 6e4),
    requireFirebaseAuth,
    async (req, res) => {
      const parsed = reminderSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: "Invalid follow-up reminder payload." });
        return;
      }
      const resend = getResendClient();
      if (!resend) {
        res.json({ ok: false, configured: false, message: "RESEND_API_KEY is not configured." });
        return;
      }
      const data = parsed.data;
      const targetEmail = data.recipientEmail || resend.adminTo || req.authUser?.email || "";
      if (!targetEmail) {
        res.status(400).json({ error: "No recipient email configured for follow-up reminders." });
        return;
      }
      try {
        await resend.client.emails.send({
          from: resend.from,
          to: targetEmail,
          subject: `Follow-Up Reminder: ${data.leadName} (${data.serviceType.toUpperCase()})`,
          html: `
            <div style="font-family: sans-serif; color: #102B46; line-height: 1.6;">
              <h3>Scheduled Follow-Up Reminder</h3>
              <p><strong>Lead:</strong> ${escapeHtml(data.leadName)}<br/>
              <strong>Mobile:</strong> ${escapeHtml(data.leadMobile)}<br/>
              <strong>Service:</strong> ${escapeHtml(data.serviceType === "life" ? "Life Insurance" : "Motor Insurance")}<br/>
              <strong>Scheduled For:</strong> ${escapeHtml(data.scheduledAt)}</p>
              <p><strong>Notes:</strong> ${escapeHtml(data.notes || "None")}</p>
            </div>
          `
        });
        res.json({ ok: true, configured: true });
      } catch (err) {
        console.error("Resend reminder error:", err);
        res.status(500).json({ error: "Failed to send reminder email." });
      }
    }
  );
  app.get("/robots.txt", (req, res) => {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get("host")}`).replace(/\/$/, "");
    res.type("text/plain").send(
      `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/login

Sitemap: ${baseUrl}/sitemap.xml
`
    );
  });
  app.get("/sitemap.xml", (req, res) => {
    const baseUrl = (process.env.APP_URL || `${req.protocol}://${req.get("host")}`).replace(/\/$/, "");
    const routes = [
      { path: "/", priority: "1.0", changefreq: "weekly" },
      { path: "/about", priority: "0.8", changefreq: "monthly" },
      { path: "/life-insurance", priority: "0.9", changefreq: "weekly" },
      { path: "/motor-insurance", priority: "0.9", changefreq: "weekly" },
      { path: "/why-choose-us", priority: "0.8", changefreq: "monthly" },
      { path: "/blog", priority: "0.8", changefreq: "weekly" },
      { path: "/blog/importance-of-life-insurance-for-families", priority: "0.7", changefreq: "monthly" },
      { path: "/blog/third-party-vs-comprehensive-motor-insurance", priority: "0.7", changefreq: "monthly" },
      { path: "/blog/two-wheeler-insurance-renewal-checklist", priority: "0.7", changefreq: "monthly" },
      { path: "/contact", priority: "0.8", changefreq: "monthly" },
      { path: "/faq", priority: "0.7", changefreq: "monthly" },
      { path: "/privacy-policy", priority: "0.4", changefreq: "yearly" },
      { path: "/terms", priority: "0.4", changefreq: "yearly" }
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${routes.map(
      (r) => `  <url>
    <loc>${escapeHtml(baseUrl + r.path)}</loc>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
    ).join("\n")}
</urlset>`;
    res.type("application/xml").send(xml);
  });
  const isProd = process.env.NODE_ENV === "production";
  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, "dist");
    app.use(express.static(distDir));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Tandon Finance & Insurance server listening on port ${PORT}`);
  });
}
startServer().catch((err) => {
  console.error("Server boot failed:", err);
  process.exit(1);
});

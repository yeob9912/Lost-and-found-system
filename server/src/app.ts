
import express from "express";
import cors from "cors";

import authRoutes from "./routes/authRoutes";
import userRoutes from "./routes/userRoutes";
import lostItemRoutes from "./routes/lostItemRoutes";
import foundItemRoutes from "./routes/foundItemRoutes";
import notificationRoutes from "./routes/notificationRoutes";
import adminRoutes from "./routes/adminRoutes";

import claimRoutes from "./routes/claimRoutes";
import abuseReportRoutes from "./routes/abuseReportRoutes";
import contactRoutes from "./routes/contactRoutes";


const app = express();

// CORS configuration
const normalizeOrigin = (url: string) => url.trim().replace(/\/+$/, "");

const envOrigins = (process.env.CLIENT_URL || "")
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

const allowedOrigins = Array.from(
    new Set([
        "http://localhost:3000",
        "http://localhost:5173",
        ...envOrigins,
    ])
);

app.use(
    cors({
        origin: allowedOrigins,
        credentials: true,
    })
);

// Global middleware (50mb limit supports base64 profile image uploads)
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/lost-items", lostItemRoutes);
app.use("/api/found-items", foundItemRoutes);
app.use("/api/claims", claimRoutes);
app.use("/api/abuse-reports", abuseReportRoutes);
app.use("/api/contact", contactRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/admin", adminRoutes);

// Health check
app.get("/", (_req, res) => {
    res.status(200).json({
        success: true,
        message: "FindBack API is running successfully.",
    });
});

// Handle unknown routes
app.use((_req, res) => {
    res.status(404).json({
        success: false,
        message: "API endpoint not found.",
    });
});

export default app;

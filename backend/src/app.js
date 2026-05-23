import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import path from "path";
import { fileURLToPath } from "url";
import http from "http";
import { Server } from "socket.io";
import jwt from "jsonwebtoken";

// ======================================================
// ROUTES
// ======================================================

import authRoutes from "./routes/auth.routes.js";
import donorRoutes from "./routes/donor.routes.js";
import adminRoutes from "./routes/admin.routes.js";

import receiverRoutes from "./routes/ngo.routes.js";
import foodRoutes from "./routes/food.routes.js";
import requestRoutes from "./routes/request.routes.js";
import notificationRoutes from "./routes/ngoNotifications.routes.js";
import profileRoutes from "./routes/ngo.profile.routes.js";

// ======================================================
// MIDDLEWARE
// ======================================================

import {
  errorHandler,
  notFound,
} from "./middleware/error.middleware.js";

// ======================================================
// UTILS
// ======================================================

import { seedIfEmpty } from "./utils/seed.js";

// ======================================================
// EXPRESS APP
// ======================================================

const app = express();

// ======================================================
// CREATE HTTP SERVER
// ======================================================

const server = http.createServer(app);

// ======================================================
// SOCKET.IO
// ======================================================

const io = new Server(server, {
  cors: {
    origin:
      process.env.CLIENT_URL ||
      "http://localhost:5173",

    credentials: true,
  },
});

// Make socket io available globally
app.set("io", io);

// ======================================================
// SOCKET AUTH
// ======================================================

io.use((socket, next) => {
  try {
    const token =
      socket.handshake.auth?.token;

    if (!token) {
      return next(new Error("No token"));
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    socket.userId = decoded.id;

    next();
  } catch (err) {
    next(new Error("Invalid token"));
  }
});

// ======================================================
// SOCKET CONNECTION
// ======================================================

io.on("connection", (socket) => {
  console.log(
    `⚡ Socket connected: ${socket.userId}`
  );

  socket.join(`user:${socket.userId}`);

  socket.on("disconnect", () => {
    console.log(
      `❌ Socket disconnected: ${socket.userId}`
    );
  });
});

// ======================================================
// ES MODULE PATH FIX
// ======================================================

const __filename = fileURLToPath(import.meta.url);

const __dirname = path.dirname(__filename);

// ======================================================
// GLOBAL MIDDLEWARE
// ======================================================

app.use(helmet());

app.use(
  cors({
    origin:
      process.env.CLIENT_URL ||
      "http://localhost:5173",

    credentials: true,
  })
);

app.use(express.json({ limit: "5mb" }));

app.use(
  express.urlencoded({
    extended: true,
  })
);

app.use(morgan("dev"));

// ======================================================
// STATIC UPLOADS
// ======================================================

app.use(
  "/uploads",
  express.static(
    path.join(__dirname, "../uploads")
  )
);

// ======================================================
// HEALTH CHECK
// ======================================================

app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    timestamp: Date.now(),
  });
});

// ======================================================
// ROUTES
// ======================================================

app.use("/api/auth", authRoutes);

app.use("/api/donor", donorRoutes);

app.use("/api/admin", adminRoutes);

app.use("/api/receiver", receiverRoutes);

app.use("/api/food", foodRoutes);
app.use("/api/requests", requestRoutes);

app.use(
  "/api/notifications",
  notificationRoutes
);

app.use(
  "/api/profile",
  profileRoutes
);


// ======================================================
// ERROR HANDLING
// ======================================================

app.use(notFound);

app.use(errorHandler);

// ======================================================
// EXPORTS
// ======================================================

export { server, io };

export default app;
import dns from "dns";
dns.setDefaultResultOrder("ipv4first");
import mongoose from "mongoose";
import dotenv from "dotenv";

import { server } from "./app.js";

import { seedIfEmpty } from "./utils/seed.js";

dotenv.config();

const PORT =
  process.env.PORT || 5000;

// ======================================================
// CONNECT DATABASE
// ======================================================

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("✅ MongoDB Connected");

    // ==================================================
    // RUN SEED
    // ==================================================

    await seedIfEmpty();

    // ==================================================
    // START SERVER
    // ==================================================

    server.listen(PORT, () => {
      console.log(
        `🚀 Server running on port ${PORT}`
      );
    });
  })
  .catch((err) => {
    console.error(
      "❌ MongoDB connection failed:",
      err.message
    );
  });
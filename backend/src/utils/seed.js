import FoodListing from "../models/NgoFoodListing.js";
import User from "../models/User.js";

// ======================================================
// SEED ADMIN
// ======================================================

const seedAdmin = async () => {
  const exists = await User.findOne({
    role: "admin",
  });

  if (exists) {
    console.log("Admin already exists");
    return;
  }

  await User.create({
    orgName: "System Admin",
    orgType: "Other",
    contactPerson: "Admin",
    phone:
      process.env.ADMIN_PHONE ||
      "9999999999",

    email: process.env.ADMIN_EMAIL,

    password:
      process.env.ADMIN_PASSWORD,

    address: "System",
    capacity: 0,

    role: "admin",

    verification: {
      status: "approved",
    },
  });

  console.log(
    "✅ Admin seeded successfully"
  );
};

// ======================================================
// SEED FOOD LISTINGS IF EMPTY
// ======================================================

export const seedIfEmpty = async () => {

  // seed admin first
  await seedAdmin();

  const count =
    await FoodListing.countDocuments();

  if (count > 0) return;

  const now = Date.now();

  const items = [
    // your existing food items here
  ];

  await FoodListing.insertMany(items);

  console.log(
    `🌱 Inserted ${items.length} food listings`
  );
};
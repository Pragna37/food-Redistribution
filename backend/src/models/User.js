import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const UserSchema = new mongoose.Schema(
  {
    // ==================================================
    // COMMON
    // ==================================================

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
    },

    role: {
      type: String,

      enum: [
        "admin",
        "donor",
        "receiver",
      ],

      default: "donor",
    },

    // ==================================================
    // DONOR FIELDS
    // ==================================================

    name: {
      type: String,
    },

    phoneNumber: {
      type: String,
    },

    gender: {
      type: String,

      enum: [
        "male",
        "female",
        "other",
        "prefer-not-to-say",
      ],
    },

    age: {
      type: Number,
      min: 13,
      max: 120,
    },

    profileSetupCompleted: {
      type: Boolean,
      default: false,
    },

    // ==================================================
    // NGO / RECEIVER FIELDS
    // ==================================================

    orgName: {
      type: String,
    },

    orgType: {
      type: String,

      enum: [
        "NGO",
        "Shelter",
        "Food Bank",
        "Community Kitchen",
        "Other",
      ],
    },

    registrationNumber: {
      type: String,
      default: "",
    },

    contactPerson: {
      type: String,
    },

    phone: {
      type: String,
    },

    address: {
      type: String,
    },

    city: {
      type: String,
      default: "",
    },

    state: {
      type: String,
      default: "",
    },

    pincode: {
      type: String,
      default: "",
    },

    latitude: Number,

    longitude: Number,

    capacity: Number,

    // ==================================================
    // NGO VERIFICATION FLAG
    // ==================================================

    isVerified: {
      type: Boolean,
      default: false,
    },

    verification: {

      registrationCertUrl: {
        type: String,
        default: "",
      },

      certificate12AUrl: {
        type: String,
        default: "",
      },

      status: {
        type: String,

        enum: [
          "pending",
          "approved",
          "rejected",
        ],

        default: "pending",
      },
    },
  },

  {
    timestamps: true,
  }
);

// ======================================================
// PASSWORD HASH
// ======================================================

UserSchema.pre(
  "save",
  async function save(next) {

    if (
      this.isModified("password")
    ) {

      this.password =
        await bcrypt.hash(
          this.password,
          10
        );
    }

    next();
  }
);

// ======================================================
// PASSWORD MATCH
// ======================================================

UserSchema.methods.matchPassword =
  function matchPassword(password) {

    return bcrypt.compare(
      password,
      this.password
    );
  };

// ======================================================
// CLEAN JSON
// ======================================================

UserSchema.set("toJSON", {
  transform: (_doc, ret) => {

    ret.id = ret._id.toString();

    delete ret._id;
    delete ret.__v;
    delete ret.password;

    return ret;
  },
});

// ======================================================
// EXPORT
// ======================================================

const User =
  mongoose.models.User ||
  mongoose.model(
    "User",
    UserSchema
  );

export default User;
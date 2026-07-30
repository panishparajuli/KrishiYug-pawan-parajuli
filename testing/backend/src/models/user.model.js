import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const jwtSecret = process.env.JWT_SECRET || "dev-jwt-secret";

const userSchema = new mongoose.Schema(
  {
    phoneNumber: {
      type: String,
      required: function() { 
        // Required for farmers, ward officials, and insurance users (existing)
        // Not required for admins (they use email) or Google OAuth users
        return this.role !== 'admin' && !this.googleId;
      },
      unique: false,
      trim: true,
      validate: {
        validator: function(v) {
          if (!v && (this.role === 'admin' || this.googleId)) return true;
          return /^[0-9]{10}$/.test(v);
        },
        message: "Please provide a valid 10-digit phone number",
      },
      index: true,
      sparse: true,
    },
    email: {
      type: String,
      required: function() { 
        // Required for admins and Google OAuth users
        return this.role === 'admin' || this.googleId;
      },
      unique: true,
      trim: true,
      lowercase: true,
      sparse: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    password: {
      type: String,
      required: function() {
        // Password not required for Google OAuth users
        return !this.googleId;
      },
      minlength: [8, "Password must be at least 8 characters"],
      select: false,
    },
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
    },
    role: {
      type: String,
      required: [true, "Role is required"],
      enum: {
        values: ["farmer", "insurance_company", "admin", "ward_official", "insurance_agent", "insurance_officer", "INSURANCE_OFFICER"],
        message: "Role must be farmer, insurance_company, admin, ward_official, insurance_agent, or insurance_officer",
      },
    },
    status: {
      type: String,
      enum: ["active", "inactive", "suspended"],
      default: "active",
    },
    // Role-specific fields
    companyName: {
      type: String,
      trim: true,
    },
    farmerDetails: {
      farmType: {
        type: String,
        enum: ["livestock", "crop"],
      },
      farmSize: {
        type: Number,
        min: [0, "Farm size must be positive"],
      },
      cropTypes: [String],
      location: {
        district: { type: String },
        village: { type: String },
        palika: { type: String },
        ward: { type: String },
        lat: { type: Number },
        lng: { type: Number },
        region: String,
      },
      livestockDetails: {
        earTags: [String],
      },
    },
    photo: {
      type: String,
      default: '',
    },
    // Google OAuth fields
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },
    profilePicture: {
      type: String,
    },
    website: {
      type: String,
      trim: true,
      lowercase: true,
    },
    links: [
      {
        label: String,
        url: String,
      },
    ],
    emailVerified: {
      type: Boolean,
      default: false,
    },
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },
  },
  {
    timestamps: true,
  }
);

// Pre-save hook to hash password
userSchema.pre("save", async function () {
  // Only hash password if it exists and is modified
  if (!this.password || !this.isModified("password")) return;

  this.password = await bcrypt.hash(this.password, 10);
});

// Validate role-specific fields
userSchema.pre("save", async function () {
  if (this.role === "admin" && !this.email) {
    throw new Error("Email is required for admin users");
  }
  if (this.role === "insurance_company" && !this.companyName) {
    throw new Error("Company name is required for insurance companies");
  }
  if (this.role === "farmer" && !this.googleId) {
    if (!this.farmerDetails) {
      this.farmerDetails = {};
    }
    if (!this.farmerDetails.location) {
      this.farmerDetails.location = {};
    }
    if (!this.farmerDetails.location.district) {
      this.farmerDetails.location.district = "Kathmandu";
    }
    if (!this.farmerDetails.location.ward) {
      this.farmerDetails.location.ward = "1";
    }
  }
});

// Method to compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  // If user signed up with Google, they don't have a password
  if (!this.password) return false;
  return await bcrypt.compare(candidatePassword, this.password);
};

// Method to generate JWT token
userSchema.methods.generateAuthToken = function () {
  return jwt.sign(
    {
      _id: this._id,
      role: this.role,
      phoneNumber: this.phoneNumber,
      email: this.email,
    },
    jwtSecret,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || "1d",
    }
  );
};

// Exclude password from JSON responses
userSchema.methods.toJSON = function () {
  const user = this.toObject();
  delete user.password;
  return user;
};

const User = mongoose.model("User", userSchema);

export default User;

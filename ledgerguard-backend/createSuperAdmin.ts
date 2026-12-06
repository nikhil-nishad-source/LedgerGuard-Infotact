import mongoose from "mongoose";
import dotenv from "dotenv";
import User from "./src/models/User";
import connectDB from "./src/config/db";

dotenv.config();

const createAdmin = async () => {
  try {
    await connectDB(); // Database se connect karo
    
    const adminEmail = "super@ledgerguard.com";
    const adminPassword = "superpassword123";

    const userExists = await User.findOne({ email: adminEmail });
    if (userExists) {
      console.log("❌ Super Admin already exists in the database!");
      process.exit(0);
    }

    // User create karo (Password automatic hash ho jayega pre-save hook se)
    await User.create({
      name: "Super Admin",
      email: adminEmail,
      password: adminPassword,
      tenantId: "system", // Super admin ke liye alag tenant ID
      role: "superadmin", // Gody mode role
    });

    console.log("✅ Super Admin created successfully!");
    console.log("Email:", adminEmail);
    console.log("Password:", adminPassword);
    process.exit(0);
  } catch (error) {
    console.error("❌ Error creating Super Admin:", error);
    process.exit(1);
  }
};
// npx tsx createSuperAdmin.ts
createAdmin();
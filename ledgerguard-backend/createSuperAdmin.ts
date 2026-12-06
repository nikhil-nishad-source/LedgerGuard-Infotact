import dotenv from "dotenv";
import User from "./src/models/User";
import connectDB from "./src/config/db";

dotenv.config();

const createAdmin = async () => {
  try {
    await connectDB(); 
    
    // Credentials .env se uthayenge, hardcoded nahi
    const adminEmail = process.env.SUPER_ADMIN_EMAIL;
    const adminPassword = process.env.SUPER_ADMIN_PASSWORD;

    if (!adminEmail || !adminPassword) {
      console.error("❌ Error: SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD must be set in .env file");
      process.exit(1);
    }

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
      tenantId: "system", 
      role: "superadmin", 
    });

    console.log("✅ Super Admin created successfully!");
    console.log("Email:", adminEmail);
    // ❌ Password log karna band kar diya for security
    process.exit(0);
  } catch (error) {
    console.error("❌ Error creating Super Admin:", error);
    process.exit(1);
  }
};

createAdmin();
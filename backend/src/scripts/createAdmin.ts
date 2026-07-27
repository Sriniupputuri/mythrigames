import "dotenv/config";
import mongoose from "mongoose";
import User from "../models/User";

// Creates a new admin account, or promotes an existing user by email to admin.
// Usage: npm run create-admin -- <email> <password> [username]
async function createAdmin() {
  const [email, password, username] = process.argv.slice(2);
  if (!email || !password) {
    console.error("Usage: npm run create-admin -- <email> <password> [username]");
    process.exit(1);
  }

  const uri = process.env.MONGODB_URI || "mongodb://localhost:27017/managames";
  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  let user = await User.findOne({ email });
  if (user) {
    user.role = "admin";
    user.password = password; // re-hashed by the pre-save hook since it's being modified
    await user.save();
    console.log(`Promoted existing user "${user.username}" (${email}) to admin and reset their password`);
  } else {
    user = await User.create({
      username: username || email.split("@")[0],
      email,
      password,
      role: "admin",
    });
    console.log(`Created admin user "${user.username}" (${email})`);
  }

  await mongoose.disconnect();
  console.log("Done");
}

createAdmin().catch((err) => { console.error(err); process.exit(1); });

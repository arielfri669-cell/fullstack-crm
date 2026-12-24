require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("../models/user.model");

async function main() {
  const uri = process.env.MONGO_CONNECTION || "";
  const parsed = new URL(uri);
  if (parsed.protocol !== "mongodb:" || !["127.0.0.1", "localhost"].includes(parsed.hostname) || !parsed.pathname.startsWith("/portfolio_")) {
    throw new Error("Demo setup requires a local mongodb:// database whose name starts with portfolio_.");
  }
  const password = process.env.DEMO_PASSWORD || "";
  if (password.length < 8 || password.length > 14) {
    throw new Error("Set DEMO_PASSWORD to a temporary password between 8 and 14 characters.");
  }
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
  try {
    for (const role of ["user", "manager", "admin"]) {
      const email = `demo-${role}@example.com`;
      if (await User.exists({ email })) {
        console.log(`Already exists (unchanged): ${email}`);
        continue;
      }
      await User.create({
        name: `Demo ${role}`, email, password: await bcrypt.hash(password, 10), role,
        age: 31, birthday: new Date("1995-01-01"), language: "en",
        city: "Demo City", phone: "0500000000", zipCode: "12345", address: "Demo Street 1",
      });
      console.log(`Created: ${email}`);
    }
  } finally {
    await mongoose.disconnect();
  }
}
main().catch((error) => { console.error(error.message); process.exitCode = 1; });

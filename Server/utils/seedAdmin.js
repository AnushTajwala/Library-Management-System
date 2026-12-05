const bcrypt = require("bcryptjs");
const User = require("../models/User");

const seedAdmin = async () => {
  const { ADMIN_USERNAME, ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_ROLE } = process.env;

  // Validate required environment variables
  const requiredVars = [
    { name: "ADMIN_USERNAME", value: ADMIN_USERNAME },
    { name: "ADMIN_EMAIL", value: ADMIN_EMAIL },
    { name: "ADMIN_PASSWORD", value: ADMIN_PASSWORD },
    { name: "ADMIN_ROLE", value: ADMIN_ROLE },
  ];

  for (const { name, value } of requiredVars) {
    if (!value || value.trim() === "") {
      console.error(`[LMS] Missing required environment variable: ${name}`);
      throw new Error(`[LMS] Missing required environment variable: ${name}`);
    }
  }

  // Validate ADMIN_ROLE
  if (ADMIN_ROLE !== "Librarian") {
    console.error(`[LMS] Invalid ADMIN_ROLE: must be 'Librarian' (received: '${ADMIN_ROLE}')`);
    throw new Error(`[LMS] Invalid ADMIN_ROLE: must be 'Librarian'`);
  }

  console.log("[LMS] Admin environment variables validated");

  // Check if Librarian account already exists
  console.log("[LMS] Checking Librarian account...");
  const existingAdmin = await User.findOne({ email: ADMIN_EMAIL });

  if (existingAdmin) {
    console.log("[LMS] Librarian account already exists");
    return;
  }

  // Create Librarian account with hashed password
  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 10;
  const hashedPassword = await bcrypt.hash(ADMIN_PASSWORD, saltRounds);

  await User.create({
    username: ADMIN_USERNAME,
    email: ADMIN_EMAIL,
    password: hashedPassword,
    role: ADMIN_ROLE,
  });

  console.log("[LMS] Librarian account created successfully");
};

module.exports = seedAdmin;

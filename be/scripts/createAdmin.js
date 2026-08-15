import bcrypt from "bcryptjs";
import db from "../src/config/db.js";

const createAdmin = async () => {
  try {
    const password = await bcrypt.hash("admin123", 10);

    await db.execute(
      `
      INSERT INTO user (nama, username, password)
      VALUES (?, ?, ?)
      `,
      ["Admin Icha Rentcar", "admin", password]
    );

    console.log("Admin berhasil dibuat");
    console.log("Username: admin");
    console.log("Password: admin123");
  } catch (error) {
    console.error(error);
  } finally {
    process.exit();
  }
};

createAdmin();
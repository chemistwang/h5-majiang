const bcrypt = require("bcryptjs");
const pool = require("../../config/database");

async function initAdmin() {
  try {
    // 检查是否已存在管理员账户
    const result = await pool.query(
      "SELECT id FROM admins WHERE username = $1",
      ["admin"]
    );

    if (result.rows.length === 0) {
      // 创建默认管理员账户
      const hashedPassword = await bcrypt.hash("admin123", 10);

      await pool.query(
        `INSERT INTO admins (username, password_hash, role, is_active) 
         VALUES ($1, $2, $3, $4)`,
        ["admin", hashedPassword, "admin", true]
      );

      console.log("默认管理员账户已创建: admin / admin123", hashedPassword);
    } else {
      console.log("管理员账户已存在");
    }
  } catch (error) {
    console.error("初始化管理员账户失败:", error);
  }
}

module.exports = initAdmin;

const Router = require("koa-router");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { adminAuth } = require("../middleware/auth");
const pool = require("../../config/database");

const router = new Router();

// 管理员登录
router.post("/login", async (ctx) => {
  const { username, password } = ctx.request.body;

  if (!username || !password) {
    ctx.status = 400;
    ctx.body = {
      code: 400,
      message: "用户名和密码不能为空",
      data: null,
    };
    return;
  }

  try {
    const result = await pool.query(
      "SELECT * FROM admins WHERE username = $1 AND is_active = true",
      [username]
    );

    if (result.rows.length === 0) {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: "用户名或密码错误",
        data: null,
      };
      return;
    }

    const admin = result.rows[0];
    const isValidPassword = await bcrypt.compare(password, admin.password_hash);

    if (!isValidPassword) {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: "用户名或密码错误",
        data: null,
      };
      return;
    }

    // 更新最后登录时间
    await pool.query(
      "UPDATE admins SET last_login = CURRENT_TIMESTAMP WHERE id = $1",
      [admin.id]
    );

    // 生成JWT token
    const token = jwt.sign(
      { adminId: admin.id, username: admin.username },
      process.env.JWT_SECRET,
      { expiresIn: "8h" }
    );

    // 设置HTTP-only cookie
    const maxAge = 8 * 60 * 60 * 1000; // 8小时，以毫秒为单位
    ctx.cookies.set("admin_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production", // 生产环境使用HTTPS
      sameSite: "strict",
      maxAge: maxAge,
      domain: process.env.COOKIE_DOMAIN || undefined,
    });

    ctx.body = {
      code: 200,
      message: "登录成功",
      data: {
        admin: {
          id: admin.id,
          username: admin.username,
          role: admin.role,
        },
      },
    };
  } catch (error) {
    console.error("管理员登录错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "登录失败",
      data: null,
    };
  }
});

// 管理员登出
router.post("/logout", async (ctx) => {
  try {
    // 清除HTTP-only cookie
    ctx.cookies.set("admin_token", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: 0,
      domain: process.env.COOKIE_DOMAIN || undefined,
    });

    ctx.body = {
      code: 200,
      message: "登出成功",
      data: null,
    };
  } catch (error) {
    console.error("管理员登出错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "登出失败",
      data: null,
    };
  }
});

// 检查管理员认证状态
router.get("/me", adminAuth, async (ctx) => {
  try {
    ctx.body = {
      code: 200,
      message: "获取管理员信息成功",
      data: {
        admin: {
          id: ctx.admin.id,
          username: ctx.admin.username,
          role: ctx.admin.role,
        },
      },
    };
  } catch (error) {
    console.error("获取管理员信息错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "获取管理员信息失败",
      data: null,
    };
  }
});

module.exports = router;

const Router = require("koa-router");
const { adminAuth } = require("../middleware/auth");
const pool = require("../../config/database");

const router = new Router();

// 获取当前用户信息
router.get("/profile", adminAuth, async (ctx) => {
  ctx.body = {
    code: 200,
    message: "获取用户信息成功",
    data: ctx.user,
  };
});

// 获取所有用户信息列表
router.get("/list", adminAuth, async (ctx) => {
  const { page = 1, limit = 10, search = "" } = ctx.query;
  const offset = (page - 1) * limit;

  try {
    let countQuery = "SELECT COUNT(*) FROM users";
    let dataQuery = `
      SELECT 
        id,
        user_id,
        openid,
        nickname,
        avatar_url,
        sound_enabled,
        activation_code,
        created_at,
        updated_at
      FROM users
    `;

    const queryParams = [];

    // 如果有搜索条件，添加WHERE子句
    if (search) {
      const searchCondition = ` WHERE (nickname ILIKE $1 OR user_id::text ILIKE $1 OR activation_code ILIKE $1)`;
      countQuery += searchCondition;
      dataQuery += searchCondition;
      queryParams.push(`%${search}%`);
    }

    // 添加排序和分页
    dataQuery += ` ORDER BY created_at DESC LIMIT $${
      queryParams.length + 1
    } OFFSET $${queryParams.length + 2}`;
    queryParams.push(parseInt(limit), parseInt(offset));

    // 执行查询
    const [countResult, dataResult] = await Promise.all([
      pool.query(countQuery, search ? [`%${search}%`] : []),
      pool.query(dataQuery, queryParams),
    ]);

    const total = parseInt(countResult.rows[0].count);
    const totalPages = Math.ceil(total / limit);

    ctx.body = {
      code: 200,
      message: "获取用户列表成功",
      data: {
        users: dataResult.rows,
        pagination: {
          current_page: parseInt(page),
          per_page: parseInt(limit),
          total: total,
          total_pages: totalPages,
          has_next: page < totalPages,
          has_prev: page > 1,
        },
      },
    };
  } catch (error) {
    console.error("获取用户列表错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "获取用户列表失败",
      data: null,
    };
  }
});

// 根据用户ID获取单个用户详细信息
router.get("/:userId", adminAuth, async (ctx) => {
  const { userId } = ctx.params;

  try {
    const result = await pool.query(
      `SELECT 
        id,
        user_id,
        openid,
        nickname,
        avatar_url,
        sound_enabled,
        activation_code,
        created_at,
        updated_at
      FROM users 
      WHERE id = $1`,
      [userId]
    );

    if (result.rows.length === 0) {
      ctx.status = 404;
      ctx.body = {
        code: 404,
        message: "用户不存在",
        data: null,
      };
      return;
    }

    ctx.body = {
      code: 200,
      message: "获取用户信息成功",
      data: result.rows[0],
    };
  } catch (error) {
    console.error("获取用户信息错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "获取用户信息失败",
      data: null,
    };
  }
});

// 更新用户信息
router.put("/profile", adminAuth, async (ctx) => {
  const { nickname, avatar_url, sound_enabled } = ctx.request.body;
  const userId = ctx.user.id;

  try {
    const result = await pool.query(
      `UPDATE users 
       SET nickname = COALESCE($1, nickname), 
           avatar_url = COALESCE($2, avatar_url), 
           sound_enabled = COALESCE($3, sound_enabled),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 
       RETURNING id, user_id, nickname, avatar_url, sound_enabled`,
      [nickname, avatar_url, sound_enabled, userId]
    );

    ctx.body = {
      code: 200,
      message: "更新用户信息成功",
      data: result.rows[0],
    };
  } catch (error) {
    console.error("更新用户信息错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "更新用户信息失败",
      data: null,
    };
  }
});

// 绑定激活码
router.post("/activation", adminAuth, async (ctx) => {
  const { activation_code } = ctx.request.body;
  const userId = ctx.user.id;

  if (!activation_code) {
    ctx.status = 400;
    ctx.body = {
      code: 400,
      message: "请输入激活码",
      data: null,
    };
    return;
  }

  try {
    // 检查激活码是否已被使用
    const codeCheck = await pool.query(
      "SELECT id FROM users WHERE activation_code = $1 AND id != $2",
      [activation_code, userId]
    );

    if (codeCheck.rows.length > 0) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: "激活码已被使用",
        data: null,
      };
      return;
    }

    // 更新用户激活码
    await pool.query(
      "UPDATE users SET activation_code = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2",
      [activation_code, userId]
    );

    ctx.body = {
      code: 200,
      message: "激活码绑定成功",
      data: null,
    };
  } catch (error) {
    console.error("激活码绑定错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "激活码绑定失败",
      data: null,
    };
  }
});

module.exports = router;

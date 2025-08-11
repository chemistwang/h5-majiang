const Router = require("koa-router");
const { auth, adminAuth } = require("../middleware/auth");
const pool = require("../../config/database");

const router = new Router();

// 激活码生成工具函数
function generateActivationCode() {
  // 游戏风格激活码：3组4位字符，用连字符分隔，如：MJ6K-8X9C-7P2A
  // 字符集：去除易混淆字符（0,O,1,I,L），使用数字和大写字母
  const chars = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
  const segments = [];
  
  for (let i = 0; i < 3; i++) {
    let segment = '';
    for (let j = 0; j < 4; j++) {
      segment += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    segments.push(segment);
  }
  
  return segments.join('-');
}

// 验证激活码是否已存在
async function isActivationCodeExists(code) {
  const result = await pool.query(
    "SELECT id FROM users WHERE activation_code = $1",
    [code]
  );
  return result.rows.length > 0;
}

// 生成唯一激活码
async function generateUniqueActivationCode() {
  let code;
  let attempts = 0;
  const maxAttempts = 10;
  
  do {
    code = generateActivationCode();
    attempts++;
    
    if (attempts >= maxAttempts) {
      throw new Error('生成激活码失败，请重试');
    }
  } while (await isActivationCodeExists(code));
  
  return code;
}

// 获取当前用户信息 (普通用户可访问)
router.get("/profile", auth, async (ctx) => {
  try {
    // 查询用户完整信息，包括激活码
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
      [ctx.user.id]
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

// 更新用户信息 (普通用户可访问)
router.put("/profile", auth, async (ctx) => {
  const { nickname, avatar_url } = ctx.request.body;
  const userId = ctx.user.id;

  try {
    const result = await pool.query(
      `UPDATE users 
       SET nickname = COALESCE($1, nickname), 
           avatar_url = COALESCE($2, avatar_url),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $4 
       RETURNING id, user_id, nickname, avatar_url`,
      [nickname, avatar_url, userId]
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

// 根据会员ID获取激活码 (无需令牌)
router.get("/activation", async (ctx) => {
  const { user_id } = ctx.query;

  if (!user_id) {
    ctx.status = 400;
    ctx.body = {
      code: 400,
      message: "请提供会员ID",
      data: null,
    };
    return;
  }

  try {
    const result = await pool.query(
      "SELECT user_id, activation_code, nickname FROM users WHERE user_id = $1",
      [user_id]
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

    const user = result.rows[0];

    ctx.body = {
      code: 200,
      message: "获取激活码成功",
      data: {
        user_id: user.user_id,
        nickname: user.nickname,
        activation_code: user.activation_code,
        has_activation_code: !!user.activation_code,
      },
    };
  } catch (error) {
    console.error("获取激活码错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "获取激活码失败",
      data: null,
    };
  }
});

// 绑定激活码 (普通用户可访问)
router.post("/activation", auth, async (ctx) => {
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

// 为指定用户生成并绑定激活码 (管理员功能)
router.post("/:userId/generate-activation", adminAuth, async (ctx) => {
  const { userId } = ctx.params;

  try {
    // 检查用户是否存在
    const userCheck = await pool.query("SELECT id, activation_code, nickname FROM users WHERE id = $1", [userId]);
    
    if (userCheck.rows.length === 0) {
      ctx.status = 404;
      ctx.body = {
        code: 404,
        message: "用户不存在",
        data: null,
      };
      return;
    }

    const user = userCheck.rows[0];
    
    // 检查用户是否已有激活码
    if (user.activation_code) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: `用户已绑定激活码：${user.activation_code}`,
        data: {
          existing_code: user.activation_code
        },
      };
      return;
    }

    // 生成唯一激活码
    const activationCode = await generateUniqueActivationCode();
    
    // 更新用户激活码
    const result = await pool.query(
      `UPDATE users 
       SET activation_code = $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2 
       RETURNING id, user_id, nickname, activation_code, updated_at`,
      [activationCode, userId]
    );

    console.log(`✅ 为用户 ${user.nickname || '未设置'} (ID: ${userId}) 生成激活码: ${activationCode}`);

    ctx.body = {
      code: 200,
      message: "激活码生成并绑定成功",
      data: {
        user_id: result.rows[0].id,
        user_nickname: result.rows[0].nickname || '未设置',
        activation_code: result.rows[0].activation_code,
        updated_at: result.rows[0].updated_at
      },
    };

  } catch (error) {
    console.error("生成激活码错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: error.message || "生成激活码失败",
      data: null,
    };
  }
});

// 删除指定用户的激活码 (管理员功能)
router.delete("/:userId/activation-code", adminAuth, async (ctx) => {
  const { userId } = ctx.params;

  try {
    // 检查用户是否存在以及是否有激活码
    const userCheck = await pool.query(
      "SELECT id, activation_code, nickname, user_id FROM users WHERE id = $1", 
      [userId]
    );
    
    if (userCheck.rows.length === 0) {
      ctx.status = 404;
      ctx.body = {
        code: 404,
        message: "用户不存在",
        data: null,
      };
      return;
    }

    const user = userCheck.rows[0];
    
    // 检查用户是否有激活码
    if (!user.activation_code) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: "用户没有激活码",
        data: null,
      };
      return;
    }

    const originalCode = user.activation_code;
    
    // 删除激活码（设置为NULL）
    const result = await pool.query(
      `UPDATE users 
       SET activation_code = NULL, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1 
       RETURNING id, user_id, nickname, activation_code, updated_at`,
      [userId]
    );

    console.log(`🗑️ 已删除用户 ${user.nickname || '未设置'} (ID: ${userId}) 的激活码: ${originalCode}`);

    ctx.body = {
      code: 200,
      message: "激活码删除成功",
      data: {
        user_id: result.rows[0].id,
        user_nickname: result.rows[0].nickname || '未设置',
        deleted_activation_code: originalCode,
        updated_at: result.rows[0].updated_at
      },
    };

  } catch (error) {
    console.error("删除激活码错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "删除激活码失败",
      data: null,
    };
  }
});

// 根据用户ID获取单个用户详细信息 (动态路由放最后，避免匹配冲突)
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

module.exports = router;

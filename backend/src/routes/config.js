const Router = require("koa-router");
const { adminAuth } = require("../middleware/auth");
const pool = require("../../config/database");

const router = new Router();

// 获取所有系统配置
router.get("/", adminAuth, async (ctx) => {
  try {
    const query = "SELECT * FROM system_configs ORDER BY id";
    const result = await pool.query(query);

    ctx.body = {
      code: 200,
      message: "获取配置成功",
      data: result.rows,
    };
  } catch (error) {
    console.error("获取配置错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "获取配置失败",
      data: null,
    };
  }
});

// 获取特定配置
router.get("/:key", async (ctx) => {
  try {
    const { key } = ctx.params;
    
    const query = "SELECT * FROM system_configs WHERE config_key = $1";
    const result = await pool.query(query, [key]);
    
    if (result.rows.length === 0) {
      ctx.status = 404;
      ctx.body = {
        code: 404,
        message: "配置不存在",
        data: null,
      };
      return;
    }

    ctx.body = {
      code: 200,
      message: "获取配置成功",
      data: result.rows[0],
    };
  } catch (error) {
    console.error("获取配置错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "获取配置失败",
      data: null,
    };
  }
});

// 更新配置
router.put("/:key", adminAuth, async (ctx) => {
  try {
    const { key } = ctx.params;
    const { config_value } = ctx.request.body;

    if (!config_value) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: "配置值不能为空",
        data: null,
      };
      return;
    }

    // 检查配置是否存在
    const existsQuery = "SELECT id FROM system_configs WHERE config_key = $1";
    const existsResult = await pool.query(existsQuery, [key]);

    if (existsResult.rows.length === 0) {
      ctx.status = 404;
      ctx.body = {
        code: 404,
        message: "配置不存在",
        data: null,
      };
      return;
    }

    // 更新配置
    const updateQuery = `
      UPDATE system_configs 
      SET config_value = $1, updated_at = CURRENT_TIMESTAMP 
      WHERE config_key = $2 
      RETURNING *
    `;
    const result = await pool.query(updateQuery, [config_value, key]);

    ctx.body = {
      code: 200,
      message: "更新配置成功",
      data: result.rows[0],
    };
  } catch (error) {
    console.error("更新配置错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "更新配置失败",
      data: null,
    };
  }
});

// 创建新配置
router.post("/", adminAuth, async (ctx) => {
  try {
    const { config_key, config_value, description } = ctx.request.body;

    if (!config_key || !config_value) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: "配置键和值不能为空",
        data: null,
      };
      return;
    }

    // 检查是否已存在
    const existsQuery = "SELECT id FROM system_configs WHERE config_key = $1";
    const existsResult = await pool.query(existsQuery, [config_key]);

    if (existsResult.rows.length > 0) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: "配置键已存在",
        data: null,
      };
      return;
    }

    // 创建新配置
    const insertQuery = `
      INSERT INTO system_configs (config_key, config_value, description) 
      VALUES ($1, $2, $3) 
      RETURNING *
    `;
    const result = await pool.query(insertQuery, [config_key, config_value, description]);

    ctx.body = {
      code: 200,
      message: "创建配置成功",
      data: result.rows[0],
    };
  } catch (error) {
    console.error("创建配置错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "创建配置失败",
      data: null,
    };
  }
});

module.exports = router;
const Router = require('koa-router');
const { auth } = require('../middleware/auth');
const pool = require('../../config/database');

const router = new Router();

// 获取分类下的关卡列表
router.get('/category/:categoryId', auth, async (ctx) => {
  const categoryId = ctx.params.categoryId;
  const userId = ctx.user.id;

  try {
    const result = await pool.query(
      `SELECT l.*, 
              COALESCE(up.is_completed, false) as is_completed,
              COALESCE(up.current_question, 1) as current_question,
              COALESCE(up.correct_count, 0) as correct_count
       FROM levels l
       LEFT JOIN user_progress up ON l.id = up.level_id AND up.user_id = $1
       WHERE l.category_id = $2
       ORDER BY l.level_number ASC`,
      [userId, categoryId]
    );

    ctx.body = {
      code: 200,
      message: '获取关卡列表成功',
      data: result.rows
    };

  } catch (error) {
    console.error('获取关卡列表错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '获取关卡列表失败',
      data: null
    };
  }
});

// 获取关卡详情
router.get('/:id', auth, async (ctx) => {
  const levelId = ctx.params.id;
  const userId = ctx.user.id;

  try {
    const result = await pool.query(
      `SELECT l.*, c.name as category_name, c.code as category_code,
              up.is_completed, up.current_question, up.correct_count
       FROM levels l
       JOIN categories c ON l.category_id = c.id
       LEFT JOIN user_progress up ON l.id = up.level_id AND up.user_id = $1
       WHERE l.id = $2`,
      [userId, levelId]
    );

    if (result.rows.length === 0) {
      ctx.status = 404;
      ctx.body = {
        code: 404,
        message: '关卡不存在',
        data: null
      };
      return;
    }

    ctx.body = {
      code: 200,
      message: '获取关卡详情成功',
      data: result.rows[0]
    };

  } catch (error) {
    console.error('获取关卡详情错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '获取关卡详情失败',
      data: null
    };
  }
});

module.exports = router;
const Router = require('koa-router');
const { auth } = require('../middleware/auth');
const pool = require('../../config/database');

const router = new Router();

// 获取关卡题目列表
router.get('/level/:levelId', auth, async (ctx) => {
  const levelId = ctx.params.levelId;

  try {
    const result = await pool.query(
      `SELECT id, question_image_url, option_a_image, option_b_image, 
              option_c_image, option_d_image, sort_order
       FROM questions 
       WHERE level_id = $1 
       ORDER BY sort_order ASC`,
      [levelId]
    );

    ctx.body = {
      code: 200,
      message: '获取题目列表成功',
      data: result.rows
    };

  } catch (error) {
    console.error('获取题目列表错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '获取题目列表失败',
      data: null
    };
  }
});

// 获取题目详情（包含答案和解析）
router.get('/:id', auth, async (ctx) => {
  const questionId = ctx.params.id;

  try {
    const result = await pool.query(
      'SELECT * FROM questions WHERE id = $1',
      [questionId]
    );

    if (result.rows.length === 0) {
      ctx.status = 404;
      ctx.body = {
        code: 404,
        message: '题目不存在',
        data: null
      };
      return;
    }

    ctx.body = {
      code: 200,
      message: '获取题目详情成功',
      data: result.rows[0]
    };

  } catch (error) {
    console.error('获取题目详情错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '获取题目详情失败',
      data: null
    };
  }
});

module.exports = router;
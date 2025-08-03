const Router = require('koa-router');
const { auth } = require('../middleware/auth');
const pool = require('../../config/database');

const router = new Router();

// 获取错题列表（按分类）
router.get('/category/:categoryId', auth, async (ctx) => {
  const categoryId = ctx.params.categoryId;
  const userId = ctx.user.id;

  try {
    const result = await pool.query(
      `SELECT wq.*, q.question_image_url, q.option_a_image, q.option_b_image,
              q.option_c_image, q.option_d_image, q.correct_answer, q.explanation
       FROM wrong_questions wq
       JOIN questions q ON wq.question_id = q.id
       WHERE wq.user_id = $1 AND wq.category_id = $2 AND wq.is_mastered = false
       ORDER BY wq.last_wrong_at DESC`,
      [userId, categoryId]
    );

    ctx.body = {
      code: 200,
      message: '获取错题列表成功',
      data: result.rows
    };

  } catch (error) {
    console.error('获取错题列表错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '获取错题列表失败',
      data: null
    };
  }
});

// 标记错题为已掌握
router.post('/master', auth, async (ctx) => {
  const { question_id } = ctx.request.body;
  const userId = ctx.user.id;

  try {
    await pool.query(
      'UPDATE wrong_questions SET is_mastered = true WHERE user_id = $1 AND question_id = $2',
      [userId, question_id]
    );

    ctx.body = {
      code: 200,
      message: '标记已掌握成功',
      data: null
    };

  } catch (error) {
    console.error('标记已掌握错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '标记已掌握失败',
      data: null
    };
  }
});

module.exports = router;
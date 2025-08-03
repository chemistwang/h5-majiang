const Router = require('koa-router');
const { auth } = require('../middleware/auth');
const pool = require('../../config/database');

const router = new Router();

// 获取用户信息
router.get('/profile', auth, async (ctx) => {
  ctx.body = {
    code: 200,
    message: '获取用户信息成功',
    data: ctx.user
  };
});

// 更新用户信息
router.put('/profile', auth, async (ctx) => {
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
      message: '更新用户信息成功',
      data: result.rows[0]
    };

  } catch (error) {
    console.error('更新用户信息错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '更新用户信息失败',
      data: null
    };
  }
});

// 绑定激活码
router.post('/activation', auth, async (ctx) => {
  const { activation_code } = ctx.request.body;
  const userId = ctx.user.id;

  if (!activation_code) {
    ctx.status = 400;
    ctx.body = {
      code: 400,
      message: '请输入激活码',
      data: null
    };
    return;
  }

  try {
    // 检查激活码是否已被使用
    const codeCheck = await pool.query(
      'SELECT id FROM users WHERE activation_code = $1 AND id != $2',
      [activation_code, userId]
    );

    if (codeCheck.rows.length > 0) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: '激活码已被使用',
        data: null
      };
      return;
    }

    // 更新用户激活码
    await pool.query(
      'UPDATE users SET activation_code = $1, updated_at = CURRENT_TIMESTAMP WHERE id = $2',
      [activation_code, userId]
    );

    ctx.body = {
      code: 200,
      message: '激活码绑定成功',
      data: null
    };

  } catch (error) {
    console.error('激活码绑定错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '激活码绑定失败',
      data: null
    };
  }
});

// 获取用户统计数据
router.get('/stats', auth, async (ctx) => {
  const userId = ctx.user.id;

  try {
    // 获取总答题数
    const totalAnswers = await pool.query(
      'SELECT COUNT(*) as count FROM answer_records WHERE user_id = $1',
      [userId]
    );

    // 获取正确答题数
    const correctAnswers = await pool.query(
      'SELECT COUNT(*) as count FROM answer_records WHERE user_id = $1 AND is_correct = true',
      [userId]
    );

    // 获取已完成关卡数
    const completedLevels = await pool.query(
      'SELECT COUNT(*) as count FROM user_progress WHERE user_id = $1 AND is_completed = true',
      [userId]
    );

    // 获取错题数
    const wrongQuestions = await pool.query(
      'SELECT COUNT(*) as count FROM wrong_questions WHERE user_id = $1 AND is_mastered = false',
      [userId]
    );

    const stats = {
      total_answers: parseInt(totalAnswers.rows[0].count),
      correct_answers: parseInt(correctAnswers.rows[0].count),
      correct_rate: totalAnswers.rows[0].count > 0 
        ? Math.round((correctAnswers.rows[0].count / totalAnswers.rows[0].count) * 100) 
        : 0,
      completed_levels: parseInt(completedLevels.rows[0].count),
      wrong_questions: parseInt(wrongQuestions.rows[0].count)
    };

    ctx.body = {
      code: 200,
      message: '获取用户统计成功',
      data: stats
    };

  } catch (error) {
    console.error('获取用户统计错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '获取用户统计失败',
      data: null
    };
  }
});

module.exports = router;
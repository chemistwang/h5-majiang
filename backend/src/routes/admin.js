const Router = require('koa-router');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { adminAuth } = require('../middleware/auth');
const pool = require('../../config/database');

const router = new Router();

// 管理员登录
router.post('/login', async (ctx) => {
  const { username, password } = ctx.request.body;

  if (!username || !password) {
    ctx.status = 400;
    ctx.body = {
      code: 400,
      message: '用户名和密码不能为空',
      data: null
    };
    return;
  }

  try {
    const result = await pool.query(
      'SELECT * FROM admins WHERE username = $1 AND is_active = true',
      [username]
    );

    if (result.rows.length === 0) {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: '用户名或密码错误',
        data: null
      };
      return;
    }

    const admin = result.rows[0];
    const isValidPassword = await bcrypt.compare(password, admin.password_hash);

    if (!isValidPassword) {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: '用户名或密码错误',
        data: null
      };
      return;
    }

    // 更新最后登录时间
    await pool.query(
      'UPDATE admins SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
      [admin.id]
    );

    // 生成JWT token
    const token = jwt.sign(
      { adminId: admin.id, username: admin.username },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    ctx.body = {
      code: 200,
      message: '登录成功',
      data: {
        token,
        admin: {
          id: admin.id,
          username: admin.username,
          role: admin.role
        }
      }
    };

  } catch (error) {
    console.error('管理员登录错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '登录失败',
      data: null
    };
  }
});

// 获取统计数据
router.get('/stats', adminAuth, async (ctx) => {
  try {
    // 用户总数
    const userCount = await pool.query('SELECT COUNT(*) as count FROM users');
    
    // 题目总数
    const questionCount = await pool.query('SELECT COUNT(*) as count FROM questions');
    
    // 今日答题数
    const todayAnswers = await pool.query(
      `SELECT COUNT(*) as count FROM answer_records 
       WHERE DATE(created_at) = CURRENT_DATE`
    );
    
    // 总答题数
    const totalAnswers = await pool.query('SELECT COUNT(*) as count FROM answer_records');

    ctx.body = {
      code: 200,
      message: '获取统计数据成功',
      data: {
        user_count: parseInt(userCount.rows[0].count),
        question_count: parseInt(questionCount.rows[0].count),
        today_answers: parseInt(todayAnswers.rows[0].count),
        total_answers: parseInt(totalAnswers.rows[0].count)
      }
    };

  } catch (error) {
    console.error('获取统计数据错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '获取统计数据失败',
      data: null
    };
  }
});

module.exports = router;
const Router = require('koa-router');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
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

    // 设置HTTP-only cookie
    const maxAge = 8 * 60 * 60 * 1000; // 8小时，以毫秒为单位
    ctx.cookies.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // 生产环境使用HTTPS
      sameSite: 'strict',
      maxAge: maxAge,
      domain: process.env.COOKIE_DOMAIN || undefined
    });

    ctx.body = {
      code: 200,
      message: '登录成功',
      data: {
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

// 管理员登出
router.post('/logout', async (ctx) => {
  try {
    // 清除HTTP-only cookie
    ctx.cookies.set('admin_token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0,
      domain: process.env.COOKIE_DOMAIN || undefined
    });

    ctx.body = {
      code: 200,
      message: '登出成功',
      data: null
    };

  } catch (error) {
    console.error('管理员登出错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '登出失败',
      data: null
    };
  }
});

// 检查管理员认证状态
router.get('/me', adminAuth, async (ctx) => {
  try {
    ctx.body = {
      code: 200,
      message: '获取管理员信息成功',
      data: {
        admin: {
          id: ctx.admin.id,
          username: ctx.admin.username,
          role: ctx.admin.role
        }
      }
    };
  } catch (error) {
    console.error('获取管理员信息错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '获取管理员信息失败',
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

// 获取题目列表
router.get('/questions', adminAuth, async (ctx) => {
  try {
    const { category_id, level_id, page = 1, limit = 20 } = ctx.query;
    const offset = (page - 1) * limit;
    
    let whereClause = '';
    let params = [];
    let paramIndex = 1;
    
    if (category_id) {
      whereClause += ` WHERE q.category_id = $${paramIndex}`;
      params.push(category_id);
      paramIndex++;
    }
    
    if (level_id) {
      whereClause += category_id ? ` AND q.level_id = $${paramIndex}` : ` WHERE q.level_id = $${paramIndex}`;
      params.push(level_id);
      paramIndex++;
    }
    
    // 获取题目总数
    const countQuery = `
      SELECT COUNT(*) as count 
      FROM questions q
      ${whereClause}
    `;
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);
    
    // 获取题目列表
    const query = `
      SELECT 
        q.*,
        c.name as category_name,
        l.name as level_name
      FROM questions q
      LEFT JOIN categories c ON q.category_id = c.id
      LEFT JOIN levels l ON q.level_id = l.id
      ${whereClause}
      ORDER BY q.category_id, q.level_id, q.sort_order, q.id
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;
    
    params.push(limit, offset);
    const result = await pool.query(query, params);
    
    ctx.body = {
      code: 200,
      message: '获取题目列表成功',
      data: {
        questions: result.rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / limit)
        }
      }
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

// 创建题目
router.post('/questions', adminAuth, async (ctx) => {
  try {
    const {
      category_id,
      question_image_url,
      option_a_image,
      option_b_image,
      option_c_image,
      option_d_image,
      correct_answer,
      explanation,
      audio_url,
      difficulty = 1,
      sort_order = 0
    } = ctx.request.body;
    
    // 验证必填字段
    if (!category_id || !question_image_url || 
        !option_a_image || !option_b_image || !option_c_image || !option_d_image ||
        !correct_answer) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: '请填写所有必填字段',
        data: null
      };
      return;
    }
    
    // 验证正确答案
    if (!['A', 'B', 'C', 'D'].includes(correct_answer)) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: '正确答案必须是A、B、C、D中的一个',
        data: null
      };
      return;
    }
    
    // 生成UUID作为level_id
    const level_id = uuidv4();
    
    const result = await pool.query(
      `INSERT INTO questions (
        category_id, level_id, question_image_url, 
        option_a_image, option_b_image, option_c_image, option_d_image,
        correct_answer, explanation, audio_url, difficulty, sort_order
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12) 
      RETURNING *`,
      [
        category_id, level_id, question_image_url,
        option_a_image, option_b_image, option_c_image, option_d_image,
        correct_answer, explanation, audio_url, difficulty, sort_order
      ]
    );
    
    ctx.body = {
      code: 200,
      message: '创建题目成功',
      data: result.rows[0]
    };
    
  } catch (error) {
    console.error('创建题目错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '创建题目失败',
      data: null
    };
  }
});

// 更新题目
router.put('/questions/:id', adminAuth, async (ctx) => {
  try {
    const { id } = ctx.params;
    const {
      category_id,
      level_id,
      question_image_url,
      option_a_image,
      option_b_image,
      option_c_image,
      option_d_image,
      correct_answer,
      explanation,
      audio_url,
      difficulty,
      sort_order
    } = ctx.request.body;
    
    // 验证题目是否存在
    const existsResult = await pool.query('SELECT id FROM questions WHERE id = $1', [id]);
    if (existsResult.rows.length === 0) {
      ctx.status = 404;
      ctx.body = {
        code: 404,
        message: '题目不存在',
        data: null
      };
      return;
    }
    
    // 验证正确答案
    if (correct_answer && !['A', 'B', 'C', 'D'].includes(correct_answer)) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: '正确答案必须是A、B、C、D中的一个',
        data: null
      };
      return;
    }
    
    const result = await pool.query(
      `UPDATE questions SET 
        category_id = COALESCE($1, category_id),
        level_id = COALESCE($2, level_id),
        question_image_url = COALESCE($3, question_image_url),
        option_a_image = COALESCE($4, option_a_image),
        option_b_image = COALESCE($5, option_b_image),
        option_c_image = COALESCE($6, option_c_image),
        option_d_image = COALESCE($7, option_d_image),
        correct_answer = COALESCE($8, correct_answer),
        explanation = COALESCE($9, explanation),
        audio_url = COALESCE($10, audio_url),
        difficulty = COALESCE($11, difficulty),
        sort_order = COALESCE($12, sort_order)
      WHERE id = $13 
      RETURNING *`,
      [
        category_id, level_id, question_image_url,
        option_a_image, option_b_image, option_c_image, option_d_image,
        correct_answer, explanation, audio_url, difficulty, sort_order, id
      ]
    );
    
    ctx.body = {
      code: 200,
      message: '更新题目成功',
      data: result.rows[0]
    };
    
  } catch (error) {
    console.error('更新题目错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '更新题目失败',
      data: null
    };
  }
});

// 删除题目
router.delete('/questions/:id', adminAuth, async (ctx) => {
  try {
    const { id } = ctx.params;
    
    // 验证题目是否存在
    const existsResult = await pool.query('SELECT id FROM questions WHERE id = $1', [id]);
    if (existsResult.rows.length === 0) {
      ctx.status = 404;
      ctx.body = {
        code: 404,
        message: '题目不存在',
        data: null
      };
      return;
    }
    
    await pool.query('DELETE FROM questions WHERE id = $1', [id]);
    
    ctx.body = {
      code: 200,
      message: '删除题目成功',
      data: null
    };
    
  } catch (error) {
    console.error('删除题目错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '删除题目失败',
      data: null
    };
  }
});

// 获取单个题目详情
router.get('/questions/:id', adminAuth, async (ctx) => {
  try {
    const { id } = ctx.params;
    
    const result = await pool.query(
      `SELECT 
        q.*,
        c.name as category_name,
        l.name as level_name
      FROM questions q
      LEFT JOIN categories c ON q.category_id = c.id
      LEFT JOIN levels l ON q.level_id = l.id
      WHERE q.id = $1`,
      [id]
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
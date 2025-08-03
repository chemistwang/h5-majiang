const Router = require('koa-router');
const pool = require('../../config/database');

const router = new Router();

// 获取所有分类
router.get('/', async (ctx) => {
  try {
    const result = await pool.query(
      `SELECT id, name, code, description, sort_order 
       FROM categories 
       WHERE is_active = true 
       ORDER BY sort_order ASC`
    );

    ctx.body = {
      code: 200,
      message: '获取分类列表成功',
      data: result.rows
    };

  } catch (error) {
    console.error('获取分类列表错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '获取分类列表失败',
      data: null
    };
  }
});

// 获取分类详情
router.get('/:id', async (ctx) => {
  const categoryId = ctx.params.id;

  try {
    const result = await pool.query(
      'SELECT * FROM categories WHERE id = $1 AND is_active = true',
      [categoryId]
    );

    if (result.rows.length === 0) {
      ctx.status = 404;
      ctx.body = {
        code: 404,
        message: '分类不存在',
        data: null
      };
      return;
    }

    ctx.body = {
      code: 200,
      message: '获取分类详情成功',
      data: result.rows[0]
    };

  } catch (error) {
    console.error('获取分类详情错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '获取分类详情失败',
      data: null
    };
  }
});

module.exports = router;
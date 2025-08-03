const Router = require('koa-router');
const pool = require('../../config/database');

const router = new Router();

// 获取电子书内容
router.get('/:type', async (ctx) => {
  const type = ctx.params.type;

  try {
    const result = await pool.query(
      `SELECT id, title, content, cover_image, page_count
       FROM ebooks 
       WHERE type = $1 AND is_active = true 
       ORDER BY sort_order ASC`,
      [type]
    );

    ctx.body = {
      code: 200,
      message: '获取电子书内容成功',
      data: result.rows
    };

  } catch (error) {
    console.error('获取电子书内容错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '获取电子书内容失败',
      data: null
    };
  }
});

module.exports = router;
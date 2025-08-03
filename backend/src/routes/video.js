const Router = require('koa-router');
const pool = require('../../config/database');

const router = new Router();

// 获取视频列表
router.get('/', async (ctx) => {
  try {
    const result = await pool.query(
      `SELECT id, title, description, video_url, thumbnail_url, duration, sort_order
       FROM videos 
       WHERE is_active = true 
       ORDER BY sort_order ASC`
    );

    ctx.body = {
      code: 200,
      message: '获取视频列表成功',
      data: result.rows
    };

  } catch (error) {
    console.error('获取视频列表错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '获取视频列表失败',
      data: null
    };
  }
});

module.exports = router;
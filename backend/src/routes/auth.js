const Router = require('koa-router');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const pool = require('../../config/database');

const router = new Router();
const { auth } = require('../middleware/auth');

// 微信登录
router.post('/wechat-login', async (ctx) => {
  const { code } = ctx.request.body;
  
  if (!code) {
    ctx.status = 400;
    ctx.body = {
      code: 400,
      message: '缺少微信授权码',
      data: null
    };
    return;
  }

  try {
    // 调用微信API获取openid
    const wechatResponse = await axios.get(
      `https://api.weixin.qq.com/sns/jscode2session`, {
        params: {
          appid: process.env.WECHAT_APP_ID,
          secret: process.env.WECHAT_APP_SECRET,
          js_code: code,
          grant_type: 'authorization_code'
        }
      }
    );

    const { openid, session_key } = wechatResponse.data;
    
    if (!openid) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: '微信登录失败',
        data: null
      };
      return;
    }

    // 查询或创建用户
    let userResult = await pool.query(
      'SELECT * FROM users WHERE openid = $1',
      [openid]
    );

    let user;
    if (userResult.rows.length === 0) {
      // 创建新用户
      const userId = await generateUserId();
      const insertResult = await pool.query(
        `INSERT INTO users (openid, user_id, created_at, updated_at) 
         VALUES ($1, $2, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP) 
         RETURNING *`,
        [openid, userId]
      );
      user = insertResult.rows[0];
    } else {
      user = userResult.rows[0];
    }

    // 生成JWT token
    const token = jwt.sign(
      { userId: user.id, openid: user.openid },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    // 设置HTTP-only cookie
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7天，以毫秒为单位
    ctx.cookies.set('token', token, {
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
        user: {
          id: user.id,
          user_id: user.user_id,
          nickname: user.nickname,
          avatar_url: user.avatar_url,
          sound_enabled: user.sound_enabled
        }
      }
    };

  } catch (error) {
    console.error('微信登录错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '登录服务异常',
      data: null
    };
  }
});

// 用户登出
router.post('/logout', async (ctx) => {
  try {
    // 清除HTTP-only cookie
    ctx.cookies.set('token', '', {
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
    console.error('用户登出错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '登出失败',
      data: null
    };
  }
});

// 检查认证状态
router.get('/me', auth, async (ctx) => {
  try {
    ctx.body = {
      code: 200,
      message: '获取用户信息成功',
      data: {
        user: {
          id: ctx.user.id,
          user_id: ctx.user.user_id,
          nickname: ctx.user.nickname,
          avatar_url: ctx.user.avatar_url,
          sound_enabled: ctx.user.sound_enabled
        }
      }
    };
  } catch (error) {
    console.error('获取用户信息错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '获取用户信息失败',
      data: null
    };
  }
});

// 生成用户ID的辅助函数
async function generateUserId() {
  const result = await pool.query('SELECT generate_user_id() as user_id');
  return result.rows[0].user_id;
}

module.exports = router;
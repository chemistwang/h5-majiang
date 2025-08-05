const jwt = require('jsonwebtoken');
const pool = require('../../config/database');

const auth = async (ctx, next) => {
  try {
    // 优先从cookie中获取token，其次从Authorization header
    let token = ctx.cookies.get('token');
    
    if (!token) {
      token = ctx.headers.authorization?.replace('Bearer ', '');
    }
    
    if (!token) {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: '未提供认证令牌',
        data: null
      };
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 验证用户是否存在
    const result = await pool.query(
      'SELECT id, openid, nickname, avatar_url, user_id, sound_enabled FROM users WHERE id = $1',
      [decoded.userId]
    );
    
    if (result.rows.length === 0) {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: '用户不存在',
        data: null
      };
      return;
    }
    
    ctx.user = result.rows[0];
    await next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: '无效的认证令牌',
        data: null
      };
    } else if (err.name === 'TokenExpiredError') {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: '认证令牌已过期',
        data: null
      };
    } else {
      throw err;
    }
  }
};

const adminAuth = async (ctx, next) => {
  try {
    // 优先从cookie中获取admin_token，其次从Authorization header
    let token = ctx.cookies.get('admin_token');
    
    if (!token) {
      token = ctx.headers.authorization?.replace('Bearer ', '');
    }
    
    if (!token) {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: '未提供认证令牌',
        data: null
      };
      return;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // 验证管理员是否存在
    const result = await pool.query(
      'SELECT id, username, role FROM admins WHERE id = $1 AND is_active = true',
      [decoded.adminId]
    );
    
    if (result.rows.length === 0) {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: '管理员不存在或已被禁用',
        data: null
      };
      return;
    }
    
    ctx.admin = result.rows[0];
    await next();
  } catch (err) {
    if (err.name === 'JsonWebTokenError') {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: '无效的认证令牌',
        data: null
      };
    } else if (err.name === 'TokenExpiredError') {
      ctx.status = 401;
      ctx.body = {
        code: 401,
        message: '认证令牌已过期',
        data: null
      };
    } else {
      throw err;
    }
  }
};

module.exports = { auth, adminAuth };
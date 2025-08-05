const Koa = require('koa');
const bodyParser = require('koa-bodyparser');
const cors = require('koa-cors');
const serve = require('koa-static');
const path = require('path');
require('dotenv').config();

const errorHandler = require('./middleware/errorHandler');
const authMiddleware = require('./middleware/auth');
const routes = require('./routes');
const initAdmin = require('./utils/initAdmin');

const app = new Koa();

// 中间件
app.use(errorHandler);
app.use(cors({
  origin: function(ctx) {
    // 允许的来源域名
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001', 
      'https://your-domain.com' // 替换为实际的生产域名
    ];
    
    if (process.env.NODE_ENV === 'development') {
      return ctx.headers.origin || '*';
    }
    
    return allowedOrigins.includes(ctx.headers.origin) ? ctx.headers.origin : false;
  },
  credentials: true, // 允许发送cookies
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'Accept']
}));
app.use(bodyParser());
app.use(serve(path.join(__dirname, '../uploads')));

// 路由
app.use(routes.routes());
app.use(routes.allowedMethods());

const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
  console.log(`麻将练习后端服务启动成功，端口: ${PORT}`);
  console.log(`环境: ${process.env.NODE_ENV || 'development'}`);
  
  // 初始化管理员账户
  await initAdmin();
});

module.exports = app;
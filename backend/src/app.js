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
app.use(cors());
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
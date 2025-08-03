# 麻将练习小程序部署指南

## 项目概述

本项目包含三个主要部分：
- **miniprogram/**: 微信小程序前端
- **backend/**: Node.js 后端 API 服务
- **admin/**: React 管理后台
- **database/**: PostgreSQL 数据库脚本

## 部署前准备

### 1. 环境要求
- Node.js 16+
- PostgreSQL 12+
- Redis 6+
- Nginx（可选，用于反向代理）

### 2. 数据库配置
```bash
# 创建数据库
createdb mahjong_practice

# 执行数据库脚本
psql -U postgres -d mahjong_practice -f database/migrations/001_create_tables.sql
psql -U postgres -d mahjong_practice -f database/seeds/001_initial_data.sql
```

## 后端部署

### 1. 安装依赖
```bash
cd backend
npm install
```

### 2. 环境配置
```bash
cp .env.example .env
# 编辑 .env 文件，配置数据库和Redis连接信息
```

### 3. 启动服务
```bash
# 开发环境
npm run dev

# 生产环境
npm start
```

### 4. 使用 PM2 管理进程（推荐）
```bash
# 安装 PM2
npm install -g pm2

# 启动服务
pm2 start src/app.js --name mahjong-backend

# 保存配置
pm2 save
pm2 startup
```

## 管理后台部署

### 1. 安装依赖
```bash
cd admin
npm install
```

### 2. 构建项目
```bash
npm run build
```

### 3. 部署静态文件
将 `dist/` 目录下的文件部署到 Web 服务器：

```bash
# 使用 Nginx
cp -r dist/* /var/www/html/admin/

# 或使用 serve 服务
npm install -g serve
serve -s dist -p 3001
```

### 4. Nginx 配置示例
```nginx
server {
    listen 80;
    server_name admin.example.com;
    
    root /var/www/html/admin;
    index index.html;
    
    # 处理前端路由
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # API 代理
    location /api/ {
        proxy_pass http://localhost:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

## 微信小程序部署

### 1. 配置小程序信息
在微信公众平台配置：
- AppID 和 AppSecret
- 服务器域名白名单
- 业务域名配置

### 2. 修改配置
编辑 `miniprogram/app.js`：
```javascript
globalData: {
  baseUrl: 'https://your-api-domain.com/api'
}
```

### 3. 上传代码
使用微信开发者工具上传代码并提交审核。

## 安全配置

### 1. 环境变量
确保以下环境变量已正确配置：
```bash
JWT_SECRET=your_very_secure_secret_key
WECHAT_APP_ID=your_wechat_app_id
WECHAT_APP_SECRET=your_wechat_app_secret
```

### 2. 数据库安全
- 使用强密码
- 限制数据库访问IP
- 定期备份数据

### 3. API 安全
- 启用 HTTPS
- 配置 CORS 白名单
- 实施请求频率限制

## 监控和维护

### 1. 日志监控
```bash
# 查看 PM2 日志
pm2 logs mahjong-backend

# 日志文件
tail -f /var/log/nginx/access.log
tail -f /var/log/nginx/error.log
```

### 2. 性能监控
- 配置 PM2 监控
- 使用 Redis 监控工具
- 数据库性能监控

### 3. 备份策略
```bash
# 数据库备份
pg_dump mahjong_practice > backup_$(date +%Y%m%d).sql

# 自动备份脚本
0 2 * * * /usr/bin/pg_dump mahjong_practice > /backup/db_$(date +\%Y\%m\%d).sql
```

## 故障排除

### 1. 常见问题
- **502 Bad Gateway**: 检查后端服务是否运行
- **数据库连接失败**: 检查数据库配置和网络连接
- **Redis 连接失败**: 检查 Redis 服务状态

### 2. 调试命令
```bash
# 检查服务状态
pm2 status
systemctl status postgresql
systemctl status redis

# 检查端口占用
netstat -tlnp | grep :3000
netstat -tlnp | grep :5432
netstat -tlnp | grep :6379
```

## 默认账号信息

### 管理后台
- 用户名: `admin`
- 密码: `admin123`

**重要**: 部署到生产环境前请务必修改默认密码！

## 更新部署

### 1. 后端更新
```bash
cd backend
git pull
npm install
pm2 restart mahjong-backend
```

### 2. 前端更新
```bash
cd admin
git pull
npm install
npm run build
cp -r dist/* /var/www/html/admin/
```

### 3. 小程序更新
使用微信开发者工具重新上传代码。

## 性能优化建议

1. **数据库优化**
   - 为常用查询创建索引
   - 定期分析查询性能
   - 配置连接池

2. **缓存策略**
   - 使用 Redis 缓存热点数据
   - 配置 CDN 加速静态资源

3. **代码优化**
   - 启用 gzip 压缩
   - 优化图片资源
   - 使用代码分割
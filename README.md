# 麻将练习小程序

一个综合性的麻将学习平台，包含拆塔练习、地方玩法学习等功能。

## 项目结构

```
majiang/
├── miniprogram/          # 微信小程序
├── backend/             # 后端API (Node.js + Koa)
├── admin/               # 管理后台 (React + Ant Design)
├── database/            # 数据库脚本
└── README.md
```

## 技术栈

- **小程序**: 原生微信小程序 + TDesign UI
- **后端**: Node.js + Koa + PostgreSQL + Redis
- **管理后台**: React + Ant Design + Vite

## 功能特性

### 小程序功能
- 拆塔练习
- 地方玩法学习（红中模式、卡五星、四川麻将、捉鸡模式）
- 错题集
- 麻将日历
- 财神方位
- 猜牌算牌视频
- 基础口诀电子书

### 管理后台功能
- 题目管理
- 用户管理
- 数据统计
- 内容管理

## 快速开始

### 1. 环境准备
- Node.js 16+
- PostgreSQL 12+
- Redis 6+

### 2. 后端启动
```bash
cd backend
npm install
cp .env.example .env
# 编辑 .env 配置文件
npm run dev
```

### 3. 管理后台启动
```bash
cd admin
npm install
npm run dev
```

### 4. 小程序开发
使用微信开发者工具导入 miniprogram 目录

## 数据库配置

详细的数据库表结构请参考 `database/migrations/` 目录下的SQL文件。

## 开发说明

项目采用前后端分离架构，API接口统一使用RESTful风格，响应格式为JSON。

## 许可证

MIT License
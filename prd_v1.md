# 麻将练习小程序全栈开发指令

## 项目概述

```
项目名称: 麻将练习小程序
核心功能: 麻将拆塔练习 + 地方玩法练习 + 辅助工具
答题形式: 展示麻将牌型图片，用户选择单个麻将牌
```

## 技术架构

```
微信小程序: 原生开发 + TDesign UI
后端API: Node.js + Koa + PostgreSQL + Redis
管理后台: React + Ant Design + Vite
```

## 功能需求详细规划

### 微信小程序页面结构

#### 1. 首页 (pages/index)

```
┌─────────────────────────────────┐
│ 头像 + 用户ID                    │
├─────────────────────────────────┤
│ [拆塔练习] [算牌神器]             │
├─────────────────────────────────┤
│ 地方玩法:                       │
│ [红中模式] [卡五星]              │
│ [四川麻将] [捉鸡模式]            │
├─────────────────────────────────┤
│ 更多功能:                       │
│ [错题集] [麻将日历] [财神方位]   │
│ [猜牌算牌] [基础口诀] [口诀详情] │
└─────────────────────────────────┘
```

#### 2. 答题界面 (pages/question)

```
适用于: 拆塔练习 + 地方玩法4个模块
┌─────────────────────────────────┐
│ 关卡进度: ●●●○○○ (3/6)           │
├─────────────────────────────────┤
│                                 │
│    [麻将牌型图片]                │
│                                 │
├─────────────────────────────────┤
│ A.[牌1] ❌/✅  B.[牌2] ❌/✅      │
│ C.[牌3] ❌/✅  D.[牌4] ❌/✅      │
├─────────────────────────────────┤
│ [解答内容] [播放声音按钮]        │
├─────────────────────────────────┤
│ [首页][静音][激活码][选关][下一关]│
└─────────────────────────────────┘
```

#### 3. 其他功能页面

- **错题集** (pages/mistakes): 按玩法分类显示错题
- **麻将日历** (pages/calendar): 显示日历图片
- **财神方位** (pages/compass): 调用指南针功能
- **猜牌算牌** (pages/videos): 视频列表页
- **基础口诀/口诀详情** (pages/ebook): 电子书阅读

### 数据库设计

```sql
-- 用户表
users (
  id SERIAL PRIMARY KEY,
  openid VARCHAR(100) UNIQUE NOT NULL,
  nickname VARCHAR(100),
  avatar_url TEXT,
  user_id VARCHAR(50) UNIQUE, -- 显示用ID
  activation_code VARCHAR(50), -- 激活码
  sound_enabled BOOLEAN DEFAULT true, -- 音效开关
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 题目分类表
categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL, -- 拆塔练习/红中模式/卡五星/四川麻将/捉鸡模式
  code VARCHAR(20) UNIQUE NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 0
);

-- 关卡表
levels (
  id SERIAL PRIMARY KEY,
  category_id INTEGER REFERENCES categories(id),
  level_number INTEGER NOT NULL,
  name VARCHAR(100),
  total_questions INTEGER DEFAULT 10,
  is_unlocked BOOLEAN DEFAULT false,
  unlock_condition TEXT -- 解锁条件描述
);

-- 题目表
questions (
  id SERIAL PRIMARY KEY,
  category_id INTEGER REFERENCES categories(id),
  level_id INTEGER REFERENCES levels(id),
  question_image_url TEXT NOT NULL, -- 题干麻将牌型图片
  option_a_image TEXT NOT NULL, -- 选项A麻将牌图片
  option_b_image TEXT NOT NULL,
  option_c_image TEXT NOT NULL,
  option_d_image TEXT NOT NULL,
  correct_answer CHAR(1) CHECK (correct_answer IN ('A','B','C','D')),
  explanation TEXT, -- 解答内容
  audio_url TEXT, -- 解答音频
  difficulty INTEGER DEFAULT 1,
  sort_order INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 用户答题记录
answer_records (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  question_id INTEGER REFERENCES questions(id),
  level_id INTEGER REFERENCES levels(id),
  user_answer CHAR(1),
  is_correct BOOLEAN,
  answer_time INTEGER, -- 答题用时(秒)
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 用户关卡进度
user_progress (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  level_id INTEGER REFERENCES levels(id),
  current_question INTEGER DEFAULT 1,
  correct_count INTEGER DEFAULT 0,
  total_questions INTEGER,
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 错题记录
wrong_questions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  question_id INTEGER REFERENCES questions(id),
  category_id INTEGER REFERENCES categories(id),
  wrong_count INTEGER DEFAULT 1,
  last_wrong_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  is_mastered BOOLEAN DEFAULT false
);

-- 视频资源表
videos (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  video_url TEXT NOT NULL,
  thumbnail_url TEXT,
  duration INTEGER, -- 视频时长(秒)
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 电子书表
ebooks (
  id SERIAL PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  type VARCHAR(20), -- basic_formula/formula_detail
  content TEXT, -- 富文本内容
  cover_image TEXT,
  page_count INTEGER,
  sort_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 管理员表
admins (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'admin',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP
);
```

## ClaudeCode 开发指令

### 第一阶段：项目架构搭建

```bash
ClaudeCode，请帮我创建一个麻将练习小程序的全栈项目：

【项目概述】
- 项目名称：麻将练习小程序
- 核心功能：麻将拆塔练习和地方玩法学习
- 答题形式：显示麻将牌型图片，选择对应的麻将牌选项

【技术栈】
- 小程序：原生微信小程序 + TDesign UI组件库
- 后端：Node.js + Koa + PostgreSQL + Redis
- 管理后台：React + Ant Design + Vite

【项目结构要求】
创建完整的项目目录结构：

1. 小程序目录 (miniprogram/)
   - 使用TDesign UI组件库
   - 页面：首页、答题页、错题集、麻将日历、财神方位、视频列表、电子书阅读
   - 工具类：API请求、图片预加载、音频播放

2. 后端目录 (backend/)
   - Koa框架搭建
   - PostgreSQL数据库连接
   - Redis缓存配置
   - 路由：用户、题目、关卡、错题、视频、电子书

3. 管理后台目录 (admin/)
   - React + Ant Design
   - Vite构建配置
   - 页面：题目管理、用户管理、数据统计

4. 数据库脚本 (database/)
   - PostgreSQL建表脚本
   - 初始数据脚本

请提供完整的项目初始化代码和配置文件。
```

### 第二阶段：后端 API 开发

```bash
ClaudeCode，请为麻将练习小程序开发后端API：

【API接口设计】

用户相关：
- POST /api/auth/wechat-login (微信登录)
- GET /api/user/profile (获取用户信息)
- PUT /api/user/profile (更新用户信息)
- POST /api/user/activation (激活码绑定)

题目和关卡：
- GET /api/categories (获取题目分类)
- GET /api/levels/:categoryId (获取分类下的关卡)
- GET /api/questions/:levelId (获取关卡题目)
- POST /api/answer/submit (提交答案)
- GET /api/progress/:levelId (获取关卡进度)

错题相关：
- GET /api/mistakes/:categoryId (按分类获取错题)
- POST /api/mistakes/master (标记已掌握)

其他功能：
- GET /api/videos (获取视频列表)
- GET /api/ebooks/:type (获取电子书内容)
- GET /api/calendar (获取麻将日历图片)

【数据库操作】
- 用户答题记录存储
- 关卡进度实时更新
- 错题统计分析
- 图片和音频资源管理

【技术要求】
- JWT身份验证
- 参数验证中间件
- 错误处理机制
- Redis缓存热点数据
- 文件上传处理
- API响应格式统一

请实现完整的后端API服务。
```

### 第三阶段：微信小程序开发

```bash
ClaudeCode，请开发微信小程序前端：

【页面实现要求】

1. 首页 (pages/index/index)
   - 顶部：用户头像和ID展示
   - 中部：2个按钮 "拆塔练习" 和 "算牌神器"（算牌神器暂时禁用）
   - 地方玩法区域：4个按钮 "红中模式"、"卡五星"、"四川麻将"、"捉鸡模式"
   - 更多功能区域：6个按钮 "错题集"、"麻将日历"、"财神方位"、"猜牌算牌"、"基础口诀"、"口诀详情"
   - 使用TDesign的Grid、Button、Avatar等组件

2. 答题页面 (pages/question/index)
   - 顶部：关卡进度指示器（使用TDesign Progress组件）
   - 中部：题干麻将牌型图片展示区域
   - 选项区域：4个选项，每个选项包含麻将牌图片，点击后显示✅或❌
   - 解答区域：正确答案的解答内容 + 音频播放按钮
   - 底部：5个按钮 "首页"、"静音"、"绑定激活码"、"选关卡"、"下一关"

3. 错题集页面 (pages/mistakes/index)
   - 顶部：玩法分类选择器（TDesign Tabs）
   - 列表：错题展示，每项显示题目缩略图和错误次数
   - 点击可重新练习

4. 其他功能页面
   - 麻将日历 (pages/calendar/index)：显示日历图片
   - 财神方位 (pages/compass/index)：调用微信指南针API
   - 视频列表 (pages/videos/index)：视频标题列表 + 立即观看按钮
   - 电子书 (pages/ebook/index)：富文本内容展示，支持翻页

【交互逻辑】
1. 答题流程：
   - 从首页进入对应玩法的答题页
   - 显示当前关卡的题目
   - 用户选择答案后显示对错反馈
   - 如果正确，显示解答内容和音频
   - 可以继续下一题或选择其他关卡

2. 进度管理：
   - 实时保存答题进度
   - 关卡解锁机制
   - 答题记录统计

3. 音频控制：
   - 全局静音开关
   - 解答音频播放
   - 背景音效控制

【技术实现】
- 使用TDesign UI组件库
- 图片预加载优化
- 音频播放管理
- 本地缓存策略
- 网络状态处理
- 微信API调用（指南针、音频等）

请确保所有页面都使用TDesign组件，界面美观且交互流畅。
```

### 第四阶段：管理后台开发

```bash
ClaudeCode，请开发React管理后台系统：

【页面功能】

1. 登录页面 (src/pages/Login)
   - 管理员登录表单
   - 使用Ant Design Form组件

2. 仪表盘 (src/pages/Dashboard)
   - 用户统计数据
   - 答题数据统计
   - 图表展示（使用ECharts或Ant Design Charts）

3. 题目管理 (src/pages/Questions)
   - 题目列表（Table组件，支持分页和搜索）
   - 添加/编辑题目（Modal弹窗表单）
   - 图片上传功能（Upload组件）
   - 批量导入题目（Excel上传）
   - 音频文件上传

4. 分类管理 (src/pages/Categories)
   - 分类列表和编辑
   - 排序功能

5. 关卡管理 (src/pages/Levels)
   - 关卡配置
   - 题目分配
   - 解锁条件设置

6. 用户管理 (src/pages/Users)
   - 用户列表
   - 答题记录查看
   - 激活码管理

7. 内容管理 (src/pages/Content)
   - 视频管理（标题、链接、缩略图）
   - 电子书内容编辑（富文本编辑器）
   - 日历图片管理

8. 数据统计 (src/pages/Statistics)
   - 答题正确率统计
   - 用户活跃度分析
   - 关卡通过率分析

【技术要求】
- 使用React Hooks
- Ant Design 5.x 组件库
- React Router 6 路由管理
- Axios API请求
- 状态管理（Context或Zustand）
- 富文本编辑器集成
- 图表组件集成
- 文件上传处理

【项目配置】
- Vite构建工具
- TypeScript支持
- ESLint代码规范
- 响应式布局

请实现完整的后台管理系统，确保功能完整且用户体验良好。
```

### 第五阶段：功能完善和优化

```bash
ClaudeCode，请完善项目的细节功能：

【小程序优化】
1. 图片资源管理
   - 麻将牌图片预加载
   - 图片缓存策略
   - 压缩和懒加载

2. 音频系统
   - 背景音乐管理
   - 音效播放
   - 静音功能实现

3. 用户体验
   - 答题动画效果
   - 加载状态提示
   - 错误处理机制
   - 网络异常处理

【后端优化】
1. 性能优化
   - 数据库查询优化
   - Redis缓存策略
   - 接口响应优化

2. 数据统计
   - 用户行为分析
   - 答题数据统计
   - 错题分析算法

【部署配置】
1. 生产环境配置
   - 数据库配置
   - Redis配置
   - 文件存储配置

2. 小程序配置
   - 域名白名单配置
   - 权限申请配置

请提供完整的优化方案和部署文档。
```

## 完整开发指令模板

```bash
ClaudeCode，我要开发一个麻将练习小程序，具体需求如下：

【项目概述】
- 项目名称：麻将练习小程序
- 主要功能：麻将拆塔练习和地方玩法学习
- 答题方式：展示麻将牌型图片，选择对应麻将牌选项

【技术栈】
- 小程序：原生微信小程序 + TDesign UI
- 后端：Node.js + Koa + PostgreSQL + Redis
- 管理后台：React + Ant Design + Vite

【首页布局（从上到下）】
1. 头像和用户ID
2. 两个按钮：拆塔练习 + 算牌神器
3. 地方玩法：红中模式 + 卡五星 + 四川麻将 + 捉鸡模式
4. 更多功能：错题集 + 麻将日历 + 财神方位 + 猜牌算牌 + 基础口诀 + 口诀详情

【答题界面（拆塔练习和4个地方玩法共用）】
1. 关卡进度显示
2. 题干：麻将牌型图片
3. 4个选项：每个选项是单个麻将牌图片
4. 选择后显示对错标识（✅或❌）
5. 正确答案的解答内容 + 音频播放
6. 底部5个按钮：首页 + 静音 + 绑定激活码 + 选关卡 + 下一关

【其他功能页面】
- 错题集：按玩法分类查看错题
- 麻将日历：显示日历图片
- 财神方位：调用指南针功能
- 猜牌算牌：视频列表（标题+立即观看按钮）
- 基础口诀/口诀详情：电子书阅读

【开发要求】
1. 请按分阶段开发，先搭建架构
2. 小程序使用TDesign UI组件
3. 后台使用Ant Design组件
4. 支持图片和音频文件上传管理
5. 完整的用户进度跟踪和错题统计
6. 响应式设计和良好的用户体验

请从项目初始化开始，逐步实现各个功能模块。
```

## 开发优先级

1. **第一阶段**：项目架构 + 用户系统 + 基础答题功能
2. **第二阶段**：完整答题流程 + 进度管理 + 错题系统
3. **第三阶段**：其他功能页面 + 管理后台基础功能
4. **第四阶段**：功能完善 + 性能优化 + 部署上线

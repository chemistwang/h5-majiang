-- 麻将练习小程序数据库表结构

-- 删除已存在的表（按依赖关系倒序删除）
DROP TABLE IF EXISTS questions CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS admins CASCADE;

-- 删除已存在的函数
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;
DROP FUNCTION IF EXISTS generate_user_id() CASCADE;

-- 用户表
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  openid VARCHAR(100) UNIQUE NOT NULL,
  nickname VARCHAR(100),
  avatar_url TEXT,
  user_id VARCHAR(50) UNIQUE, -- 显示用ID
  activation_code VARCHAR(50), -- 激活码
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 题目分类表
CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) NOT NULL, -- 拆塔练习/红中模式
  code VARCHAR(20) UNIQUE NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 题目表
CREATE TABLE questions (
    id SERIAL PRIMARY KEY,
    category_id INTEGER REFERENCES categories(id) ON DELETE CASCADE,
    level_id INTEGER NOT NULL CHECK (level_id > 0),  -- 正整数，不再为外键
    question_image_url TEXT NOT NULL, -- 题干麻将牌型图片
    option_a_image TEXT NOT NULL, -- 选项A麻将牌图片
    option_b_image TEXT NOT NULL,
    option_c_image TEXT NOT NULL,
    option_d_image TEXT NOT NULL,
    correct_answer CHAR(1) CHECK (correct_answer IN ('A','B','C','D')),
    explanation TEXT, -- 解答内容
    audio_url TEXT, -- 解答音频
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


-- 管理员表
CREATE TABLE admins (
  id SERIAL PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(20) DEFAULT 'admin',
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP
);

-- 系统配置表
CREATE TABLE system_configs (
  id SERIAL PRIMARY KEY,
  config_key VARCHAR(100) UNIQUE NOT NULL,
  config_value TEXT NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 创建索引
CREATE INDEX idx_users_openid ON users(openid);
CREATE INDEX idx_users_user_id ON users(user_id);
CREATE INDEX idx_questions_category_level ON questions(category_id, level_id);

-- 添加更新时间触发器
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_system_configs_updated_at BEFORE UPDATE ON system_configs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- 创建用户ID生成函数
CREATE OR REPLACE FUNCTION generate_user_id() RETURNS TEXT AS $$
DECLARE
    new_id TEXT;
    counter INTEGER := 0;
BEGIN
    LOOP
        new_id := 'MJ' || LPAD((EXTRACT(EPOCH FROM NOW())::INTEGER % 100000000)::TEXT, 8, '0');
        
        IF NOT EXISTS (SELECT 1 FROM users WHERE user_id = new_id) THEN
            RETURN new_id;
        END IF;
        
        counter := counter + 1;
        IF counter > 100 THEN
            new_id := 'MJ' || EXTRACT(EPOCH FROM NOW())::INTEGER || FLOOR(RANDOM() * 1000);
            EXIT;
        END IF;
    END LOOP;
    
    RETURN new_id;
END;
$$ LANGUAGE plpgsql;
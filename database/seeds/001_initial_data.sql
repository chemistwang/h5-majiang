-- 初始化基础数据

-- 清理已存在的数据（按依赖关系倒序删除）
DELETE FROM questions;
DELETE FROM categories;
DELETE FROM users;
DELETE FROM admins;
DELETE FROM system_configs;

-- 重置序列
ALTER SEQUENCE users_id_seq RESTART WITH 1;
ALTER SEQUENCE categories_id_seq RESTART WITH 1;
ALTER SEQUENCE questions_id_seq RESTART WITH 1;
ALTER SEQUENCE admins_id_seq RESTART WITH 1;
ALTER SEQUENCE system_configs_id_seq RESTART WITH 1;

-- 插入题目分类
INSERT INTO categories (name, code, description) VALUES
('拆塔练习', 'chaita', '麻将拆塔练习，提升基础技能'),
('红中模式', 'hongzhong', '红中麻将玩法练习');


-- 插入系统配置数据
INSERT INTO system_configs (config_key, config_value, description) VALUES
('free_question_limit', '10', '免费题目个数限制，超出此数量需要购买会员');

-- 插入管理员账户（密码：admin123，实际使用时应该加密）
INSERT INTO admins (username, password_hash, role) VALUES
('admin', '$2a$10$Ljev/0HPXAshN2h4X8iyT.rVlSdjaL9KeA24V4.I7uX3FlaDcHN.W', 'admin');
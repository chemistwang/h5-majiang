-- 初始化基础数据

-- 清理已存在的数据（按依赖关系倒序删除）
DELETE FROM answer_records;
DELETE FROM user_progress;
DELETE FROM wrong_questions;
DELETE FROM questions;
DELETE FROM levels;
DELETE FROM categories;
DELETE FROM users;
DELETE FROM videos;
DELETE FROM ebooks;
DELETE FROM admins;

-- 重置序列
ALTER SEQUENCE users_id_seq RESTART WITH 1;
ALTER SEQUENCE categories_id_seq RESTART WITH 1;
ALTER SEQUENCE levels_id_seq RESTART WITH 1;
ALTER SEQUENCE questions_id_seq RESTART WITH 1;
ALTER SEQUENCE answer_records_id_seq RESTART WITH 1;
ALTER SEQUENCE user_progress_id_seq RESTART WITH 1;
ALTER SEQUENCE wrong_questions_id_seq RESTART WITH 1;
ALTER SEQUENCE videos_id_seq RESTART WITH 1;
ALTER SEQUENCE ebooks_id_seq RESTART WITH 1;
ALTER SEQUENCE admins_id_seq RESTART WITH 1;

-- 插入题目分类
INSERT INTO categories (name, code, description, sort_order) VALUES
('拆塔练习', 'demolition', '麻将拆塔练习，提升基础技能', 1),
('红中模式', 'hongzhong', '红中麻将玩法练习', 2),

-- 插入示例题目（每个关卡的第一题）
INSERT INTO questions (category_id, level_id, question_image_url, option_a_image, option_b_image, option_c_image, option_d_image, correct_answer, explanation, sort_order) VALUES
-- 拆塔练习示例题目
(1, 1, '/images/questions/demolition_1_1_question.jpg', '/images/options/1_wan.jpg', '/images/options/2_wan.jpg', '/images/options/3_wan.jpg', '/images/options/4_wan.jpg', 'A', '这是一个基础的拆塔练习，需要选择一万来完成搭子。', 1),
(1, 2, '/images/questions/demolition_2_1_question.jpg', '/images/options/5_wan.jpg', '/images/options/6_wan.jpg', '/images/options/7_wan.jpg', '/images/options/8_wan.jpg', 'B', '中级拆塔需要考虑多种可能性，六万是最佳选择。', 1),

-- 红中模式示例题目
(2, 1, '/images/questions/hongzhong_1_1_question.jpg', '/images/options/hongzhong.jpg', '/images/options/1_tong.jpg', '/images/options/2_tong.jpg', '/images/options/3_tong.jpg', 'A', '红中可以作为万能牌使用，在这种情况下选择红中最优。', 1),

-- 其他分类的示例题目
(3, 1, '/images/questions/kawuxing_1_1_question.jpg', '/images/options/5_wan.jpg', '/images/options/5_tong.jpg', '/images/options/5_tiao.jpg', '/images/options/6_wan.jpg', 'A', '卡五星玩法中，五万是关键牌张。', 1),
(4, 1, '/images/questions/sichuan_1_1_question.jpg', '/images/options/1_wan.jpg', '/images/options/9_wan.jpg', '/images/options/1_tong.jpg', '/images/options/9_tong.jpg', 'B', '四川麻将中，九万在此牌型中价值最高。', 1),
(5, 1, '/images/questions/zhuoji_1_1_question.jpg', '/images/options/ji.jpg', '/images/options/2_wan.jpg', '/images/options/3_wan.jpg', '/images/options/4_wan.jpg', 'A', '捉鸡模式中，鸡牌具有特殊作用。', 1);


-- 插入管理员账户（密码：admin123，实际使用时应该加密）
INSERT INTO admins (username, password_hash, role) VALUES
('admin', '$2a$10$Ljev/0HPXAshN2h4X8iyT.rVlSdjaL9KeA24V4.I7uX3FlaDcHN.W', 'admin');
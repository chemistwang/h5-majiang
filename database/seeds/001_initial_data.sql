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
('卡五星', 'kawuxing', '卡五星麻将玩法练习', 3),
('四川麻将', 'sichuan', '四川麻将玩法练习', 4),
('捉鸡模式', 'zhuoji', '捉鸡麻将玩法练习', 5);

-- 插入关卡数据（每个分类6个关卡）
INSERT INTO levels (category_id, level_number, name, total_questions, is_unlocked) VALUES
-- 拆塔练习关卡
(1, 1, '入门级拆塔', 10, true),
(1, 2, '初级拆塔', 10, false),
(1, 3, '中级拆塔', 10, false),
(1, 4, '高级拆塔', 10, false),
(1, 5, '专家级拆塔', 10, false),
(1, 6, '大师级拆塔', 10, false),

-- 红中模式关卡
(2, 1, '红中入门', 10, true),
(2, 2, '红中进阶', 10, false),
(2, 3, '红中高手', 10, false),
(2, 4, '红中专家', 10, false),
(2, 5, '红中大师', 10, false),
(2, 6, '红中至尊', 10, false),

-- 卡五星关卡
(3, 1, '卡五星入门', 10, true),
(3, 2, '卡五星进阶', 10, false),
(3, 3, '卡五星高手', 10, false),
(3, 4, '卡五星专家', 10, false),
(3, 5, '卡五星大师', 10, false),
(3, 6, '卡五星至尊', 10, false),

-- 四川麻将关卡
(4, 1, '四川入门', 10, true),
(4, 2, '四川进阶', 10, false),
(4, 3, '四川高手', 10, false),
(4, 4, '四川专家', 10, false),
(4, 5, '四川大师', 10, false),
(4, 6, '四川至尊', 10, false),

-- 捉鸡模式关卡
(5, 1, '捉鸡入门', 10, true),
(5, 2, '捉鸡进阶', 10, false),
(5, 3, '捉鸡高手', 10, false),
(5, 4, '捉鸡专家', 10, false),
(5, 5, '捉鸡大师', 10, false),
(5, 6, '捉鸡至尊', 10, false);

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

-- 插入视频资源数据
INSERT INTO videos (title, description, video_url, thumbnail_url, duration, sort_order) VALUES
('麻将基础入门', '适合初学者的麻将基础知识讲解', '/videos/mahjong_basic.mp4', '/images/thumbnails/basic.jpg', 1800, 1),
('高级算牌技巧', '专业级别的算牌方法和技巧', '/videos/advanced_calculation.mp4', '/images/thumbnails/advanced.jpg', 2400, 2),
('实战案例分析', '真实对局中的决策分析', '/videos/case_analysis.mp4', '/images/thumbnails/case.jpg', 1500, 3),
('心理战术运用', '麻将桌上的心理学应用', '/videos/psychology.mp4', '/images/thumbnails/psychology.jpg', 2100, 4);

-- 插入电子书数据
INSERT INTO ebooks (title, type, content, cover_image, page_count, sort_order) VALUES
('麻将基础口诀', 'basic_formula', '<h1>麻将基础口诀</h1><p>一、基本顺子口诀：</p><p>三四五，六七八，连续三张成一顺</p><p>二、刻子口诀：</p><p>三张同，成一刻，碰牌胡牌都要得</p><p>三、对子口诀：</p><p>两张同，成一对，将牌必须要成对</p>', '/images/covers/basic_formula.jpg', 20, 1),
('高级口诀详解', 'formula_detail', '<h1>高级麻将口诀详解</h1><p>一、听牌口诀：</p><p>边张、中张、嵌搭牌，</p><p>单钓将牌最难猜。</p><p>二、胡牌口诀：</p><p>四副搭子一对将，</p><p>十四张牌巧安排。</p><p>三、算牌口诀：</p><p>牌过半数要小心，</p><p>生张熟张要分清。</p>', '/images/covers/formula_detail.jpg', 45, 2);

-- 插入管理员账户（密码：admin123，实际使用时应该加密）
INSERT INTO admins (username, password_hash, role) VALUES
('admin', '$2a$10$rOzJZ8VJhT8Ck8k3pOPd8.AQYQQzQ8d5l9Qb1Qw4Qz8Qz8Qz8Qz8Q', 'admin');
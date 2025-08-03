const Router = require('koa-router');
const { auth } = require('../middleware/auth');
const pool = require('../../config/database');

const router = new Router();

// 提交答案
router.post('/submit', auth, async (ctx) => {
  const { question_id, level_id, user_answer, answer_time } = ctx.request.body;
  const userId = ctx.user.id;

  if (!question_id || !level_id || !user_answer) {
    ctx.status = 400;
    ctx.body = {
      code: 400,
      message: '缺少必要参数',
      data: null
    };
    return;
  }

  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');

    // 获取题目正确答案
    const questionResult = await client.query(
      'SELECT correct_answer, category_id FROM questions WHERE id = $1',
      [question_id]
    );

    if (questionResult.rows.length === 0) {
      ctx.status = 404;
      ctx.body = {
        code: 404,
        message: '题目不存在',
        data: null
      };
      return;
    }

    const { correct_answer, category_id } = questionResult.rows[0];
    const isCorrect = user_answer.toUpperCase() === correct_answer;

    // 记录答题结果
    await client.query(
      `INSERT INTO answer_records (user_id, question_id, level_id, user_answer, is_correct, answer_time)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, question_id, level_id, user_answer.toUpperCase(), isCorrect, answer_time]
    );

    // 更新或创建用户关卡进度
    const progressResult = await client.query(
      'SELECT * FROM user_progress WHERE user_id = $1 AND level_id = $2',
      [userId, level_id]
    );

    if (progressResult.rows.length === 0) {
      // 创建新的进度记录
      await client.query(
        `INSERT INTO user_progress (user_id, level_id, current_question, correct_count, total_questions)
         VALUES ($1, $2, 2, $3, (SELECT total_questions FROM levels WHERE id = $2))`,
        [userId, level_id, isCorrect ? 1 : 0]
      );
    } else {
      // 更新现有进度
      const progress = progressResult.rows[0];
      const newCorrectCount = isCorrect ? progress.correct_count + 1 : progress.correct_count;
      const newCurrentQuestion = progress.current_question + 1;
      const isCompleted = newCurrentQuestion > progress.total_questions;

      await client.query(
        `UPDATE user_progress 
         SET current_question = $1, correct_count = $2, is_completed = $3, 
             completed_at = $4, updated_at = CURRENT_TIMESTAMP
         WHERE user_id = $5 AND level_id = $6`,
        [
          newCurrentQuestion, 
          newCorrectCount, 
          isCompleted,
          isCompleted ? new Date() : null,
          userId, 
          level_id
        ]
      );
    }

    // 如果答错，记录到错题集
    if (!isCorrect) {
      await client.query(
        `INSERT INTO wrong_questions (user_id, question_id, category_id, wrong_count, last_wrong_at)
         VALUES ($1, $2, $3, 1, CURRENT_TIMESTAMP)
         ON CONFLICT (user_id, question_id)
         DO UPDATE SET wrong_count = wrong_questions.wrong_count + 1, 
                       last_wrong_at = CURRENT_TIMESTAMP,
                       is_mastered = false`,
        [userId, question_id, category_id]
      );
    }

    await client.query('COMMIT');

    ctx.body = {
      code: 200,
      message: '答案提交成功',
      data: {
        is_correct: isCorrect,
        correct_answer: correct_answer,
        explanation: questionResult.rows[0].explanation
      }
    };

  } catch (error) {
    await client.query('ROLLBACK');
    console.error('提交答案错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '提交答案失败',
      data: null
    };
  } finally {
    client.release();
  }
});

// 获取关卡进度
router.get('/progress/:levelId', auth, async (ctx) => {
  const levelId = ctx.params.levelId;
  const userId = ctx.user.id;

  try {
    const result = await pool.query(
      `SELECT up.*, l.name as level_name, l.total_questions
       FROM user_progress up
       JOIN levels l ON up.level_id = l.id
       WHERE up.user_id = $1 AND up.level_id = $2`,
      [userId, levelId]
    );

    if (result.rows.length === 0) {
      // 如果没有进度记录，返回初始状态
      const levelResult = await pool.query(
        'SELECT name, total_questions FROM levels WHERE id = $1',
        [levelId]
      );

      if (levelResult.rows.length === 0) {
        ctx.status = 404;
        ctx.body = {
          code: 404,
          message: '关卡不存在',
          data: null
        };
        return;
      }

      ctx.body = {
        code: 200,
        message: '获取关卡进度成功',
        data: {
          level_id: levelId,
          level_name: levelResult.rows[0].name,
          current_question: 1,
          correct_count: 0,
          total_questions: levelResult.rows[0].total_questions,
          is_completed: false
        }
      };
    } else {
      ctx.body = {
        code: 200,
        message: '获取关卡进度成功',
        data: result.rows[0]
      };
    }

  } catch (error) {
    console.error('获取关卡进度错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '获取关卡进度失败',
      data: null
    };
  }
});

module.exports = router;
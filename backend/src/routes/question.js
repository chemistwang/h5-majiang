const Router = require("koa-router");
const { adminAuth } = require("../middleware/auth");
const pool = require("../../config/database");
const fs = require('fs');
const path = require('path');

// 将文件转换为base64的函数
function fileToBase64(filePath) {
  try {
    if (!filePath || !fs.existsSync(filePath)) {
      return null;
    }
    const fileData = fs.readFileSync(filePath);
    const ext = path.extname(filePath).toLowerCase();
    
    // 根据文件扩展名设置MIME类型
    let mimeType = 'application/octet-stream';
    if (['.jpg', '.jpeg'].includes(ext)) {
      mimeType = 'image/jpeg';
    } else if (ext === '.png') {
      mimeType = 'image/png';
    } else if (ext === '.gif') {
      mimeType = 'image/gif';
    } else if (ext === '.mp3') {
      mimeType = 'audio/mpeg';
    } else if (ext === '.wav') {
      mimeType = 'audio/wav';
    } else if (ext === '.m4a') {
      mimeType = 'audio/mp4';
    }
    
    const base64Data = fileData.toString('base64');
    return `data:${mimeType};base64,${base64Data}`;
  } catch (error) {
    console.error('文件转base64失败:', filePath, error);
    return null;
  }
}

// 获取上传文件的完整路径
function getUploadFilePath(filename) {
  if (!filename) return null;
  // 上传文件存储在backend/uploads文件夹中
  return path.join(__dirname, '../../uploads', filename);
}

const router = new Router();

// 获取题目列表
router.get("/", async (ctx) => {
  try {
    const { category_id, level_id, page = 1, limit = 20, user_id } = ctx.query;
    const offset = (page - 1) * limit;

    // 检查调用来源，通过User-Agent或自定义头判断
    const userAgent = ctx.headers["user-agent"] || "";
    const clientType = ctx.headers["x-client-type"] || "";
    const isAdminCall =
      userAgent.includes("axios") ||
      clientType === "admin" ||
      ctx.headers.authorization;

    let whereClause = "";
    let params = [];
    let paramIndex = 1;

    if (category_id) {
      whereClause += ` WHERE q.category_id = $${paramIndex}`;
      params.push(category_id);
      paramIndex++;
    }

    if (level_id) {
      whereClause += category_id
        ? ` AND q.level_id = $${paramIndex}`
        : ` WHERE q.level_id = $${paramIndex}`;
      params.push(level_id);
      paramIndex++;
    }

    // 获取题目总数
    const countQuery = `
      SELECT COUNT(*) as count 
      FROM questions q
      ${whereClause}
    `;
    const countResult = await pool.query(countQuery, params);
    const total = parseInt(countResult.rows[0].count);

    // 获取题目列表
    const query = `
      SELECT 
        q.*,
        c.name as category_name
      FROM questions q
      LEFT JOIN categories c ON q.category_id = c.id
      ${whereClause}
      ORDER BY q.category_id, q.level_id, q.id
      LIMIT $${paramIndex} OFFSET $${paramIndex + 1}
    `;

    params.push(limit, offset);
    const result = await pool.query(query, params);

    // 如果是管理后台调用，直接返回完整数据（不转base64）
    if (isAdminCall) {
      const questionsWithAnswerImage = result.rows.map((question) => {
        let correct_answer_image = "";
        switch (question.correct_answer) {
          case "A":
            correct_answer_image = question.option_a_image;
            break;
          case "B":
            correct_answer_image = question.option_b_image;
            break;
          case "C":
            correct_answer_image = question.option_c_image;
            break;
          case "D":
            correct_answer_image = question.option_d_image;
            break;
        }

        return {
          ...question,
          correct_answer_image,
        };
      });

      ctx.body = {
        code: 200,
        message: "获取题目列表成功",
        data: {
          questions: questionsWithAnswerImage,
          total,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total,
            totalPages: Math.ceil(total / limit),
          },
        },
      };
      return;
    }

    // 小程序调用的逻辑
    // 获取免费题目限制配置
    const configQuery =
      "SELECT config_value FROM system_configs WHERE config_key = 'free_question_limit'";
    const configResult = await pool.query(configQuery);
    const freeLimit =
      configResult.rows.length > 0
        ? parseInt(configResult.rows[0].config_value)
        : 10;

    // 检查用户是否为会员（根据激活码判断）
    let isVip = false;
    console.log(user_id, "user_id");
    if (user_id) {
      const userQuery = "SELECT activation_code FROM users WHERE user_id = $1";
      const userResult = await pool.query(userQuery, [user_id]);
      if (userResult.rows.length > 0) {
        // 如果用户有激活码且不为空，则为VIP用户
        const activationCode = userResult.rows[0].activation_code;
        isVip = activationCode && activationCode.trim() !== "";
      }
    }

    // 为每个题目处理锁定状态和数据过滤
    const processedQuestions = result.rows.map((question, index) => {
      // 计算题目在整个列表中的位置
      const questionPosition = (page - 1) * limit + index + 1;
      const isLocked = !isVip && questionPosition > freeLimit;

      if (isLocked) {
        // 锁定的题目只返回基础信息
        return {
          category_id: question.category_id,
          category_name: question.category_name,
          id: question.id,
          is_locked: true,
          level_id: question.level_id,
        };
      } else {
        // 未锁定的题目返回完整信息
        let correct_answer_image = "";
        switch (question.correct_answer) {
          case "A":
            correct_answer_image = question.option_a_image;
            break;
          case "B":
            correct_answer_image = question.option_b_image;
            break;
          case "C":
            correct_answer_image = question.option_c_image;
            break;
          case "D":
            correct_answer_image = question.option_d_image;
            break;
        }

        // 转换图片和音频为base64
        const questionImagePath = question.question_image_url ? getUploadFilePath(question.question_image_url) : null;
        const audioPath = question.audio_url ? getUploadFilePath(question.audio_url) : null;
        
        console.log('文件路径调试:', {
          question_id: question.id,
          original_image_url: question.question_image_url,
          original_audio_url: question.audio_url,
          resolved_image_path: questionImagePath,
          resolved_audio_path: audioPath,
          image_exists: questionImagePath ? require('fs').existsSync(questionImagePath) : false,
          audio_exists: audioPath ? require('fs').existsSync(audioPath) : false
        });
        
        const questionImageBase64 = questionImagePath ? fileToBase64(questionImagePath) : null;
        const audioBase64 = audioPath ? fileToBase64(audioPath) : null;

        return {
          ...question,
          correct_answer_image,
          is_locked: false,
          question_position: questionPosition,
          // 替换为base64数据
          question_image_url: questionImageBase64,
          audio_url: audioBase64,
        };
      }
    });

    ctx.body = {
      code: 200,
      message: "获取题目列表成功",
      data: {
        questions: processedQuestions,
        total,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    };
  } catch (error) {
    console.error("获取题目列表错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "获取题目列表失败",
      data: null,
    };
  }
});

// 创建题目
router.post("/", adminAuth, async (ctx) => {
  try {
    const {
      category_id,
      level_id,
      question_image_url,
      option_a_image,
      option_b_image,
      option_c_image,
      option_d_image,
      correct_answer,
      explanation,
      audio_url,
    } = ctx.request.body;

    // 验证必填字段
    if (
      !category_id ||
      !level_id ||
      !question_image_url ||
      !option_a_image ||
      !option_b_image ||
      !option_c_image ||
      !option_d_image ||
      !correct_answer
    ) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: "请填写所有必填字段",
        data: null,
      };
      return;
    }

    // 验证level_id是正整数
    const levelIdNum = parseInt(level_id);
    if (!Number.isInteger(levelIdNum) || levelIdNum <= 0) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: "关卡ID必须是正整数",
        data: null,
      };
      return;
    }

    // 验证正确答案
    if (!["A", "B", "C", "D"].includes(correct_answer)) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: "正确答案必须是A、B、C、D中的一个",
        data: null,
      };
      return;
    }

    // 检查level_id是否重复
    const duplicateCheck = await pool.query(
      "SELECT id FROM questions WHERE category_id = $1 AND level_id = $2",
      [category_id, levelIdNum]
    );

    if (duplicateCheck.rows.length > 0) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: `关卡ID ${levelIdNum} 在该分类中已存在`,
        data: null,
      };
      return;
    }

    const result = await pool.query(
      `INSERT INTO questions (
        category_id, level_id, question_image_url, 
        option_a_image, option_b_image, option_c_image, option_d_image,
        correct_answer, explanation, audio_url
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) 
      RETURNING *`,
      [
        category_id,
        levelIdNum,
        question_image_url,
        option_a_image,
        option_b_image,
        option_c_image,
        option_d_image,
        correct_answer,
        explanation,
        audio_url,
      ]
    );

    ctx.body = {
      code: 200,
      message: "创建题目成功",
      data: result.rows[0],
    };
  } catch (error) {
    console.error("创建题目错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "创建题目失败",
      data: null,
    };
  }
});

// 更新题目
router.put("/:id", adminAuth, async (ctx) => {
  try {
    const { id } = ctx.params;
    const {
      category_id,
      level_id,
      question_image_url,
      option_a_image,
      option_b_image,
      option_c_image,
      option_d_image,
      correct_answer,
      explanation,
      audio_url,
    } = ctx.request.body;

    // 验证题目是否存在
    const existsResult = await pool.query(
      "SELECT id FROM questions WHERE id = $1",
      [id]
    );
    if (existsResult.rows.length === 0) {
      ctx.status = 404;
      ctx.body = {
        code: 404,
        message: "题目不存在",
        data: null,
      };
      return;
    }

    // 验证level_id是正整数（如果提供了的话）
    if (level_id !== undefined) {
      const levelIdNum = parseInt(level_id);
      if (!Number.isInteger(levelIdNum) || levelIdNum <= 0) {
        ctx.status = 400;
        ctx.body = {
          code: 400,
          message: "关卡ID必须是正整数",
          data: null,
        };
        return;
      }
    }

    // 验证正确答案
    if (correct_answer && !["A", "B", "C", "D"].includes(correct_answer)) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: "正确答案必须是A、B、C、D中的一个",
        data: null,
      };
      return;
    }

    // 检查level_id是否重复（如果要更新level_id的话）
    if (level_id !== undefined && category_id !== undefined) {
      const levelIdNum = parseInt(level_id);
      const duplicateCheck = await pool.query(
        "SELECT id FROM questions WHERE category_id = $1 AND level_id = $2 AND id != $3",
        [category_id, levelIdNum, id]
      );

      if (duplicateCheck.rows.length > 0) {
        ctx.status = 400;
        ctx.body = {
          code: 400,
          message: `关卡ID ${levelIdNum} 在该分类中已存在`,
          data: null,
        };
        return;
      }
    }

    const result = await pool.query(
      `UPDATE questions SET 
        category_id = COALESCE($1, category_id),
        level_id = COALESCE($2, level_id),
        question_image_url = COALESCE($3, question_image_url),
        option_a_image = COALESCE($4, option_a_image),
        option_b_image = COALESCE($5, option_b_image),
        option_c_image = COALESCE($6, option_c_image),
        option_d_image = COALESCE($7, option_d_image),
        correct_answer = COALESCE($8, correct_answer),
        explanation = COALESCE($9, explanation),
        audio_url = COALESCE($10, audio_url),
      WHERE id = $13 
      RETURNING *`,
      [
        category_id,
        level_id,
        question_image_url,
        option_a_image,
        option_b_image,
        option_c_image,
        option_d_image,
        correct_answer,
        explanation,
        audio_url,
        id,
      ]
    );

    ctx.body = {
      code: 200,
      message: "更新题目成功",
      data: result.rows[0],
    };
  } catch (error) {
    console.error("更新题目错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "更新题目失败",
      data: null,
    };
  }
});

// 删除题目
router.delete("/:id", adminAuth, async (ctx) => {
  try {
    const { id } = ctx.params;

    // 验证题目是否存在
    const existsResult = await pool.query(
      "SELECT id FROM questions WHERE id = $1",
      [id]
    );
    if (existsResult.rows.length === 0) {
      ctx.status = 404;
      ctx.body = {
        code: 404,
        message: "题目不存在",
        data: null,
      };
      return;
    }

    await pool.query("DELETE FROM questions WHERE id = $1", [id]);

    ctx.body = {
      code: 200,
      message: "删除题目成功",
      data: null,
    };
  } catch (error) {
    console.error("删除题目错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "删除题目失败",
      data: null,
    };
  }
});

// 获取单个题目详情
router.get("/:id", adminAuth, async (ctx) => {
  try {
    const { id } = ctx.params;

    const result = await pool.query(
      `SELECT 
        q.*,
        c.name as category_name
      FROM questions q
      LEFT JOIN categories c ON q.category_id = c.id
      WHERE q.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      ctx.status = 404;
      ctx.body = {
        code: 404,
        message: "题目不存在",
        data: null,
      };
      return;
    }

    ctx.body = {
      code: 200,
      message: "获取题目详情成功",
      data: result.rows[0],
    };
  } catch (error) {
    console.error("获取题目详情错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "获取题目详情失败",
      data: null,
    };
  }
});

// 获取题目详情（包含答案和解析）
router.get("/:id", adminAuth, async (ctx) => {
  const questionId = ctx.params.id;

  try {
    const result = await pool.query("SELECT * FROM questions WHERE id = $1", [
      questionId,
    ]);

    if (result.rows.length === 0) {
      ctx.status = 404;
      ctx.body = {
        code: 404,
        message: "题目不存在",
        data: null,
      };
      return;
    }

    ctx.body = {
      code: 200,
      message: "获取题目详情成功",
      data: result.rows[0],
    };
  } catch (error) {
    console.error("获取题目详情错误:", error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: "获取题目详情失败",
      data: null,
    };
  }
});

module.exports = router;

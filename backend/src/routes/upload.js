const Router = require('koa-router');
const multer = require('koa-multer');
const path = require('path');
const fs = require('fs');

const router = new Router();

// 配置文件上传
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadPath = path.join(__dirname, '../../uploads');
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  },
  fileFilter: function (req, file, cb) {
    // 允许的文件类型
    const allowedTypes = /jpeg|jpg|png|gif|mp3|wav|mp4/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('不支持的文件类型'));
    }
  }
});

// 单文件上传
router.post('/single', upload.single('file'), async (ctx) => {
  try {
    if (!ctx.req.file) {
      ctx.status = 400;
      ctx.body = {
        code: 400,
        message: '未选择文件',
        data: null
      };
      return;
    }

    const fileUrl = `/uploads/${ctx.req.file.filename}`;
    
    ctx.body = {
      code: 200,
      message: '文件上传成功',
      data: {
        filename: ctx.req.file.filename,
        originalname: ctx.req.file.originalname,
        size: ctx.req.file.size,
        url: fileUrl
      }
    };

  } catch (error) {
    console.error('文件上传错误:', error);
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '文件上传失败',
      data: null
    };
  }
});

module.exports = router;
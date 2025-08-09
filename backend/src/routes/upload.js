const Router = require('koa-router');
const multer = require('koa-multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const router = new Router();

// 计算文件hash值
function calculateFileHash(filePath) {
  return new Promise((resolve, reject) => {
    const hash = crypto.createHash('sha256');
    const stream = fs.createReadStream(filePath);
    
    stream.on('data', data => hash.update(data));
    stream.on('end', () => resolve(hash.digest('hex')));
    stream.on('error', reject);
  });
}

// 检查是否存在相同hash的文件
function findExistingFileByHash(uploadDir, targetHash, fileExtension) {
  const targetFileName = `${targetHash}${fileExtension}`;
  const targetFilePath = path.join(uploadDir, targetFileName);
  
  if (fs.existsSync(targetFilePath)) {
    return targetFileName;
  }
  
  return null;
}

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
    // 允许的文件类型（图片和音频）
    const allowedTypes = /jpeg|jpg|png|gif|mp3|wav|mp4|aac|ogg|flac|m4a|wma|webm/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    
    // 支持的MIME类型
    const allowedMimeTypes = [
      // 图片类型
      'image/jpeg', 'image/jpg', 'image/png', 'image/gif',
      // 音频类型
      'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/mp4', 'audio/aac', 
      'audio/ogg', 'audio/flac', 'audio/x-m4a', 'audio/x-ms-wma', 'audio/webm'
    ];
    const mimetype = allowedMimeTypes.includes(file.mimetype) || file.mimetype.startsWith('audio/');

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

    const uploadedFile = ctx.req.file;
    const uploadDir = path.dirname(uploadedFile.path);
    const fileExtension = path.extname(uploadedFile.originalname);
    
    // 计算上传文件的hash值
    const fileHash = await calculateFileHash(uploadedFile.path);
    
    // 检查是否已存在相同hash的文件
    const existingFileName = findExistingFileByHash(uploadDir, fileHash, fileExtension);
    
    let finalFileName;
    
    if (existingFileName) {
      // 如果存在相同文件，删除刚上传的文件，使用已存在的文件
      fs.unlinkSync(uploadedFile.path);
      finalFileName = existingFileName;
    } else {
      // 如果不存在相同文件，将上传的文件重命名为hash值
      finalFileName = `${fileHash}${fileExtension}`;
      const newFilePath = path.join(uploadDir, finalFileName);
      fs.renameSync(uploadedFile.path, newFilePath);
    }
    
    ctx.body = {
      code: 200,
      message: existingFileName ? '文件已存在，使用已有文件' : '文件上传成功',
      data: {
        filename: finalFileName,
        originalname: uploadedFile.originalname,
        size: uploadedFile.size,
        hash: fileHash,
        url: `/api/uploads/${finalFileName}`
      }
    };

  } catch (error) {
    console.error('文件上传错误:', error);
    
    // 如果出错，尝试删除已上传的文件
    if (ctx.req.file && fs.existsSync(ctx.req.file.path)) {
      try {
        fs.unlinkSync(ctx.req.file.path);
      } catch (unlinkError) {
        console.error('删除临时文件失败:', unlinkError);
      }
    }
    
    ctx.status = 500;
    ctx.body = {
      code: 500,
      message: '文件上传失败',
      data: null
    };
  }
});

module.exports = router;
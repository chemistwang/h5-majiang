const errorHandler = async (ctx, next) => {
  try {
    await next();
  } catch (err) {
    console.error('错误信息:', err);
    
    // 设置错误状态码
    ctx.status = err.status || err.statusCode || 500;
    
    // 错误响应格式
    ctx.body = {
      code: ctx.status,
      message: err.message || '服务器内部错误',
      data: null,
      timestamp: new Date().toISOString()
    };
    
    // 记录错误日志
    if (ctx.status >= 500) {
      console.error(`服务器错误 ${ctx.status}: ${err.message}`);
      console.error(err.stack);
    }
  }
};

module.exports = errorHandler;
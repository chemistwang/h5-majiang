const Router = require("koa-router");
const authRoutes = require("./auth");
const userRoutes = require("./user");
const categoryRoutes = require("./category");
const questionRoutes = require("./question");
const answerRoutes = require("./answer");
const uploadRoutes = require("./upload");
const adminRoutes = require("./admin");

const router = new Router({
  prefix: "/api",
});

// 健康检查
router.get("/health", (ctx) => {
  ctx.body = {
    code: 200,
    message: "服务运行正常",
    data: {
      status: "ok",
      timestamp: new Date().toISOString(),
    },
  };
});

// 路由模块
router.use("/auth", authRoutes.routes(), authRoutes.allowedMethods());
router.use("/user", userRoutes.routes(), userRoutes.allowedMethods());
router.use(
  "/categories",
  categoryRoutes.routes(),
  categoryRoutes.allowedMethods()
);
router.use(
  "/questions",
  questionRoutes.routes(),
  questionRoutes.allowedMethods()
);
router.use("/answer", answerRoutes.routes(), answerRoutes.allowedMethods());
router.use("/upload", uploadRoutes.routes(), uploadRoutes.allowedMethods());
router.use("/admin", adminRoutes.routes(), adminRoutes.allowedMethods());

module.exports = router;

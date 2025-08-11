const Router = require("koa-router");
const wxRoutes = require("./wx");
const userRoutes = require("./user");
const categoryRoutes = require("./category");
const questionRoutes = require("./question");
const uploadRoutes = require("./upload");
const adminRoutes = require("./admin");
const configRoutes = require("./config");

const router = new Router({
  prefix: "/api",
});

// 路由模块
router.use("/wx", wxRoutes.routes(), wxRoutes.allowedMethods());
router.use("/admin", adminRoutes.routes(), adminRoutes.allowedMethods());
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
router.use("/upload", uploadRoutes.routes(), uploadRoutes.allowedMethods());
router.use("/user", userRoutes.routes(), userRoutes.allowedMethods());
router.use("/config", configRoutes.routes(), configRoutes.allowedMethods());

module.exports = router;

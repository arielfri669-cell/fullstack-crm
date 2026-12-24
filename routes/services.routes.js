const router = require("express").Router();

const {
  createService,
  getServices,
  getService,
  updateService,
  deleteService,
} = require("../controllers/services.controller");

const {
  authMiddleware,
  checkManager,
} = require("../middlewares/auth.middleware");

// יצירת שירות
router.post(
  "/create",
  authMiddleware,
  checkManager,
  createService,
);

// הצגת כל השירותים
router.get(
  "/list",
  authMiddleware,
  getServices,
);

// הצגת שירות יחיד
router.get(
  "/single/:id",
  authMiddleware,
  getService,
);

// עדכון שירות
router.put(
  "/update/:id",
  authMiddleware,
  checkManager,
  updateService,
);

// מחיקת שירות
router.delete(
  "/delete/:id",
  authMiddleware,
  checkManager,
  deleteService,
);

module.exports = router;
const router = require("express").Router()

const {
  createLead,
  getLeads,
  getLead,
  updateLead,
  deleteLead,
} = require("../controllers/leads.controller")

const {
  authMiddleware,
  checkManager,
} = require("../middlewares/auth.middleware")

router.post(
  "/create",
  authMiddleware,
  checkManager,
  createLead,
)

router.get(
  "/list",
  authMiddleware,
  getLeads,
)

router.get(
  "/single/:id",
  authMiddleware,
  getLead,
)

router.put(
  "/update/:id",
  authMiddleware,
  checkManager,
  updateLead,
)

router.delete(
  "/delete/:id",
  authMiddleware,
  checkManager,
  deleteLead,
)

module.exports = router
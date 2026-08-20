const express = require("express");
const router = express.Router();

const {
  getRecurring,
  createRecurring,
  updateRecurring,
  deleteRecurring,
  processRecurring,
} = require("../controllers/recurringController");
const { protect } = require("../middleware/authMiddleware");

router.use(protect);

router.route("/").get(getRecurring).post(createRecurring);
router.route("/:id").put(updateRecurring).delete(deleteRecurring);
router.post("/process", processRecurring);

module.exports = router;
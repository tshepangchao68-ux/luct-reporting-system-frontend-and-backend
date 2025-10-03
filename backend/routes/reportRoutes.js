const express = require("express");
const router = express.Router();
const auth = require("../middleware/authMiddleware");
const role = require("../middleware/roleMiddleware");
const {
  submitReport,
  getLecturerClasses,
  getClassDetails,
  getReportsByLecturer,
  getAllReports,
  addPRLFeedback,
  updateReport,
  deleteReport,
} = require("../controllers/reportController");

router.post("/", auth, role("lecturer"), submitReport);
router.get("/my-classes", auth, role("lecturer"), getLecturerClasses);
router.get("/class/:id", auth, getClassDetails);
router.get("/my-reports", auth, role("lecturer"), getReportsByLecturer);
router.get("/", auth, getAllReports);
router.post("/feedback", auth, role("PRL"), addPRLFeedback);
router.put("/:id", auth, role("lecturer"), updateReport);
router.delete("/:id", auth, role("lecturer"), deleteReport);

module.exports = router;

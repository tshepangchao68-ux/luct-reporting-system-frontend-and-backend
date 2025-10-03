// routes/attendanceRoutes.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');
const { getStudentAttendance } = require('../controllers/attendanceController');

router.get('/my', auth, role('student'), getStudentAttendance);

module.exports = router;
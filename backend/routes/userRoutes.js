const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');
const { getAllLecturers, getAllStudents } = require('../controllers/userController');

router.get('/lecturers', auth, role('PL'), getAllLecturers);
router.get('/students', auth, role('PL'), getAllStudents);

module.exports = router;
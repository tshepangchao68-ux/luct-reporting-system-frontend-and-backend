const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');
const { getAllCourses, createCourse } = require('../controllers/courseController');

router.get('/', auth, getAllCourses);
router.post('/', auth, role('PL'), createCourse);

module.exports = router;
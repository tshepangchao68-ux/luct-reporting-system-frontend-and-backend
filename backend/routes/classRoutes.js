const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');
const { assignLecturerToClass, getAllClasses } = require('../controllers/classController');

router.post('/assign', auth, role('PL'), assignLecturerToClass);
router.get('/', auth, getAllClasses);

module.exports = router;
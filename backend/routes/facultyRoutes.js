const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const { getFaculties } = require('../controllers/facultyController');

router.get('/', auth, getFaculties);

module.exports = router;
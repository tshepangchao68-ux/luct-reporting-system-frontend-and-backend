const express = require('express');
const router = express.Router();
const auth = require('../middleware/authMiddleware');
const role = require('../middleware/roleMiddleware');
const { submitRating, getRatingsForReport, getAverageRatings } = require('../controllers/ratingController');

router.post('/', auth, role('student'), submitRating);
router.get('/report/:reportId', auth, getRatingsForReport);
router.get('/average', auth, getAverageRatings);

module.exports = router;
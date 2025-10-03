const db = require('../config/db');

const submitRating = async (req, res) => {
  const { lecture_report_id, rating, comment } = req.body;
  const student_id = req.user.id;

  if (rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5' });
  }

  try {
    const [existing] = await db.execute(
      'SELECT id FROM ratings WHERE student_id = ? AND lecture_report_id = ?',
      [student_id, lecture_report_id]
    );
    if (existing.length > 0) {
      return res.status(400).json({ error: 'You have already rated this lecture' });
    }

    const [result] = await db.execute(
      'INSERT INTO ratings (lecture_report_id, student_id, rating, comment) VALUES (?, ?, ?, ?)',
      [lecture_report_id, student_id, rating, comment || null]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Failed to submit rating' });
  }
};

const getRatingsForReport = async (req, res) => {
  try {
    const [ratings] = await db.execute(
      `SELECT r.*, u.full_name AS student_name
       FROM ratings r
       JOIN users u ON r.student_id = u.id
       WHERE r.lecture_report_id = ?`,
      [req.params.reportId]
    );
    res.json(ratings);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch ratings' });
  }
};

const getAverageRatings = async (req, res) => {
  try {
    let query = `
      SELECT 
        c.class_name,
        co.course_name,
        AVG(r.rating) as avg_rating,
        COUNT(r.id) as rating_count
      FROM ratings r
      JOIN lecture_reports lr ON r.lecture_report_id = lr.id
      JOIN classes c ON lr.class_id = c.id
      JOIN courses co ON c.course_id = co.id`;
    let whereClause = '';
    let params = [];

    if (req.user.role === 'PRL' && req.user.faculty_id) {
      whereClause = ' JOIN faculties f ON co.faculty_id = f.id WHERE f.id = ?';
      params.push(req.user.faculty_id);
    }

    query += whereClause + ' GROUP BY c.id, co.id';

    const [ratings] = await db.execute(query, params);
    res.json(ratings);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch average ratings' });
  }
};

module.exports = { submitRating, getRatingsForReport, getAverageRatings };
// controllers/attendanceController.js
const db = require('../config/db');

const getStudentAttendance = async (req, res) => {
  try {
    const [attendance] = await db.execute(
      `SELECT 
        lr.lecture_date,
        lr.topic_taught,
        c.class_name,
        co.course_name,
        co.course_code,
        a.present
      FROM attendance a
      JOIN lecture_reports lr ON a.lecture_report_id = lr.id
      JOIN classes c ON lr.class_id = c.id
      JOIN courses co ON c.course_id = co.id
      WHERE a.student_id = ?
      ORDER BY lr.lecture_date DESC`,
      [req.user.id]
    );
    res.json(attendance);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch attendance' });
  }
};

module.exports = { getStudentAttendance };
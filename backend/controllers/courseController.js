const db = require('../config/db');

const getAllCourses = async (req, res) => {
  try {
    let query = `SELECT c.*, f.name AS faculty_name FROM courses c
                 LEFT JOIN faculties f ON c.faculty_id = f.id`;
    let params = [];

    if (req.user.role === 'PRL' && req.user.faculty_id) {
      query += ' WHERE c.faculty_id = ?';
      params.push(req.user.faculty_id);
    }

    const [courses] = await db.execute(query, params);
    res.json(courses);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
};

const createCourse = async (req, res) => {
  const { course_code, course_name, faculty_id } = req.body;
  try {
    const [result] = await db.execute(
      'INSERT INTO courses (course_code, course_name, faculty_id) VALUES (?, ?, ?)',
      [course_code, course_name, faculty_id]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Failed to create course' });
  }
};

module.exports = { getAllCourses, createCourse };
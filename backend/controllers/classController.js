const db = require('../config/db');

const assignLecturerToClass = async (req, res) => {
  const { course_id, lecturer_id, class_name, venue, scheduled_time, total_registered_students } = req.body;
  try {
    const [result] = await db.execute(
      `INSERT INTO classes 
        (course_id, lecturer_id, class_name, venue, scheduled_time, total_registered_students)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [course_id, lecturer_id, class_name, venue, scheduled_time, total_registered_students]
    );
    res.status(201).json({ id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: 'Failed to assign lecturer to class' });
  }
};

const getAllClasses = async (req, res) => {
  try {
    let query = `
      SELECT 
        c.*,
        co.course_name,
        co.course_code,
        u.full_name AS lecturer_name,
        f.name AS faculty_name
      FROM classes c
      JOIN courses co ON c.course_id = co.id
      JOIN users u ON c.lecturer_id = u.id
      JOIN faculties f ON co.faculty_id = f.id`;
    let params = [];

    if (req.user.role === 'PRL' && req.user.faculty_id) {
      query += ' WHERE f.id = ?';
      params.push(req.user.faculty_id);
    }

    const [classes] = await db.execute(query, params);
    res.json(classes);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch classes' });
  }
};

module.exports = { assignLecturerToClass, getAllClasses };
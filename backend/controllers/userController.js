const db = require('../config/db');

const getAllLecturers = async (req, res) => {
  try {
    const [lecturers] = await db.execute('SELECT id, full_name, email FROM users WHERE role = "lecturer"');
    res.json(lecturers);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch lecturers' });
  }
};

const getAllStudents = async (req, res) => {
  try {
    const [students] = await db.execute('SELECT id, full_name, email FROM users WHERE role = "student"');
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch students' });
  }
};

module.exports = { getAllLecturers, getAllStudents };
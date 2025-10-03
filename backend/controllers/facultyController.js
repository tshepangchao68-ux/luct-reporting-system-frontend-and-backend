const db = require('../config/db');

const getFaculties = async (req, res) => {
  try {
    const [faculties] = await db.execute('SELECT id, name FROM faculties');
    res.json(faculties);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch faculties' });
  }
};

module.exports = { getFaculties };
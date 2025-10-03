const db = require("../config/db");

const submitReport = async (req, res) => {
  const {
    class_id,
    week_number,
    lecture_date,
    topic_taught,
    learning_outcomes,
    actual_students_present,
    lecturer_recommendations,
  } = req.body;

  if (
    !class_id ||
    !week_number ||
    !lecture_date ||
    !topic_taught ||
    actual_students_present === undefined
  ) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    const [result] = await db.execute(
      `INSERT INTO lecture_reports 
        (class_id, week_number, lecture_date, topic_taught, learning_outcomes, 
         actual_students_present, lecturer_recommendations)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        class_id,
        week_number,
        lecture_date,
        topic_taught,
        learning_outcomes,
        actual_students_present,
        lecturer_recommendations,
      ]
    );
    res
      .status(201)
      .json({ id: result.insertId, message: "Report submitted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to submit report" });
  }
};

const getLecturerClasses = async (req, res) => {
  try {
    const [classes] = await db.execute(
      `SELECT 
        c.id,
        c.class_name,
        c.venue,
        c.scheduled_time,
        c.total_registered_students,
        co.course_name,
        co.course_code,
        f.name AS faculty_name
       FROM classes c
       JOIN courses co ON c.course_id = co.id
       JOIN faculties f ON co.faculty_id = f.id
       WHERE c.lecturer_id = ?`,
      [req.user.id]
    );
    res.json(classes);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch classes" });
  }
};

const getClassDetails = async (req, res) => {
  try {
    const [result] = await db.execute(
      `SELECT 
        c.class_name,
        co.course_name,
        co.course_code,
        f.name AS faculty_name,
        u.full_name AS lecturer_name,
        c.venue,
        c.scheduled_time,
        c.total_registered_students
      FROM classes c
      JOIN courses co ON c.course_id = co.id
      JOIN faculties f ON co.faculty_id = f.id
      JOIN users u ON c.lecturer_id = u.id
      WHERE c.id = ?`,
      [req.params.id]
    );
    if (result.length === 0)
      return res.status(404).json({ error: "Class not found" });
    res.json(result[0]);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch class details" });
  }
};

const getReportsByLecturer = async (req, res) => {
  try {
    const [reports] = await db.execute(
      `SELECT 
        lr.*,
        c.class_name,
        co.course_name,
        co.course_code,
        u.full_name AS lecturer_name
      FROM lecture_reports lr
      JOIN classes c ON lr.class_id = c.id
      JOIN courses co ON c.course_id = co.id
      JOIN users u ON c.lecturer_id = u.id
      WHERE c.lecturer_id = ?`,
      [req.user.id]
    );
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch reports" });
  }
};

const getAllReports = async (req, res) => {
  try {
    let query = `
      SELECT 
        lr.*,
        c.class_name,
        co.course_name,
        co.course_code,
        u.full_name AS lecturer_name,
        f.name AS faculty_name
      FROM lecture_reports lr
      JOIN classes c ON lr.class_id = c.id
      JOIN courses co ON c.course_id = co.id
      JOIN users u ON c.lecturer_id = u.id
      JOIN faculties f ON co.faculty_id = f.id`;
    let params = [];

    // 🔥 CRITICAL: Scope PRL to their faculty
    if (req.user.role === 'PRL' && req.user.faculty_id) {
      query += ' WHERE f.id = ?';
      params.push(req.user.faculty_id);
    }

    const [reports] = await db.execute(query, params);
    res.json(reports);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reports' });
  }
};

const addPRLFeedback = async (req, res) => {
  const { report_id, prl_feedback } = req.body;
  try {
    await db.execute(
      "UPDATE lecture_reports SET prl_feedback = ? WHERE id = ?",
      [prl_feedback, report_id]
    );
    res.json({ message: "Feedback added successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to add feedback" });
  }
};

const updateReport = async (req, res) => {
  const { id } = req.params;
  const {
    week_number,
    lecture_date,
    topic_taught,
    learning_outcomes,
    actual_students_present,
    lecturer_recommendations,
  } = req.body;

  // Ensure lecturer owns this report
  const [ownership] = await db.execute(
    `SELECT c.lecturer_id 
     FROM lecture_reports lr 
     JOIN classes c ON lr.class_id = c.id 
     WHERE lr.id = ?`,
    [id]
  );

  if (ownership.length === 0 || ownership[0].lecturer_id !== req.user.id) {
    return res
      .status(403)
      .json({ error: "Not authorized to edit this report" });
  }

  try {
    await db.execute(
      `UPDATE lecture_reports 
       SET week_number = ?, lecture_date = ?, topic_taught = ?, learning_outcomes = ?, 
           actual_students_present = ?, lecturer_recommendations = ?
       WHERE id = ?`,
      [
        week_number,
        lecture_date,
        topic_taught,
        learning_outcomes,
        actual_students_present,
        lecturer_recommendations,
        id,
      ]
    );
    res.json({ message: "Report updated successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to update report" });
  }
};

const deleteReport = async (req, res) => {
  const { id } = req.params;

  // Ensure lecturer owns this report
  const [ownership] = await db.execute(
    `SELECT c.lecturer_id 
     FROM lecture_reports lr 
     JOIN classes c ON lr.class_id = c.id 
     WHERE lr.id = ?`,
    [id]
  );

  if (ownership.length === 0 || ownership[0].lecturer_id !== req.user.id) {
    return res
      .status(403)
      .json({ error: "Not authorized to delete this report" });
  }

  try {
    await db.execute("DELETE FROM lecture_reports WHERE id = ?", [id]);
    res.json({ message: "Report deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: "Failed to delete report" });
  }
};

module.exports = {
  submitReport,
  getLecturerClasses,
  getClassDetails,
  getReportsByLecturer,
  getAllReports,
  addPRLFeedback,
  updateReport,
  deleteReport,
};

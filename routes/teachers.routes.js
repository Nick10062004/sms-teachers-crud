const express = require('express');
const router = express.Router();

const controller = require('../controllers/teachers.controller');
const { upload } = require('../middleware/upload');
const validateUpload = require('../middleware/validateUpload');
const { requireAuth, requireRole } = require('../middleware/auth.middleware');

// GET /teachers
router.get('/', requireAuth, controller.getTeachers);

// POST /teachers
router.post('/', requireAuth, requireRole('admin', 'staff'), controller.createTeacher);

// GET /teachers/:id
router.get('/:id', requireAuth, controller.getTeacherById);

// PUT /teachers/:id
router.put('/:id', requireAuth, requireRole('admin', 'staff'), controller.updateTeacher);

// DELETE /teachers/:id
router.delete('/:id', requireAuth, requireRole('admin'), controller.deleteTeacher);

// POST /teachers/:id/photo
router.post(
  '/:id/photo',
  requireAuth,
  requireRole('admin', 'staff'),
  upload.single('photo'),
  validateUpload,
  controller.uploadTeacherPhoto
);

module.exports = router;

// ===== Nested routes =====

// GET /teachers/:id/enrollments
router.get('/:id/enrollments', requireAuth, async (req, res) => {
  try {
    const teacher_id = Number(req.params.id);
    if (!Number.isInteger(teacher_id) || teacher_id <= 0)
      return res.status(400).json({ success: false, message: 'Invalid teacher ID' });

    const { prisma } = require('../config/db');
    const enrollments = await prisma.enrollments.findMany({
      where: { teacher_id },
      orderBy: { enrollment_id: 'asc' },
      include: {
        class_sections: {
          include: {
            courses: { select: { course_code: true, course_name_th: true, credit: true } },
            semesters: { select: { academic_year: true, term: true } },
            instructors: { select: { prefix: true, first_name_th: true, last_name_th: true } }
          }
        }
      }
    });
    return res.json({ success: true, data: enrollments });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

// GET /teachers/:id/attendance
router.get('/:id/attendance', requireAuth, async (req, res) => {
  try {
    const teacher_id = Number(req.params.id);
    if (!Number.isInteger(teacher_id) || teacher_id <= 0)
      return res.status(400).json({ success: false, message: 'Invalid teacher ID' });

    const { prisma } = require('../config/db');
    const where = { teacher_id };
    if (req.query.section_id) where.section_id = Number(req.query.section_id);

    const records = await prisma.attendance_records.findMany({
      where,
      orderBy: { attendance_date: 'desc' },
      include: {
        class_sections: {
          select: {
            section_no: true,
            courses: { select: { course_code: true, course_name_th: true } }
          }
        }
      }
    });
    return res.json({ success: true, data: records });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
});

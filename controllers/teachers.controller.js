// controllers/teachers.controller.js

const { prisma } = require('../config/db');

function parseTeacherId(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) return null;
  return id;
}

// GET /teachers?page=1&limit=20
exports.getTeachers = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const skip = (page - 1) * limit;

    const search = req.query.search || '';
    const status = req.query.status || '';

    const where = {};
    if (status) {
      where.status = status;
    }
    if (search) {
      where.OR = [
        { first_name_th: { contains: search } },
        { last_name_th: { contains: search } },
        { teacher_no: { contains: search } },
        { email: { contains: search } }
      ];
    }

    const [teachers, total] = await Promise.all([
      prisma.teachers.findMany({
        where,
        skip,
        take: limit,
        orderBy: { teacher_id: 'asc' }
      }),
      prisma.teachers.count({ where })
    ]);

    return res.json({
      success: true,
      data: teachers,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// GET /teachers/:id
exports.getTeacherById = async (req, res) => {
  try {
    const teacher_id = parseTeacherId(req);
    if (!teacher_id) {
      return res.status(400).json({ success: false, message: 'Invalid teacher ID' });
    }

    const teacher = await prisma.teachers.findUnique({ where: { teacher_id } });

    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }

    return res.json({ success: true, data: teacher });
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message });
  }
};

// POST /teachers
exports.createTeacher = async (req, res) => {
  try {
    const { teacher_no, first_name, last_name, program_id, email, phone, status } = req.body;

    if (!teacher_no || !first_name || !last_name || program_id === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Required fields: teacher_no, first_name, last_name, program_id'
      });
    }

    const created = await prisma.teachers.create({
      data: {
        teacher_no,
        first_name_th: first_name,
        last_name_th: last_name,
        program_id: Number(program_id),
        email: email ?? null,
        phone: phone ?? null,
        status: status ?? 'active'
      }
    });

    return res.status(201).json({ success: true, data: created });
  } catch (err) {
    if (err.code === 'P2002') {
      return res.status(409).json({ success: false, message: 'Teacher number already exists' });
    }
    return res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /teachers/:id
exports.updateTeacher = async (req, res) => {
  try {
    const teacher_id = parseTeacherId(req);
    if (!teacher_id) {
      return res.status(400).json({ success: false, message: 'Invalid teacher ID' });
    }

    const { teacher_no, first_name, last_name, program_id, email, phone, status } = req.body;

    const updateData = {};
    if (teacher_no !== undefined) updateData.teacher_no = teacher_no;
    if (first_name !== undefined) updateData.first_name_th = first_name;
    if (last_name !== undefined) updateData.last_name_th = last_name;
    if (program_id !== undefined) updateData.program_id = Number(program_id);
    if (email !== undefined) updateData.email = email;
    if (phone !== undefined) updateData.phone = phone;
    if (status !== undefined) updateData.status = status;

    const updated = await prisma.teachers.update({
      where: { teacher_id },
      data: updateData
    });

    return res.json({ success: true, data: updated });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }
    if (err.code === 'P2002') {
      return res.status(409).json({ success: false, message: 'Teacher number already exists' });
    }
    return res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /teachers/:id
exports.deleteTeacher = async (req, res) => {
  try {
    const teacher_id = parseTeacherId(req);
    if (!teacher_id) {
      return res.status(400).json({ success: false, message: 'Invalid teacher ID' });
    }

    await prisma.teachers.delete({ where: { teacher_id } });

    return res.json({ success: true, message: 'Teacher deleted successfully' });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }
    return res.status(500).json({ success: false, message: err.message });
  }
};

// POST /teachers/:id/photo
exports.uploadTeacherPhoto = async (req, res, next) => {
  try {
    const teacher_id = parseTeacherId(req);
    if (!teacher_id) {
      return res.status(400).json({ success: false, message: 'Invalid teacher ID' });
    }

    const teacher = await prisma.teachers.findUnique({ where: { teacher_id } });
    if (!teacher) {
      return res.status(404).json({ success: false, message: 'Teacher not found' });
    }

    const file = req.file;
    const photoPath = `/uploads/teachers/${file.filename}`;

    await prisma.teachers.update({
      where: { teacher_id },
      data: { photo: photoPath }
    });

    return res.status(200).json({
      success: true,
      message: 'Upload success',
      data: {
        teacher_id,
        photo: photoPath
      }
    });
  } catch (err) {
    return next(err);
  }
};

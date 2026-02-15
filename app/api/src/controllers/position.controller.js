const Position = require('../models/position.model');
const Employee = require('../models/employee.model');

// GET /positions
exports.getPositions = async (req, res) => {
  try {
    const { division } = req.query;

    const filter = division ? { division } : {};

    const positions = await Position.find(filter)
      .populate('division', 'name')
      .sort({ createdAt: -1 });

    res.json(positions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /positions
exports.createPosition = async (req, res) => {
  try {
    const { name, division } = req.body;

    if (!name || !division) {
      return res.status(400).json({ message: 'Name and division are required' });
    }

    const position = await Position.create({ name, division });
    res.status(201).json(position);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /positions/:id
exports.updatePosition = async (req, res) => {
  try {
    const { name, division } = req.body;

    if (!name || !division) {
      return res.status(400).json({
        message: 'Name and division are required'
      });
    }

    const position = await Position.findById(req.params.id);
    if (!position) {
      return res.status(404).json({ message: 'Position not found' });
    }

    position.name = name;
    position.division = division;

    await position.save();

    res.json(position);

  } catch (err) {
    console.error('Update position error:', err);
    res.status(500).json({
      message: 'Server error while updating position'
    });
  }
};

// DELETE /positions/:id
exports.deletePosition = async (req, res) => {
  try {
    const positionId = req.params.id;

    // ตรวจสอบว่ามี employee ใช้งานอยู่ไหม
    const used = await Employee.findOne({ position: positionId });

    if (used) {
      return res.status(400).json({
        message: 'ไม่สามารถลบตำแหน่งนี้ได้ เนื่องจากมีพนักงานใช้งานอยู่'
      });
    }

    const position = await Position.findByIdAndDelete(positionId);

    if (!position) {
      return res.status(404).json({ 
        message: 'ไม่พบข้อมูลตำแหน่งที่ต้องการลบ' 
      });
    }

    res.json({ 
      message: 'ลบตำแหน่งเรียบร้อยแล้ว' 
    });

  } catch (err) {
    res.status(500).json({ 
      message: 'เกิดข้อผิดพลาดในระบบ' 
    });
  }
};

const Division = require('../models/division.model');
const Position = require('../models/position.model');

// GET /divisions
exports.getDivisions = async (req, res) => {
  try {
    const divisions = await Division.find().sort({ createdAt: -1 });
    res.json(divisions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /divisions
exports.createDivision = async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ message: 'Division name is required' });
    }

    const exists = await Division.findOne({ name });
    if (exists) {
      return res.status(400).json({ message: 'Division already exists' });
    }

    const division = await Division.create({ name });
    res.status(201).json(division);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /divisions/:id
exports.updateDivision = async (req, res) => {
  try {
    const { name } = req.body;

    const division = await Division.findById(req.params.id);
    if (!division) {
      return res.status(404).json({ message: 'Division not found' });
    }

    division.name = name || division.name;
    await division.save();

    res.json(division);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /divisions/:id
exports.deleteDivision = async (req, res) => {
  try {
    const divisionId = req.params.id;

    // ตรวจสอบว่ามี position ผูกอยู่ไหม
    const used = await Position.findOne({ division: divisionId });

    if (used) {
      return res.status(400).json({
        message: 'ไม่สามารถลบฝ่ายนี้ได้ เนื่องจากมีตำแหน่งใช้งานอยู่'
      });
    }

    const division = await Division.findByIdAndDelete(divisionId);

    if (!division) {
      return res.status(404).json({ 
        message: 'ไม่พบข้อมูลฝ่ายนี้ในระบบ' 
      });
    }

    res.json({ 
      message: 'ลบฝ่ายเรียบร้อยแล้ว' 
    });

  } catch (err) {
    res.status(500).json({ 
      message: 'เกิดข้อผิดพลาดในระบบ' 
    });
  }
};

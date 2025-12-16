// middleware/requireOwner.js
exports.requireOwner = (req, res, next) => {
  if (req.user.role !== 'owner') {
    return res.status(403).json({
      message: 'เฉพาะเจ้าของร้านเท่านั้นที่สามารถสร้างพนักงานได้',
    });
  }
  next();
};

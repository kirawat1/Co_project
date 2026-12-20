const router = require('express').Router();
const ctrl = require('../controllers/teacherController');
router.get('/me', verifyToken, verifyRole('teacher'), ctrl.getMe);
router.post(
  '/x',
  verifyToken,
  verifyRole('staff'),
  ctrl.fn
);
module.exports = router;

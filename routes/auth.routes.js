const express = require('express');
const router = express.Router();
const {
  registerUser,
  loginUser,
  getMe,
  assignRole,
} = require('../controllers/auth.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);
router.put('/assign-role', protect, authorize('Admin'), assignRole);

module.exports = router;

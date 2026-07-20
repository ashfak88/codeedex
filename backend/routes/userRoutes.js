const express = require('express');
const router = express.Router();
const { getEmployees } = require('../controllers/userController');
const { protect, admin } = require('../middleware/authMiddleware');

router.get('/employees', protect, admin, getEmployees);

module.exports = router;

const express = require('express');
const router = express.Router();
const {
  createTicket,
  getTickets,
  updateTicketStatus,
  assignTicket,
  deleteTicket,
} = require('../controllers/ticketController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
  .get(protect, getTickets)
  .post(protect, admin, createTicket);

router.route('/:id')
  .delete(protect, admin, deleteTicket);

router.put('/:id/status', protect, updateTicketStatus);
router.put('/:id/assign', protect, admin, assignTicket);

module.exports = router;

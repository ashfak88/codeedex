const Ticket = require('../models/Ticket');
const User = require('../models/User');




const createTicket = async (req, res) => {
  const { title, description, assignedTo, priority } = req.body;

  if (!title || !description || !assignedTo || !priority) {
    return res.status(400).json({ message: 'Title, description, priority, and assigned employee are required' });
  }

  try {
    const ticket = new Ticket({
      title,
      description,
      createdBy: req.user._id,
      assignedTo,
      priority,
      status: 'open',
    });

    const createdTicket = await ticket.save();
    const populatedTicket = await Ticket.findById(createdTicket._id)
      .populate('assignedTo', 'name email department')
      .populate('createdBy', 'name email');

    res.status(201).json(populatedTicket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};




const getTickets = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const skip = (page - 1) * limit;

    const searchQuery = req.query.search || '';
    const sortQuery = req.query.sort || 'createdAt_desc';

    
    let filter = {};
    if (req.user.role !== 'admin') {
      filter.assignedTo = req.user._id;
    }

    if (searchQuery) {
      filter.title = { $regex: searchQuery, $options: 'i' };
    }

    
    let sortOption = {};
    if (sortQuery === 'createdAt_asc') {
      sortOption = { createdAt: 1 };
    } else if (sortQuery === 'title_asc') {
      sortOption = { title: 1 };
    } else if (sortQuery === 'title_desc') {
      sortOption = { title: -1 };
    } else {
      
      sortOption = { createdAt: -1 };
    }

    const total = await Ticket.countDocuments(filter);
    const tickets = await Ticket.find(filter)
      .populate('assignedTo', 'name email department')
      .populate('createdBy', 'name email')
      .sort(sortOption)
      .skip(skip)
      .limit(limit);

    res.json({
      tickets,
      page,
      pages: Math.ceil(total / limit),
      total,
      hasMore: page * limit < total
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const updateTicketStatus = async (req, res) => {
  const { status } = req.body;

  try {
    const ticket = await Ticket.findById(req.id || req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    if (req.user.role !== 'admin' && ticket.assignedTo?.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this ticket status' });
    }

    ticket.status = status;
    const updatedTicket = await ticket.save();
    
    const populatedTicket = await Ticket.findById(updatedTicket._id)
      .populate('assignedTo', 'name email department')
      .populate('createdBy', 'name email');

    res.json(populatedTicket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};



const assignTicket = async (req, res) => {
  const { assignedTo } = req.body;

  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    
    if (!assignedTo) {
      return res.status(400).json({ message: 'Assigned employee is required' });
    }

    const user = await User.findById(assignedTo);
    if (!user) {
      return res.status(404).json({ message: 'User to assign not found' });
    }

    ticket.assignedTo = assignedTo;
    
    const updatedTicket = await ticket.save();

    const populatedTicket = await Ticket.findById(updatedTicket._id)
      .populate('assignedTo', 'name email department')
      .populate('createdBy', 'name email');

    res.json(populatedTicket);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};




const deleteTicket = async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id);

    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }

    await Ticket.deleteOne({ _id: req.params.id });
    res.json({ message: 'Ticket removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createTicket,
  getTickets,
  updateTicketStatus,
  assignTicket,
  deleteTicket,
};

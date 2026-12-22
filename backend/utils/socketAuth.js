const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Socket.io connection middleware. The client fetches a 60-second token from
// GET /api/auth/socket-token (authenticated by the httpOnly cookie) and sends
// it in the handshake.
const socketAuth = async (socket, next) => {
  try {
    const token = socket.handshake.auth?.token;

    if (!token) {
      return next(new Error('Not authorized'));
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.purpose !== 'socket') {
      return next(new Error('Not authorized'));
    }

    const user = await User.findById(decoded.id).select('_id roomId roomStatus');

    if (!user) {
      return next(new Error('Not authorized'));
    }

    socket.userId = user._id.toString();
    // Pending members must not receive company events
    socket.roomId = user.roomStatus === 'approved' ? user.roomId : null;
    next();
  } catch (error) {
    next(new Error('Not authorized'));
  }
};

module.exports = { socketAuth };
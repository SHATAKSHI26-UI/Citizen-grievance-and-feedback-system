// middleware/auth.js - JWT Authentication Middleware
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Middleware to verify JWT token
async function protect(req, res, next) {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ errors: [{ msg: 'Not authorized to access this route' }] });
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      if (!req.user) {
        return res.status(401).json({ errors: [{ msg: 'User not found' }] });
      }
      next();
    } catch (err) {
      return res.status(401).json({ errors: [{ msg: 'Not authorized to access this route' }] });
    }
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ errors: [{ msg: 'Server error in authentication' }] });
  }
}

// Middleware to check user role
function authorize(...roles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ errors: [{ msg: 'Not authorized to access this route' }] });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        errors: [{ msg: `User role ${req.user.role} is not authorized to access this route` }] 
      });
    }
    next();
  };
}

// Middleware to check specific permissions
function checkPermission(permission) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ errors: [{ msg: 'Not authorized to access this route' }] });
    }

    if (!req.user.hasPermission(permission)) {
      return res.status(403).json({ 
        errors: [{ msg: `User does not have permission to ${permission}` }] 
      });
    }
    next();
  };
}

module.exports = {
  protect,
  authorize,
  checkPermission
};
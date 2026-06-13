// Role-based access control middleware
module.exports = function(allowedRoles) {
  return function(req, res, next) {
    // Check if user exists (should be set by auth middleware)
    if (!req.user) {
      return res.status(401).json({ msg: 'No user found in request' });
    }

    // If allowedRoles is a string, convert to array
    const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
    
    // Check if user's role is in the allowed roles
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ 
        msg: `Access denied. Required role(s): ${roles.join(', ')}. Your role: ${req.user.role}` 
      });
    }

    next();
  };
};
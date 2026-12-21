import jwt from 'jsonwebtoken';
import User from '../models/user.js'




export const isAuth = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({ success: false, message: 'Not authorized, no token provided' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    // Attach user id (or full user object minus password) to req.user
    req.user = await User.findById(decoded.id).select('-passwordHash');

  
    
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User no longer exists' });
    }

    next(); // Move on to the actual route controller
  } catch (error) {
    console.error("Auth middleware error:", error);
    return res.status(401).json({ success: false, message: 'Not authorized, token failed' });
  }
};


export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'ADMIN') {
    return res.status(403).json({
      success: false,
      error: 'FORBIDDEN',
      message: 'You do not have permission to perform this action.',
    });
  }
  next();
}


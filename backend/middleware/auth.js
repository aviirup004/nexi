const jwt = require('jsonwebtoken');
const db = require('../db');

module.exports = async function(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Authentication required. No token provided.' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'supersecretkeyforcustomsonboardingmvp');

    const user = await db('users').where({ id: decoded.id }).first();
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists.' });
    }

    // Exclude password from the request object
    delete user.password_hash;
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Invalid or expired token.' });
  }
};

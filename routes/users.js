const express = require('express');
const router = express.Router();
const User = require('../models/User');

/**
 * POST /
 * Create a new user. Validates all fields and returns formatted errors on failure.
 * Handles Mongoose validation errors and MongoDB duplicate key (email) errors.
 */
router.post('/', async (req, res) => {
  try {
    const user = new User(req.body);
    await user.save();

    res.status(201).json({
      success: true,
      message: 'User created successfully',
    });
  } catch (err) {
    // Mongoose validation error: format as { field: "error message" }
    if (err.name === 'ValidationError') {
      const errors = {};
      for (const key of Object.keys(err.errors)) {
        errors[key] = err.errors[key].message;
      }
      return res.status(400).json({
        success: false,
        errors,
      });
    }

    // MongoDB duplicate key (e.g. duplicate email)
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0] || 'email';
      return res.status(409).json({
        success: false,
        errors: {
          [field]: field === 'email' ? 'Email already exists' : `Duplicate value for ${field}`,
        },
      });
    }

    // Unexpected error
    res.status(500).json({
      success: false,
      errors: { server: 'An unexpected error occurred' },
    });
  }
});

module.exports = router;

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Register a new user
exports.register = async (req, res) => {
  try {
    const { name, email, password, role = 'citizen' } = req.body;
    console.log('Registration request received:', { name, email, role });

    // Validate role
    if (!['citizen', 'official', 'admin'].includes(role)) {
      return res.status(400).json({ errors: [{ msg: 'Invalid role specified' }] });
    }

    // Check if user already exists
    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({ errors: [{ msg: 'User already exists' }] });
    }

    // Create new user with role
    user = new User({
      name,
      email,
      password,
      role
    });

    // Save user
    await user.save();
    console.log('User created successfully:', { id: user.id, email: user.email, role: user.role });

    // Create JWT token
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(201).json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        address: user.address,
      },
    });
  } catch (error) {
    console.error('Error in registration:', error);
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        errors: Object.values(error.errors).map(err => ({ msg: err.message }))
      });
    }
    res.status(500).json({ errors: [{ msg: 'Server error in registration' }] });
  }
};

// Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log('Login request received:', { email, passwordLength: password ? password.length : 0 });

    if (!email || !password) {
      console.log('Missing email or password');
      return res.status(400).json({ errors: [{ msg: 'Email and password are required' }] });
    }

    // Check if user exists
    const user = await User.findOne({ email: email.toLowerCase() }).populate('department', 'name');
    if (!user) {
      console.log('User not found with email:', email);
      return res.status(400).json({ errors: [{ msg: 'Invalid credentials' }] });
    }
    console.log('User found:', { id: user.id, email: user.email, role: user.role });

    // Check if user is active
    if (!user.isActive) {
      console.log('User account is deactivated:', email);
      return res.status(400).json({ errors: [{ msg: 'Account is deactivated' }] });
    }

    // Check password
    console.log('Comparing passwords...');
    const isMatch = await user.comparePassword(password);
    console.log('Password match result:', isMatch);
    
    if (!isMatch) {
      console.log('Password mismatch for user:', email);
      return res.status(400).json({ errors: [{ msg: 'Invalid credentials' }] });
    }

    // Create JWT token
    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    // Update last login
    await user.updateLastLogin();

    console.log('Login successful for user:', email);
    console.log(user);
    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department, // Now this will contain the populated department object
        phone: user.phone,
        address: user.address,
      },
    });
  } catch (error) {
    console.error('Error in login:', error);
    res.status(500).json({ errors: [{ msg: 'Server error in login' }] });
  }
};

// Get current user
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ errors: [{ msg: 'User not found' }] });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ errors: [{ msg: 'Server error in fetching user' }] });
  }
};

// Update user profile
exports.updateProfile = async (req, res) => {
  const { name, email, phone, address } = req.body;

  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ errors: [{ msg: 'User not found' }] });
    }

    // Update fields
    if (name) user.name = name;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (address) {
      user.address = {
        ...user.address, // Keep existing address fields if not provided
        ...address
      };
    }

    await user.save();

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      address: user.address,
    });
  } catch (error) {
    console.error('Error updating profile:', error);
    if (error.code === 11000) {
      return res.status(400).json({ errors: [{ msg: 'Email is already in use' }] });
    }
    if (error.name === 'ValidationError') {
      return res.status(400).json({ 
        errors: Object.values(error.errors).map(err => ({ msg: err.message }))
      });
    }
    res.status(500).json({ errors: [{ msg: 'Server error in updating profile' }] });
  }
};

// Delete user account
exports.deleteAccount = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ errors: [{ msg: 'User not found' }] });
    }

    await user.deleteOne(); // Use deleteOne() for Mongoose 6+

    res.json({ msg: 'Account deleted successfully' });
  } catch (error) {
    console.error('Error deleting account:', error);
    res.status(500).json({ errors: [{ msg: 'Server error in deleting account' }] });
  }
};

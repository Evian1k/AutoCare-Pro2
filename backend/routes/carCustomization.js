import express from 'express';
import { body, validationResult } from 'express-validator';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// @route   POST /api/v1/car-customization/submit
// @desc    Submit car customization design
// @access  Private
router.post('/submit', [
  body('customization').isObject().withMessage('Customization data is required'),
  body('estimatedCost').isNumeric().withMessage('Estimated cost must be a number'),
  body('vehicleInfo').optional().isString().withMessage('Vehicle info must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const { customization, estimatedCost, vehicleInfo, additionalNotes } = req.body;

    // In a real app, this would save to database
    const carDesign = {
      id: `DESIGN_${Date.now()}`,
      userId: req.user._id,
      userName: req.user.name,
      customization,
      estimatedCost,
      vehicleInfo,
      additionalNotes,
      status: 'pending_review',
      createdAt: new Date(),
      adminNotes: '',
      finalPrice: null
    };

    // Broadcast new car customization to admins
    const io = req.app.get('socketio');
    io.to('admin-room').emit('car-customization-submitted', {
      designId: carDesign.id,
      userId: carDesign.userId,
      userName: carDesign.userName,
      estimatedCost: carDesign.estimatedCost,
      customization: carDesign.customization,
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: 'Car customization design submitted successfully',
      data: carDesign
    });
  } catch (error) {
    console.error('Submit car customization error:', error);
    res.status(500).json({
      success: false,
      message: 'Error submitting car customization design'
    });
  }
});

export default router;

import express from 'express';
import { requireAdmin } from '../middleware/auth.js';

const router = express.Router();

// @route   GET /api/v1/services
// @desc    Get service requests
// @access  Private
router.get('/', async (req, res) => {
  try {
    // Placeholder for service requests
    // This would integrate with your existing service request system
    res.json({
      success: true,
      data: [],
      message: 'Service requests endpoint - integrate with existing system'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error retrieving service requests'
    });
  }
});

// @route   POST /api/v1/services
// @desc    Create service request
// @access  Private
router.post('/', async (req, res) => {
  try {
    const { serviceType, vehicleInfo, description, urgency, preferredDate, contactNumber } = req.body;

    // In a real app, this would save to database
    const serviceRequest = {
      id: `SRV_${Date.now()}`,
      userId: req.user._id,
      userName: req.user.name,
      serviceType,
      vehicleInfo,
      description,
      urgency,
      preferredDate,
      contactNumber,
      status: 'pending',
      createdAt: new Date(),
      estimatedCost: calculateEstimatedCost(serviceType)
    };

    // Broadcast new service request to admins
    const io = req.app.get('socketio');
    io.to('admin-room').emit('new-service-request', {
      requestId: serviceRequest.id,
      serviceType: serviceRequest.serviceType,
      userId: serviceRequest.userId,
      userName: serviceRequest.userName,
      urgency: serviceRequest.urgency,
      estimatedCost: serviceRequest.estimatedCost,
      vehicleInfo: serviceRequest.vehicleInfo,
      timestamp: new Date()
    });

    // Also emit to user's room for real-time updates
    io.to(`user-${serviceRequest.userId}`).emit('service-request-created', {
      requestId: serviceRequest.id,
      serviceType: serviceRequest.serviceType,
      status: serviceRequest.status,
      estimatedCost: serviceRequest.estimatedCost,
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: 'Service request created successfully',
      data: serviceRequest
    });
  } catch (error) {
    console.error('Create service request error:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating service request'
    });
  }
});

// @route   PUT /api/v1/services/:id/status
// @desc    Update service request status
// @access  Admin only
router.put('/:id/status', requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminNotes } = req.body;

    // In a real app, this would update database
    const updatedRequest = {
      id,
      status,
      adminNotes,
      updatedAt: new Date()
    };

    // Broadcast status update to user
    const io = req.app.get('socketio');
    io.to(`user-${updatedRequest.userId}`).emit('service-request-status-updated', {
      requestId: id,
      status: status,
      adminNotes: adminNotes,
      timestamp: new Date()
    });

    res.json({
      success: true,
      message: 'Service request status updated successfully',
      data: updatedRequest
    });
  } catch (error) {
    console.error('Update service request status error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating service request status'
    });
  }
});

const calculateEstimatedCost = (serviceType) => {
  const baseCosts = {
    'Brake Repair': 150,
    '3000km Routine Maintenance': 80,
    'Vehicle Pickup': 50,
    'Oil Change': 45,
    'Tire Replacement': 200,
    'Engine Diagnostic': 60,
    'Transmission Service': 120,
    'AC Repair': 100
  };
  
  return baseCosts[serviceType] || 100;
};

export default router;
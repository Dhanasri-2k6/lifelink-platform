const express = require('express');
const router = express.Router();
const fundController = require('../controllers/fundController');
const { protect } = require('../middleware/authMiddleware');
const upload = require('../utils/cloudinary');

// Get all verified cases
router.get('/cases', fundController.getVerifiedCases);

// Get all unverified (pending) cases (Admin)
router.get('/pending', fundController.getPendingCases);

// Get a specific case by ID
router.get('/cases/:id', fundController.getCaseById);

// Submit a new medical fund request
router.post('/request', protect, upload.fields([{ name: 'billImage', maxCount: 1 }, { name: 'patientReports', maxCount: 1 }, { name: 'upiQrCode', maxCount: 1 }]), fundController.createRequest);

// Verify a case (Admin)
router.put('/verify/:id', fundController.verifyCase);

// Reject/Delete a case (Admin)
router.delete('/cases/:id', fundController.deleteCase);

// Payment Routes
router.post('/create-order', fundController.createOrder);
router.post('/verify-payment', fundController.verifyPayment);

// Log Direct UPI Donation with Screenshot
router.post('/cases/:id/direct-donate', upload.single('screenshot'), fundController.logDirectDonation);

// Admin Routes for Donations
router.get('/donations/pending', fundController.getPendingDonations);
router.put('/donations/:id/verify', fundController.verifyDonation);
router.delete('/donations/:id/reject', fundController.rejectDonation);

module.exports = router;

const FundRequest = require('../models/FundRequest');
const Donation = require('../models/Donation');
const Razorpay = require('razorpay');
const crypto = require('crypto');
const sendEmail = require('../utils/emailService');

// Get all verified cases (excluding completed ones)
exports.getVerifiedCases = async (req, res) => {
  try {
    const { urgency, location, disease } = req.query;
    let query = { 
      isVerified: true,
      $expr: { $lt: ["$raisedAmount", "$targetAmount"] }
    };

    if (urgency) query.urgency = urgency;
    if (location) query.location = new RegExp(location, 'i');
    if (disease) query.disease = new RegExp(disease, 'i');

    const cases = await FundRequest.find(query).sort({ createdAt: -1 });
    res.status(200).json(cases);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get pending cases (Admin)
exports.getPendingCases = async (req, res) => {
  try {
    const cases = await FundRequest.find({ isVerified: false }).sort({ createdAt: -1 });
    res.status(200).json(cases);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get case by ID
exports.getCaseById = async (req, res) => {
  try {
    const caseItem = await FundRequest.findById(req.params.id);
    if (!caseItem) return res.status(404).json({ message: 'Case not found' });
    res.status(200).json(caseItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create a new case request
exports.createRequest = async (req, res) => {
  try {
    const { title, description, patientName, disease, urgency, location, targetAmount, upiId } = req.body;
    
    let billImage = '';
    let patientReports = '';
    let upiQrCode = '';

    if (req.files && req.files['billImage']) {
      billImage = req.files['billImage'][0].path;
    }
    
    if (req.files && req.files['patientReports']) {
      patientReports = req.files['patientReports'][0].path;
    }

    if (req.files && req.files['upiQrCode']) {
      upiQrCode = req.files['upiQrCode'][0].path;
    }

    const newCase = new FundRequest({
      title,
      description,
      patientName,
      disease,
      urgency,
      location,
      targetAmount,
      billImage,
      patientReports,
      upiId,
      upiQrCode,
      userId: req.user._id,
      userEmail: req.user.email
    });
    
    const savedCase = await newCase.save();
    res.status(201).json(savedCase);
  } catch (error) {
    console.error('Create Request Error:', error);
    res.status(400).json({ message: error.message || 'Error creating request' });
  }
};

// Verify a case (Admin)
exports.verifyCase = async (req, res) => {
  try {
    const caseItem = await FundRequest.findByIdAndUpdate(
      req.params.id,
      { isVerified: true },
      { new: true }
    );
    if (!caseItem) return res.status(404).json({ message: 'Case not found' });

    // Send email notification to user
    const emailHtml = `
      <h2>Good News! Your Request has been Approved</h2>
      <p>Hello,</p>
      <p>Your fund request for <strong>${caseItem.patientName}</strong> (${caseItem.title}) has been verified and approved by the admin team.</p>
      <p>It is now live on the LifeLink platform and open for donations.</p>
      <p>Thank you for using LifeLink.</p>
    `;
    await sendEmail({
      to: caseItem.userEmail,
      subject: 'LifeLink - Your Fund Request is Approved!',
      html: emailHtml
    });

    res.status(200).json(caseItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete/Reject a case (Admin)
exports.deleteCase = async (req, res) => {
  try {
    const caseItem = await FundRequest.findByIdAndDelete(req.params.id);
    if (!caseItem) return res.status(404).json({ message: 'Case not found' });
    res.status(200).json({ message: 'Case deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create Razorpay Order
exports.createOrder = async (req, res) => {
  try {
    const { amount } = req.body;
    if (!amount || amount <= 0) return res.status(400).json({ message: 'Invalid amount' });

    const instance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const options = {
      amount: amount * 100, // amount in the smallest currency unit
      currency: 'INR', // INR to support UPI
      receipt: `receipt_${Date.now()}`,
    };

    const order = await instance.orders.create(options);
    if (!order) return res.status(500).send('Some error occurred');

    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Verify Razorpay Payment
exports.verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      caseId,
      amount,
      donorName
    } = req.body;

    const sign = razorpay_order_id + '|' + razorpay_payment_id;
    const expectedSign = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(sign.toString())
      .digest('hex');

    if (razorpay_signature === expectedSign) {
      // Payment is successful
      const donation = new Donation({
        caseId,
        donorName: donorName || 'Anonymous',
        amount,
        paymentId: razorpay_payment_id,
        status: 'completed'
      });
      await donation.save();

      // Update case raisedAmount
      const caseItem = await FundRequest.findById(caseId);
      if (caseItem) {
        const previousAmount = caseItem.raisedAmount;
        caseItem.raisedAmount += Number(amount);
        await caseItem.save();

        // Check if crossed 50% milestone
        const target50 = caseItem.targetAmount * 0.5;
        if (previousAmount < target50 && caseItem.raisedAmount >= target50) {
          const emailHtml = `
            <h2>Milestone Reached!</h2>
            <p>Hello,</p>
            <p>Great news! Your fund request <strong>${caseItem.title}</strong> has reached 50% of its target goal.</p>
            <p>Current Raised: ₹${caseItem.raisedAmount} / ₹${caseItem.targetAmount}</p>
            <p>Keep sharing your campaign!</p>
          `;
          await sendEmail({
            to: caseItem.userEmail,
            subject: 'LifeLink - You reached 50% of your funding goal!',
            html: emailHtml
          });
        }
        
        // Also send general donation notification
        const donationHtml = `
            <h2>New Donation Received!</h2>
            <p>Hello,</p>
            <p>You received a new donation of ₹${amount} from <strong>${donorName || 'Anonymous'}</strong> for your campaign: ${caseItem.title}.</p>
            <p>Current Raised: ₹${caseItem.raisedAmount} / ₹${caseItem.targetAmount}</p>
        `;
        await sendEmail({
          to: caseItem.userEmail,
          subject: `LifeLink - New Donation of ₹${amount}`,
          html: donationHtml
        });
      }

      res.status(200).json({ message: 'Payment verified successfully', caseItem });
    } else {
      res.status(400).json({ message: 'Invalid signature sent!' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Log Direct UPI Donation
exports.logDirectDonation = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount, transactionId, donorName } = req.body;
    let screenshot = '';
    let donorId = null;

    // Optional authentication to link to profile
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      try {
        const jwt = require('jsonwebtoken');
        const token = req.headers.authorization.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        donorId = decoded.id;
      } catch (err) {
        console.error('Invalid token provided for optional auth');
      }
    }

    if (req.file) {
      screenshot = req.file.path;
    } else {
      return res.status(400).json({ message: 'Payment screenshot is required' });
    }

    const caseItem = await FundRequest.findById(id);
    if (!caseItem) {
      return res.status(404).json({ message: 'Case not found' });
    }

    const donation = new Donation({
      caseId: id,
      donorId,
      donorName: donorName || 'Anonymous',
      amount: Number(amount),
      paymentId: transactionId,
      screenshot,
      status: 'pending'
    });

    await donation.save();
    res.status(200).json({ message: 'Donation logged and is pending admin verification', caseItem });
  } catch (error) {
    console.error('Log Direct Donation Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// Admin: Get Pending Donations
exports.getPendingDonations = async (req, res) => {
  try {
    const donations = await Donation.find({ status: 'pending' }).populate('caseId', 'title patientName userEmail targetAmount raisedAmount');
    res.status(200).json(donations);
  } catch (error) {
    console.error('Get Pending Donations Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// Admin: Verify Donation
exports.verifyDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id).populate('caseId');
    if (!donation) return res.status(404).json({ message: 'Donation not found' });

    donation.status = 'verified';
    await donation.save();

    const caseItem = donation.caseId;
    const previousAmount = caseItem.raisedAmount;
    caseItem.raisedAmount += donation.amount;
    await caseItem.save();

    // Send emails
    const donationHtml = `
        <h2>Direct UPI Donation Verified!</h2>
        <p>Hello,</p>
        <p>An admin has verified a direct UPI donation of ₹${donation.amount} from <strong>${donation.donorName}</strong> for your campaign: ${caseItem.title}.</p>
        <p>Transaction ID: ${donation.paymentId}</p>
        <p>Current Raised: ₹${caseItem.raisedAmount} / ₹${caseItem.targetAmount}</p>
    `;
    await sendEmail({
      to: caseItem.userEmail,
      subject: `LifeLink - Donation of ₹${donation.amount} Verified`,
      html: donationHtml
    });

    // Milestone Check (50%)
    const target50 = caseItem.targetAmount * 0.5;
    if (previousAmount < target50 && caseItem.raisedAmount >= target50) {
      const milestoneHtml = `
        <h2>Milestone Reached!</h2>
        <p>Hello,</p>
        <p>Great news! Your fund request <strong>${caseItem.title}</strong> has reached 50% of its target goal.</p>
        <p>Current Raised: ₹${caseItem.raisedAmount} / ₹${caseItem.targetAmount}</p>
      `;
      await sendEmail({
        to: caseItem.userEmail,
        subject: `LifeLink - 50% Milestone Reached!`,
        html: milestoneHtml
      });
    }

    res.status(200).json({ message: 'Donation verified successfully' });
  } catch (error) {
    console.error('Verify Donation Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// Admin: Reject Donation
exports.rejectDonation = async (req, res) => {
  try {
    const donation = await Donation.findById(req.params.id);
    if (!donation) return res.status(404).json({ message: 'Donation not found' });

    donation.status = 'rejected';
    await donation.save();
    res.status(200).json({ message: 'Donation rejected' });
  } catch (error) {
    console.error('Reject Donation Error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

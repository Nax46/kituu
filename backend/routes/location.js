const express = require('express');
const router = express.Router();

router.get('/pincode/:pin', async (req, res) => {
  try {
    const pin = req.params.pin;
    const response = await fetch(`https://api.postalpincode.in/pincode/${pin}`);
    const data = await response.json();
    let block = data?.[0];
    if (!data || !block || block.Status !== 'Success') {
      return res.json({ success: true, data: { pincode: pin, state: '', district: '', city: '', deliveryAvailable: true, offices: [] } });
    }
    const office = block.PostOffice[0];
    res.json({ success: true, data: { pincode: pin, state: office.State, district: office.District, city: office.Block || office.Region, deliveryAvailable: true, offices: [] } });
  } catch(e) {
    res.json({ success: true, data: { pincode: req.params.pin, state: '', district: '', city: '', deliveryAvailable: true, offices: [] } });
  }
});

router.post('/validate-delivery', async (req, res) => {
  try {
    const pincode = req.body.pincode;
    const response = await fetch(`https://api.postalpincode.in/pincode/${pincode}`);
    const data = await response.json();
    let block = data?.[0];
    if (!data || !block || block.Status !== 'Success') {
      return res.json({ success: true, data: { pincode, state: '', district: '', city: '', deliveryAvailable: true, offices: [] }, message: 'Delivery available' });
    }
    const office = block.PostOffice[0];
    res.json({ success: true, data: { pincode, state: office.State, district: office.District, city: office.Block || office.Region, deliveryAvailable: true, offices: [] }, message: 'Delivery available' });
  } catch(e) {
    res.json({ success: true, data: { pincode: req.body.pincode, state: '', district: '', city: '', deliveryAvailable: true, offices: [] }, message: 'Delivery available' });
  }
});

module.exports = router;

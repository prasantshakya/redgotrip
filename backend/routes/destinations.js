const express = require('express');
const { body } = require('express-validator');
const DestinationController = require('../controllers/destinationController');
const { auth, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload'); // This now exports the multer instance
const validate = require('../middleware/validate');

const router = express.Router();

// Validation rules
const destinationValidation = [
    body('name').notEmpty().withMessage('Destination name required'),
    body('region').notEmpty().withMessage('Region required'),
    body('description').notEmpty().withMessage('Description required')
];

// Public routes
router.get('/', DestinationController.getAllDestinations);
router.get('/stats', DestinationController.getStats);
router.get('/:id', DestinationController.getDestinationById);

// Admin routes with image upload
router.post('/', 
    auth, 
    adminOnly, 
    upload.array('images', 10), // Now upload.array() works
    destinationValidation, 
    validate, 
    DestinationController.createDestination
);

router.put('/:id', 
    auth, 
    adminOnly, 
    upload.array('images', 10), // Now upload.array() works
    destinationValidation, 
    validate, 
    DestinationController.updateDestination
);

router.delete('/:id', auth, adminOnly, DestinationController.deleteDestination);

module.exports = router;
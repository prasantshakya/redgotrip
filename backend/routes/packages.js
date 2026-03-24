const express = require('express');
const { body } = require('express-validator');
const PackageController = require('../controllers/packageController');
const { auth, adminOnly } = require('../middleware/auth');
const upload = require('../middleware/upload'); // This now exports the multer instance
const validate = require('../middleware/validate');

const router = express.Router();

// Validation rules
const packageValidation = [
    body('title').notEmpty().withMessage('Package title required'),
    body('duration').notEmpty().withMessage('Duration required'),
    body('destinations').notEmpty().withMessage('Destinations required'),
    body('price').isNumeric().withMessage('Valid price required')
];

// Public routes
router.get('/', PackageController.getAllPackages);
router.get('/trending', PackageController.getTrendingPackages);
router.get('/stats', PackageController.getStats);
router.get('/:id', PackageController.getPackageById);

// Admin routes
router.post('/', 
    auth, 
    adminOnly, 
    upload.array('images', 10), // Now upload.array() works
    packageValidation, 
    validate, 
    PackageController.createPackage
);

router.put('/:id', 
    auth, 
    adminOnly, 
    upload.array('images', 10), // Now upload.array() works
    packageValidation, 
    validate, 
    PackageController.updatePackage
);

router.delete('/:id', auth, adminOnly, PackageController.deletePackage);

module.exports = router;
const { Package } = require('../models');

class PackageController {
    // Get all packages
    static async getAllPackages(req, res) {
        try {
            const { type, search, trending } = req.query;
            
            let packages;
            
            if (search) {
                packages = await Package.search(search);
            } else if (type) {
                packages = await Package.findByType(type);
            } else if (trending) {
                packages = await Package.findTrending();
            } else {
                packages = await Package.findAllActive();
            }
            
            res.json(packages);
        } catch (error) {
            console.error('Get packages error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Get package by ID
    static async getPackageById(req, res) {
        try {
            const pkg = await Package.findById(req.params.id);
            
            if (!pkg) {
                return res.status(404).json({ message: 'Package not found' });
            }
            
            res.json(pkg);
        } catch (error) {
            console.error('Get package error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Create package
    static async createPackage(req, res) {
        try {
            const packageData = req.body;
            
            // Parse JSON strings
            ['highlights', 'inclusions', 'exclusions', 'itinerary'].forEach(field => {
                if (typeof packageData[field] === 'string') {
                    packageData[field] = JSON.parse(packageData[field]);
                }
            });

            const images = req.files ? req.files.map(file => file.filename) : [];

            const packageId = await Package.create(packageData, images);

            res.status(201).json({ 
                message: 'Package created successfully',
                packageId 
            });
        } catch (error) {
            console.error('Create package error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Update package
    static async updatePackage(req, res) {
        try {
            const packageData = req.body;
            
            // Parse JSON strings
            ['highlights', 'inclusions', 'exclusions', 'itinerary'].forEach(field => {
                if (typeof packageData[field] === 'string') {
                    packageData[field] = JSON.parse(packageData[field]);
                }
            });

            const existing = await Package.findById(req.params.id);
            if (!existing) {
                return res.status(404).json({ message: 'Package not found' });
            }

            const images = req.files ? req.files.map(file => file.filename) : [];

            await Package.update(req.params.id, packageData, images);

            res.json({ message: 'Package updated successfully' });
        } catch (error) {
            console.error('Update package error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Delete package
    static async deletePackage(req, res) {
        try {
            const pkg = await Package.findById(req.params.id);
            if (!pkg) {
                return res.status(404).json({ message: 'Package not found' });
            }

            await Package.delete(req.params.id);
            res.json({ message: 'Package deleted successfully' });
        } catch (error) {
            console.error('Delete package error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Get trending packages
    static async getTrendingPackages(req, res) {
        try {
            const packages = await Package.findTrending();
            res.json(packages);
        } catch (error) {
            console.error('Get trending packages error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Get package statistics
    static async getStats(req, res) {
        try {
            const stats = await Package.getStats();
            res.json(stats);
        } catch (error) {
            console.error('Get package stats error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }
}

module.exports = PackageController;
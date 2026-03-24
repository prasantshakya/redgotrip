const { Destination } = require('../models');
const fs = require('fs');
const path = require('path');

class DestinationController {
    // Get all destinations
    static async getAllDestinations(req, res) {
        try {
            const { region, search, featured } = req.query;
            
            let destinations;
            
            if (search) {
                destinations = await Destination.search(search);
            } else if (region && region !== 'all') {
                destinations = await Destination.findByRegion(region);
            } else if (featured) {
                destinations = await Destination.getFeatured(parseInt(featured) || 3);
            } else {
                destinations = await Destination.findAllActive();
            }
            
            res.json(destinations);
        } catch (error) {
            console.error('❌ Get destinations error:', error);
            res.status(500).json({ message: 'Server error: ' + error.message });
        }
    }

    // Get destination by ID
    static async getDestinationById(req, res) {
        try {
            const destination = await Destination.findById(req.params.id);
            
            if (!destination) {
                return res.status(404).json({ message: 'Destination not found' });
            }
            
            res.json(destination);
        } catch (error) {
            console.error('❌ Get destination error:', error);
            res.status(500).json({ message: 'Server error: ' + error.message });
        }
    }

    // Create destination
    static async createDestination(req, res) {
        try {
            console.log('\n📝 Creating new destination...');
            console.log('Request body:', req.body);
            console.log('Uploaded files:', req.files ? req.files.length : 0);

            const destinationData = req.body;
            
            // Parse JSON strings
            ['highlights', 'activities'].forEach(field => {
                if (typeof destinationData[field] === 'string') {
                    try {
                        destinationData[field] = JSON.parse(destinationData[field]);
                        console.log(`✅ Parsed ${field}:`, destinationData[field]);
                    } catch (e) {
                        console.warn(`⚠️ Could not parse ${field}:`, destinationData[field]);
                        destinationData[field] = [];
                    }
                }
            });

            // Get uploaded images filenames
            const images = req.files ? req.files.map(file => file.filename) : [];
            console.log('📸 Image filenames:', images);

            const destinationId = await Destination.create(destinationData, images);

            res.status(201).json({ 
                message: '✅ Destination created successfully',
                destinationId,
                images: images
            });
        } catch (error) {
            console.error('❌ Create destination error:', error);
            res.status(500).json({ message: 'Server error: ' + error.message });
        }
    }

    // Update destination
    static async updateDestination(req, res) {
        try {
            console.log('\n📝 Updating destination ID:', req.params.id);
            console.log('Request body:', req.body);
            console.log('Uploaded files:', req.files ? req.files.length : 0);

            const destinationData = req.body;
            
            // Parse JSON strings
            ['highlights', 'activities'].forEach(field => {
                if (typeof destinationData[field] === 'string') {
                    try {
                        destinationData[field] = JSON.parse(destinationData[field]);
                        console.log(`✅ Parsed ${field}:`, destinationData[field]);
                    } catch (e) {
                        console.warn(`⚠️ Could not parse ${field}:`, destinationData[field]);
                        destinationData[field] = [];
                    }
                }
            });

            const existing = await Destination.findById(req.params.id);
            if (!existing) {
                return res.status(404).json({ message: 'Destination not found' });
            }

            // Get uploaded images filenames
            const images = req.files ? req.files.map(file => file.filename) : [];
            console.log('📸 New image filenames:', images);

            await Destination.update(req.params.id, destinationData, images);

            res.json({ 
                message: '✅ Destination updated successfully',
                images: images 
            });
        } catch (error) {
            console.error('❌ Update destination error:', error);
            res.status(500).json({ message: 'Server error: ' + error.message });
        }
    }

    // Delete destination
    static async deleteDestination(req, res) {
        try {
            const destination = await Destination.findById(req.params.id);
            if (!destination) {
                return res.status(404).json({ message: 'Destination not found' });
            }

            await Destination.delete(req.params.id);
            res.json({ message: '✅ Destination deleted successfully' });
        } catch (error) {
            console.error('❌ Delete destination error:', error);
            res.status(500).json({ message: 'Server error: ' + error.message });
        }
    }

    // Get destination statistics
    static async getStats(req, res) {
        try {
            const stats = await Destination.getStats();
            res.json(stats);
        } catch (error) {
            console.error('❌ Get destination stats error:', error);
            res.status(500).json({ message: 'Server error: ' + error.message });
        }
    }
}

module.exports = DestinationController;
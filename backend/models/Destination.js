const db = require('../config/db');

class Destination {
    // Create new destination
    static async create(destinationData, images = []) {
        const {
            name, region, title, description, long_description,
            best_time, ideal_duration, altitude, rating, reviews, status = 'active'
        } = destinationData;

        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            console.log('💾 Inserting destination into database...');
            const [result] = await connection.query(
                `INSERT INTO destinations 
                 (name, region, title, description, long_description, image,
                  best_time, ideal_duration, altitude, rating, reviews, status) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [name, region, title, description, long_description, images[0] || null,
                 best_time, ideal_duration, altitude, rating || 0, reviews || 0, status]
            );

            const destinationId = result.insertId;
            console.log(`✅ Destination created with ID: ${destinationId}`);

            // Insert highlights
            if (destinationData.highlights && destinationData.highlights.length > 0) {
                console.log('💾 Inserting highlights...');
                for (const highlight of destinationData.highlights) {
                    await connection.query(
                        'INSERT INTO destination_highlights (destination_id, highlight) VALUES (?, ?)',
                        [destinationId, highlight]
                    );
                }
                console.log(`✅ Inserted ${destinationData.highlights.length} highlights`);
            }

            // Insert activities
            if (destinationData.activities && destinationData.activities.length > 0) {
                console.log('💾 Inserting activities...');
                for (const activity of destinationData.activities) {
                    await connection.query(
                        'INSERT INTO destination_activities (destination_id, activity) VALUES (?, ?)',
                        [destinationId, activity]
                    );
                }
                console.log(`✅ Inserted ${destinationData.activities.length} activities`);
            }

            // Insert gallery images
            if (images && images.length > 0) {
                console.log('💾 Inserting gallery images...');
                for (let i = 0; i < images.length; i++) {
                    await connection.query(
                        'INSERT INTO destination_gallery (destination_id, image_url, is_primary) VALUES (?, ?, ?)',
                        [destinationId, images[i], i === 0]
                    );
                    console.log(`   - Added image: ${images[i]} (${i === 0 ? 'primary' : 'gallery'})`);
                }
            }

            await connection.commit();
            console.log('✅ Transaction committed successfully');
            return destinationId;
        } catch (error) {
            await connection.rollback();
            console.error('❌ Transaction failed:', error);
            throw error;
        } finally {
            connection.release();
        }
    }

    // Get all active destinations
    static async findAllActive() {
        const [destinations] = await db.query(`
            SELECT d.*, 
                   GROUP_CONCAT(DISTINCT dh.highlight) as highlights,
                   GROUP_CONCAT(DISTINCT da.activity) as activities,
                   GROUP_CONCAT(DISTINCT dg.image_url) as gallery
            FROM destinations d
            LEFT JOIN destination_highlights dh ON d.id = dh.destination_id
            LEFT JOIN destination_activities da ON d.id = da.destination_id
            LEFT JOIN destination_gallery dg ON d.id = dg.destination_id
            WHERE d.status = 'active'
            GROUP BY d.id
            ORDER BY d.rating DESC, d.reviews DESC
        `);

        return destinations.map(dest => ({
            ...dest,
            highlights: dest.highlights ? dest.highlights.split(',') : [],
            activities: dest.activities ? dest.activities.split(',') : [],
            gallery: dest.gallery ? dest.gallery.split(',') : []
        }));
    }

    // Get destination by ID
    static async findById(id) {
        const [destinations] = await db.query(`
            SELECT d.*, 
                   GROUP_CONCAT(DISTINCT dh.highlight) as highlights,
                   GROUP_CONCAT(DISTINCT da.activity) as activities
            FROM destinations d
            LEFT JOIN destination_highlights dh ON d.id = dh.destination_id
            LEFT JOIN destination_activities da ON d.id = da.destination_id
            WHERE d.id = ?
            GROUP BY d.id
        `, [id]);

        if (destinations.length === 0) return null;

        const dest = destinations[0];

        // Get gallery images
        const [gallery] = await db.query(
            'SELECT image_url FROM destination_gallery WHERE destination_id = ? ORDER BY is_primary DESC',
            [id]
        );

        return {
            ...dest,
            highlights: dest.highlights ? dest.highlights.split(',') : [],
            activities: dest.activities ? dest.activities.split(',') : [],
            gallery: gallery.map(g => g.image_url)
        };
    }

    // Update destination
    static async update(id, destinationData, images = []) {
        const {
            name, region, title, description, long_description,
            best_time, ideal_duration, altitude, rating, reviews, status
        } = destinationData;

        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            console.log('💾 Updating destination in database...');
            await connection.query(
                `UPDATE destinations SET 
                 name = ?, region = ?, title = ?, description = ?, long_description = ?,
                 best_time = ?, ideal_duration = ?, altitude = ?, rating = ?, reviews = ?, status = ?
                 WHERE id = ?`,
                [name, region, title, description, long_description,
                 best_time, ideal_duration, altitude, rating, reviews, status, id]
            );

            // Update main image if new one uploaded
            if (images.length > 0) {
                console.log('💾 Updating main image...');
                await connection.query(
                    'UPDATE destinations SET image = ? WHERE id = ?',
                    [images[0], id]
                );
            }

            // Update highlights
            if (destinationData.highlights) {
                console.log('💾 Updating highlights...');
                await connection.query('DELETE FROM destination_highlights WHERE destination_id = ?', [id]);
                for (const highlight of destinationData.highlights) {
                    await connection.query(
                        'INSERT INTO destination_highlights (destination_id, highlight) VALUES (?, ?)',
                        [id, highlight]
                    );
                }
            }

            // Update activities
            if (destinationData.activities) {
                console.log('💾 Updating activities...');
                await connection.query('DELETE FROM destination_activities WHERE destination_id = ?', [id]);
                for (const activity of destinationData.activities) {
                    await connection.query(
                        'INSERT INTO destination_activities (destination_id, activity) VALUES (?, ?)',
                        [id, activity]
                    );
                }
            }

            // Add new gallery images
            if (images.length > 0) {
                console.log('💾 Adding new gallery images...');
                // Get existing gallery to avoid duplicates
                const [existingGallery] = await connection.query(
                    'SELECT image_url FROM destination_gallery WHERE destination_id = ?',
                    [id]
                );
                
                const existingUrls = existingGallery.map(g => g.image_url);
                
                for (let i = 0; i < images.length; i++) {
                    if (!existingUrls.includes(images[i])) {
                        await connection.query(
                            'INSERT INTO destination_gallery (destination_id, image_url, is_primary) VALUES (?, ?, ?)',
                            [id, images[i], existingUrls.length === 0 && i === 0]
                        );
                        console.log(`   - Added new image: ${images[i]}`);
                    }
                }
            }

            await connection.commit();
            console.log('✅ Destination updated successfully');
            return true;
        } catch (error) {
            await connection.rollback();
            console.error('❌ Update failed:', error);
            throw error;
        } finally {
            connection.release();
        }
    }

    // Delete destination
    static async delete(id) {
        await db.query('DELETE FROM destinations WHERE id = ?', [id]);
        return true;
    }

    // Search destinations
    static async search(searchTerm) {
        const [destinations] = await db.query(`
            SELECT d.*, 
                   GROUP_CONCAT(DISTINCT dh.highlight) as highlights,
                   GROUP_CONCAT(DISTINCT da.activity) as activities,
                   GROUP_CONCAT(DISTINCT dg.image_url) as gallery
            FROM destinations d
            LEFT JOIN destination_highlights dh ON d.id = dh.destination_id
            LEFT JOIN destination_activities da ON d.id = da.destination_id
            LEFT JOIN destination_gallery dg ON d.id = dg.destination_id
            WHERE d.status = 'active' 
              AND (d.name LIKE ? OR d.title LIKE ? OR d.description LIKE ? OR d.region LIKE ?)
            GROUP BY d.id
            ORDER BY d.rating DESC
        `, [`%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`, `%${searchTerm}%`]);

        return destinations.map(dest => ({
            ...dest,
            highlights: dest.highlights ? dest.highlights.split(',') : [],
            activities: dest.activities ? dest.activities.split(',') : [],
            gallery: dest.gallery ? dest.gallery.split(',') : []
        }));
    }

    // Get destinations by region
    static async findByRegion(region) {
        const [destinations] = await db.query(`
            SELECT d.*, 
                   GROUP_CONCAT(DISTINCT dh.highlight) as highlights,
                   GROUP_CONCAT(DISTINCT da.activity) as activities,
                   GROUP_CONCAT(DISTINCT dg.image_url) as gallery
            FROM destinations d
            LEFT JOIN destination_highlights dh ON d.id = dh.destination_id
            LEFT JOIN destination_activities da ON d.id = da.destination_id
            LEFT JOIN destination_gallery dg ON d.id = dg.destination_id
            WHERE d.region = ? AND d.status = 'active'
            GROUP BY d.id
            ORDER BY d.rating DESC
        `, [region]);

        return destinations.map(dest => ({
            ...dest,
            highlights: dest.highlights ? dest.highlights.split(',') : [],
            activities: dest.activities ? dest.activities.split(',') : [],
            gallery: dest.gallery ? dest.gallery.split(',') : []
        }));
    }

    // Get featured destinations
    static async getFeatured(limit = 3) {
        const [destinations] = await db.query(`
            SELECT d.*, 
                   GROUP_CONCAT(DISTINCT dh.highlight) as highlights,
                   GROUP_CONCAT(DISTINCT da.activity) as activities,
                   GROUP_CONCAT(DISTINCT dg.image_url) as gallery
            FROM destinations d
            LEFT JOIN destination_highlights dh ON d.id = dh.destination_id
            LEFT JOIN destination_activities da ON d.id = da.destination_id
            LEFT JOIN destination_gallery dg ON d.id = dg.destination_id
            WHERE d.status = 'active'
            GROUP BY d.id
            ORDER BY d.rating DESC, d.reviews DESC
            LIMIT ?
        `, [limit]);

        return destinations.map(dest => ({
            ...dest,
            highlights: dest.highlights ? dest.highlights.split(',') : [],
            activities: dest.activities ? dest.activities.split(',') : [],
            gallery: dest.gallery ? dest.gallery.split(',') : []
        }));
    }

    // Get destination statistics
    static async getStats() {
        const [total] = await db.query('SELECT COUNT(*) as count FROM destinations WHERE status = "active"');
        const [byRegion] = await db.query(`
            SELECT region, COUNT(*) as count 
            FROM destinations 
            WHERE status = "active" 
            GROUP BY region
        `);
        
        return {
            total: total[0].count,
            byRegion
        };
    }
}

module.exports = Destination;
const db = require('../config/db');

class Package {
    // Create new package
    static async create(packageData, images = []) {
        const {
            title, duration, destinations, price, original_price,
            discount, rating, reviews, trending, type, status = 'active'
        } = packageData;

        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            const [result] = await connection.query(
                `INSERT INTO packages 
                 (title, duration, destinations, price, original_price, discount,
                  rating, reviews, trending, type, status, image) 
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
                [title, duration, destinations, price, original_price, discount,
                 rating || 0, reviews || 0, trending || false, type, status, images[0] || null]
            );

            const packageId = result.insertId;

            // Insert highlights
            if (packageData.highlights && packageData.highlights.length > 0) {
                for (const highlight of packageData.highlights) {
                    await connection.query(
                        'INSERT INTO package_highlights (package_id, highlight) VALUES (?, ?)',
                        [packageId, highlight]
                    );
                }
            }

            // Insert inclusions
            if (packageData.inclusions && packageData.inclusions.length > 0) {
                for (const inclusion of packageData.inclusions) {
                    await connection.query(
                        'INSERT INTO package_inclusions (package_id, inclusion) VALUES (?, ?)',
                        [packageId, inclusion]
                    );
                }
            }

            // Insert exclusions
            if (packageData.exclusions && packageData.exclusions.length > 0) {
                for (const exclusion of packageData.exclusions) {
                    await connection.query(
                        'INSERT INTO package_exclusions (package_id, exclusion) VALUES (?, ?)',
                        [packageId, exclusion]
                    );
                }
            }

            // Insert itinerary
            if (packageData.itinerary && packageData.itinerary.length > 0) {
                for (const day of packageData.itinerary) {
                    await connection.query(
                        `INSERT INTO package_itinerary 
                         (package_id, day_number, title, description, meals, activities) 
                         VALUES (?, ?, ?, ?, ?, ?)`,
                        [packageId, day.day_number, day.title, day.description, day.meals, day.activities]
                    );
                }
            }

            // Insert gallery images
            if (images && images.length > 0) {
                for (let i = 0; i < images.length; i++) {
                    await connection.query(
                        'INSERT INTO package_gallery (package_id, image_url, is_primary) VALUES (?, ?, ?)',
                        [packageId, images[i], i === 0]
                    );
                }
            }

            await connection.commit();
            return packageId;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    // Get all active packages
    static async findAllActive() {
        const [packages] = await db.query(`
            SELECT p.*, 
                   GROUP_CONCAT(DISTINCT ph.highlight) as highlights,
                   GROUP_CONCAT(DISTINCT pi.inclusion) as inclusions,
                   GROUP_CONCAT(DISTINCT pe.exclusion) as exclusions,
                   GROUP_CONCAT(DISTINCT pg.image_url) as gallery
            FROM packages p
            LEFT JOIN package_highlights ph ON p.id = ph.package_id
            LEFT JOIN package_inclusions pi ON p.id = pi.package_id
            LEFT JOIN package_exclusions pe ON p.id = pe.package_id
            LEFT JOIN package_gallery pg ON p.id = pg.package_id
            WHERE p.status = 'active'
            GROUP BY p.id
            ORDER BY p.trending DESC, p.rating DESC
        `);

        return packages.map(pkg => ({
            ...pkg,
            highlights: pkg.highlights ? pkg.highlights.split(',') : [],
            inclusions: pkg.inclusions ? pkg.inclusions.split(',') : [],
            exclusions: pkg.exclusions ? pkg.exclusions.split(',') : [],
            gallery: pkg.gallery ? pkg.gallery.split(',') : []
        }));
    }

    // Get package by ID
    static async findById(id) {
        const [packages] = await db.query(`
            SELECT p.*, 
                   GROUP_CONCAT(DISTINCT ph.highlight) as highlights,
                   GROUP_CONCAT(DISTINCT pi.inclusion) as inclusions,
                   GROUP_CONCAT(DISTINCT pe.exclusion) as exclusions,
                   GROUP_CONCAT(DISTINCT CONCAT(pi2.day_number, ':', pi2.title, ':', pi2.description, ':', pi2.meals, ':', pi2.activities)) as itinerary
            FROM packages p
            LEFT JOIN package_highlights ph ON p.id = ph.package_id
            LEFT JOIN package_inclusions pi ON p.id = pi.package_id
            LEFT JOIN package_exclusions pe ON p.id = pe.package_id
            LEFT JOIN package_itinerary pi2 ON p.id = pi2.package_id
            WHERE p.id = ?
            GROUP BY p.id
        `, [id]);

        if (packages.length === 0) return null;

        const pkg = packages[0];

        // Get gallery images
        const [gallery] = await db.query(
            'SELECT image_url FROM package_gallery WHERE package_id = ? ORDER BY is_primary DESC',
            [id]
        );

        return {
            ...pkg,
            highlights: pkg.highlights ? pkg.highlights.split(',') : [],
            inclusions: pkg.inclusions ? pkg.inclusions.split(',') : [],
            exclusions: pkg.exclusions ? pkg.exclusions.split(',') : [],
            gallery: gallery.map(g => g.image_url),
            itinerary: pkg.itinerary ? pkg.itinerary.split(',').map(item => {
                const [day, title, description, meals, activities] = item.split(':');
                return { day, title, description, meals, activities };
            }) : []
        };
    }

    // Get trending packages
    static async findTrending(limit = 4) {
        const [packages] = await db.query(`
            SELECT p.*, 
                   GROUP_CONCAT(DISTINCT ph.highlight) as highlights,
                   GROUP_CONCAT(DISTINCT pi.inclusion) as inclusions,
                   GROUP_CONCAT(DISTINCT pg.image_url) as gallery
            FROM packages p
            LEFT JOIN package_highlights ph ON p.id = ph.package_id
            LEFT JOIN package_inclusions pi ON p.id = pi.package_id
            LEFT JOIN package_gallery pg ON p.id = pg.package_id
            WHERE p.status = 'active' AND p.trending = 1
            GROUP BY p.id
            ORDER BY p.rating DESC
            LIMIT ?
        `, [limit]);

        return packages.map(pkg => ({
            ...pkg,
            highlights: pkg.highlights ? pkg.highlights.split(',') : [],
            inclusions: pkg.inclusions ? pkg.inclusions.split(',') : [],
            gallery: pkg.gallery ? pkg.gallery.split(',') : []
        }));
    }

    // Get packages by type
    static async findByType(type) {
        const [packages] = await db.query(`
            SELECT p.*, 
                   GROUP_CONCAT(DISTINCT ph.highlight) as highlights,
                   GROUP_CONCAT(DISTINCT pi.inclusion) as inclusions,
                   GROUP_CONCAT(DISTINCT pg.image_url) as gallery
            FROM packages p
            LEFT JOIN package_highlights ph ON p.id = ph.package_id
            LEFT JOIN package_inclusions pi ON p.id = pi.package_id
            LEFT JOIN package_gallery pg ON p.id = pg.package_id
            WHERE p.status = 'active' AND p.type = ?
            GROUP BY p.id
            ORDER BY p.rating DESC
        `, [type]);

        return packages.map(pkg => ({
            ...pkg,
            highlights: pkg.highlights ? pkg.highlights.split(',') : [],
            inclusions: pkg.inclusions ? pkg.inclusions.split(',') : [],
            gallery: pkg.gallery ? pkg.gallery.split(',') : []
        }));
    }

    // Search packages
    static async search(searchTerm) {
        const [packages] = await db.query(`
            SELECT p.*, 
                   GROUP_CONCAT(DISTINCT ph.highlight) as highlights,
                   GROUP_CONCAT(DISTINCT pi.inclusion) as inclusions,
                   GROUP_CONCAT(DISTINCT pg.image_url) as gallery
            FROM packages p
            LEFT JOIN package_highlights ph ON p.id = ph.package_id
            LEFT JOIN package_inclusions pi ON p.id = pi.package_id
            LEFT JOIN package_gallery pg ON p.id = pg.package_id
            WHERE p.status = 'active' 
              AND (p.title LIKE ? OR p.destinations LIKE ?)
            GROUP BY p.id
            ORDER BY p.rating DESC
        `, [`%${searchTerm}%`, `%${searchTerm}%`]);

        return packages.map(pkg => ({
            ...pkg,
            highlights: pkg.highlights ? pkg.highlights.split(',') : [],
            inclusions: pkg.inclusions ? pkg.inclusions.split(',') : [],
            gallery: pkg.gallery ? pkg.gallery.split(',') : []
        }));
    }

    // Update package
    static async update(id, packageData, images = []) {
        const {
            title, duration, destinations, price, original_price,
            discount, rating, reviews, trending, type, status
        } = packageData;

        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

        // In the update method, around line 240, modify the query:
await connection.query(
    `UPDATE packages SET 
     title = ?, duration = ?, destinations = ?, price = ?, 
     original_price = ?, discount = ?, rating = ?, reviews = ?, 
     trending = ?, type = ?, status = ?
     WHERE id = ?`,
    [title, duration, destinations, price, original_price, discount,
     rating, reviews, trending ? 1 : 0, // Convert boolean to integer (1 or 0)
     type, status, id]
);

            // Update main image if new one uploaded
            if (images.length > 0) {
                await connection.query(
                    'UPDATE packages SET image = ? WHERE id = ?',
                    [images[0], id]
                );
            }

            // Update highlights
            if (packageData.highlights) {
                await connection.query('DELETE FROM package_highlights WHERE package_id = ?', [id]);
                for (const highlight of packageData.highlights) {
                    await connection.query(
                        'INSERT INTO package_highlights (package_id, highlight) VALUES (?, ?)',
                        [id, highlight]
                    );
                }
            }

            // Update inclusions
            if (packageData.inclusions) {
                await connection.query('DELETE FROM package_inclusions WHERE package_id = ?', [id]);
                for (const inclusion of packageData.inclusions) {
                    await connection.query(
                        'INSERT INTO package_inclusions (package_id, inclusion) VALUES (?, ?)',
                        [id, inclusion]
                    );
                }
            }

            // Update exclusions
            if (packageData.exclusions) {
                await connection.query('DELETE FROM package_exclusions WHERE package_id = ?', [id]);
                for (const exclusion of packageData.exclusions) {
                    await connection.query(
                        'INSERT INTO package_exclusions (package_id, exclusion) VALUES (?, ?)',
                        [id, exclusion]
                    );
                }
            }

            // Update itinerary
            if (packageData.itinerary) {
                await connection.query('DELETE FROM package_itinerary WHERE package_id = ?', [id]);
                for (const day of packageData.itinerary) {
                    await connection.query(
                        `INSERT INTO package_itinerary 
                         (package_id, day_number, title, description, meals, activities) 
                         VALUES (?, ?, ?, ?, ?, ?)`,
                        [id, day.day_number, day.title, day.description, day.meals, day.activities]
                    );
                }
            }

            // Add new gallery images
            if (images.length > 1) {
                for (let i = 1; i < images.length; i++) {
                    await connection.query(
                        'INSERT INTO package_gallery (package_id, image_url) VALUES (?, ?)',
                        [id, images[i]]
                    );
                }
            }

            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }

    // Delete package
    static async delete(id) {
        await db.query('DELETE FROM packages WHERE id = ?', [id]);
        return true;
    }

    // Get package statistics
    static async getStats() {
        const [total] = await db.query('SELECT COUNT(*) as count FROM packages WHERE status = "active"');
        const [byType] = await db.query(`
            SELECT type, COUNT(*) as count 
            FROM packages 
            WHERE status = "active" 
            GROUP BY type
        `);
        
        return {
            total: total[0].count,
            byType
        };
    }
}

module.exports = Package;
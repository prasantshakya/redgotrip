const { User, Destination, Package, Booking, Contact } = require('../models');

class AdminController {
    // Get dashboard statistics
    static async getDashboardStats(req, res) {
        try {
            const [userCount] = await User.findAll();
            const destinationStats = await Destination.getStats();
            const packageStats = await Package.getStats();
            const bookingStats = await Booking.getStats();
            const unreadMessages = await Contact.getUnreadCount();
            const recentBookings = await Booking.getRecent(5);

            res.json({
                users: userCount.length,
                destinations: destinationStats.total,
                packages: packageStats.total,
                bookings: bookingStats.total,
                revenue: bookingStats.revenue,
                unreadMessages,
                recentBookings,
                stats: {
                    destinations: destinationStats.byRegion,
                    packages: packageStats.byType,
                    bookings: {
                        confirmed: bookingStats.confirmed,
                        cancelled: bookingStats.cancelled,
                        completed: bookingStats.completed
                    }
                }
            });
        } catch (error) {
            console.error('Dashboard stats error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Get all users
    static async getAllUsers(req, res) {
        try {
            const users = await User.findAll();
            res.json(users);
        } catch (error) {
            console.error('Get users error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Update user role
    static async updateUserRole(req, res) {
        try {
            const { userId } = req.params;
            const { role } = req.body;

            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }

            await User.update(userId, { ...user, role });

            res.json({ message: 'User role updated successfully' });
        } catch (error) {
            console.error('Update user role error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Delete user
    static async deleteUser(req, res) {
        try {
            const { userId } = req.params;

            if (parseInt(userId) === req.user.id) {
                return res.status(400).json({ message: 'Cannot delete your own account' });
            }

            const user = await User.findById(userId);
            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }

            await User.delete(userId);

            res.json({ message: 'User deleted successfully' });
        } catch (error) {
            console.error('Delete user error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }

    // Get monthly report
    static async getMonthlyReport(req, res) {
        try {
            const { year, month } = req.params;
            
            const startDate = `${year}-${month}-01`;
            const endDate = new Date(year, month, 0).toISOString().split('T')[0];

            const bookings = await Booking.findByDateRange(startDate, endDate);
            
            const totalRevenue = bookings.reduce((sum, b) => sum + b.total_amount, 0);
            const totalBookings = bookings.length;

            // Group by package
            const packageStats = {};
            bookings.forEach(booking => {
                if (!packageStats[booking.package_id]) {
                    packageStats[booking.package_id] = {
                        package_title: booking.package_title,
                        bookings: 0,
                        revenue: 0
                    };
                }
                packageStats[booking.package_id].bookings++;
                packageStats[booking.package_id].revenue += booking.total_amount;
            });

            res.json({
                year,
                month,
                totalBookings,
                totalRevenue,
                packageStats: Object.values(packageStats)
            });
        } catch (error) {
            console.error('Monthly report error:', error);
            res.status(500).json({ message: 'Server error' });
        }
    }
}

module.exports = AdminController;
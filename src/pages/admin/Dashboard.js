import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import { destinationAPI, packageAPI, bookingAPI, contactAPI } from '../../services/api';
import axios from 'axios';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        destinations: 0,
        packages: 0,
        bookings: 0,
        messages: 0,
        revenue: 0,
        subscribers: 0
    });
    const [recentBookings, setRecentBookings] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            setLoading(true);
            
            // Fetch all data in parallel
            const [destinationsRes, packagesRes, bookingsRes, messagesRes] = await Promise.all([
                destinationAPI.getAllDestinations(),
                packageAPI.getAllPackages(),
                bookingAPI.getAllBookings().catch(() => ({ data: [] })),
                axios.get('https://www.redgotrips.com/backend/api/contact/messages', {
                    headers: { 'x-auth-token': localStorage.getItem('token') }
                }).catch(() => ({ data: [] }))
            ]);

            const totalRevenue = bookingsRes.data?.reduce((sum, booking) => sum + booking.total_amount, 0) || 0;

            setStats({
                destinations: destinationsRes.data.length,
                packages: packagesRes.data.length,
                bookings: bookingsRes.data?.length || 0,
                messages: messagesRes.data?.length || 0,
                revenue: totalRevenue,
                subscribers: 1250 // This would come from newsletter API
            });

            setRecentBookings(bookingsRes.data?.slice(0, 5) || []);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const statCards = [
        { title: 'Total Destinations', value: stats.destinations, icon: 'fas fa-map-marked-alt', color: '#4299e1', link: '/admin/destinations' },
        { title: 'Total Packages', value: stats.packages, icon: 'fas fa-box', color: '#48bb78', link: '/admin/packages' },
        { title: 'Total Bookings', value: stats.bookings, icon: 'fas fa-calendar-check', color: '#ed8936', link: '/admin/bookings' },
        { title: 'Total Revenue', value: `₹${stats.revenue.toLocaleString()}`, icon: 'fas fa-rupee-sign', color: '#9f7aea', link: '/admin/bookings' },
        { title: 'Contact Messages', value: stats.messages, icon: 'fas fa-envelope', color: '#f56565', link: '/admin/messages' },
        { title: 'Newsletter Subs', value: stats.subscribers, icon: 'fas fa-newspaper', color: '#38b2ac', link: '/admin/newsletter' }
    ];

    if (loading) {
        return (
            <div className="admin-loading">
                <div className="spinner"></div>
                <p>Loading dashboard...</p>
            </div>
        );
    }

    return (
        <div className="admin-layout">
            <AdminSidebar />
            <div className="admin-main">
                <AdminHeader title="Dashboard" subtitle="Welcome back! Here's what's happening with your business." />
                
                <div className="dashboard-content">
                    {/* Stats Grid */}
                    <div className="stats-grid">
                        {statCards.map((stat, index) => (
                            <Link to={stat.link} key={index} className="stat-card">
                                <div className="stat-icon" style={{ backgroundColor: stat.color }}>
                                    <i className={stat.icon}></i>
                                </div>
                                <div className="stat-details">
                                    <h3>{stat.value}</h3>
                                    <p>{stat.title}</p>
                                </div>
                            </Link>
                        ))}
                    </div>

                    {/* Recent Bookings */}
                    <div className="recent-section">
                        <div className="section-header">
                            <h2>Recent Bookings</h2>
                            <Link to="/admin/bookings" className="view-all">
                                View All <i className="fas fa-arrow-right"></i>
                            </Link>
                        </div>

                        <div className="table-container">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Booking ID</th>
                                        <th>Customer</th>
                                        <th>Package</th>
                                        <th>Travel Date</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {recentBookings.length > 0 ? (
                                        recentBookings.map(booking => (
                                            <tr key={booking.id}>
                                                <td>
                                                    <span className="booking-id">{booking.booking_id}</span>
                                                </td>
                                                <td>
                                                    <div className="customer-info">
                                                        <strong>{booking.customer_name}</strong>
                                                        <small>{booking.customer_email}</small>
                                                    </div>
                                                </td>
                                                <td>{booking.package_title || 'N/A'}</td>
                                                <td>{new Date(booking.travel_date).toLocaleDateString()}</td>
                                                <td>₹{booking.total_amount?.toLocaleString()}</td>
                                                <td>
                                                    <span className={`status-badge ${booking.booking_status}`}>
                                                        {booking.booking_status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <Link to={`/admin/bookings/${booking.id}`} className="action-btn view">
                                                        <i className="fas fa-eye"></i>
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="7" className="no-data">
                                                No recent bookings found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Quick Actions */}
                    <div className="quick-actions">
                        <h2>Quick Actions</h2>
                        <div className="actions-grid">
                            <Link to="/admin/destinations/new" className="action-card">
                                <i className="fas fa-plus-circle"></i>
                                <span>Add Destination</span>
                            </Link>
                            <Link to="/admin/packages/new" className="action-card">
                                <i className="fas fa-box"></i>
                                <span>Add Package</span>
                            </Link>
                            <Link to="/admin/messages" className="action-card">
                                <i className="fas fa-envelope"></i>
                                <span>View Messages</span>
                            </Link>
                            <Link to="/admin/bookings" className="action-card">
                                <i className="fas fa-calendar-check"></i>
                                <span>Manage Bookings</span>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
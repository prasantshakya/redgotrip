import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import axios from 'axios';

const AdminBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [filteredBookings, setFilteredBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState(null);
    const [filters, setFilters] = useState({
        status: '',
        payment_status: '',
        search: '',
        from_date: '',
        to_date: ''
    });
    const [showFilters, setShowFilters] = useState(false);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [dateRange, setDateRange] = useState('all');

    useEffect(() => {
        fetchBookings();
        fetchStats();
    }, []);

    useEffect(() => {
        filterBookings();
    }, [bookings, filters]);

    const fetchBookings = async () => {
        try {
            setLoading(true);
            const token = localStorage.getItem('token');
            
            const response = await axios.get(
                `https://www.redgotrips.com/backend/api/bookings`,
                { headers: { 'x-auth-token': token } }
            );
            setBookings(response.data);
            setFilteredBookings(response.data);
        } catch (error) {
            console.error('Error fetching bookings:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await axios.get('https://www.redgotrips.com/backend/api/bookings/stats', {
                headers: { 'x-auth-token': token }
            });
            setStats(response.data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const filterBookings = () => {
        let filtered = [...bookings];

        // Search filter
        if (filters.search) {
            const searchLower = filters.search.toLowerCase();
            filtered = filtered.filter(booking => 
                booking.customer_name?.toLowerCase().includes(searchLower) ||
                booking.customer_email?.toLowerCase().includes(searchLower) ||
                booking.booking_id?.toLowerCase().includes(searchLower) ||
                booking.package_title?.toLowerCase().includes(searchLower)
            );
        }

        // Status filter
        if (filters.status) {
            filtered = filtered.filter(booking => booking.booking_status === filters.status);
        }

        // Payment status filter
        if (filters.payment_status) {
            filtered = filtered.filter(booking => booking.payment_status === filters.payment_status);
        }

        // Date range filter
        if (filters.from_date) {
            filtered = filtered.filter(booking => 
                new Date(booking.travel_date) >= new Date(filters.from_date)
            );
        }
        if (filters.to_date) {
            filtered = filtered.filter(booking => 
                new Date(booking.travel_date) <= new Date(filters.to_date)
            );
        }

        // Quick date range filters
        if (dateRange === 'today') {
            const today = new Date().toISOString().split('T')[0];
            filtered = filtered.filter(booking => booking.travel_date === today);
        } else if (dateRange === 'week') {
            const weekAgo = new Date();
            weekAgo.setDate(weekAgo.getDate() - 7);
            filtered = filtered.filter(booking => new Date(booking.travel_date) >= weekAgo);
        } else if (dateRange === 'month') {
            const monthAgo = new Date();
            monthAgo.setMonth(monthAgo.getMonth() - 1);
            filtered = filtered.filter(booking => new Date(booking.travel_date) >= monthAgo);
        }

        setFilteredBookings(filtered);
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const clearFilters = () => {
        setFilters({
            status: '',
            payment_status: '',
            search: '',
            from_date: '',
            to_date: ''
        });
        setDateRange('all');
        setFilteredBookings(bookings);
    };

    const handleStatusUpdate = async (id, status, paymentStatus, reason = '') => {
        try {
            setUpdating(true);
            const token = localStorage.getItem('token');
            await axios.patch(
                `https://www.redgotrips.com/backend/api/bookings/${id}/status`,
                { 
                    booking_status: status, 
                    payment_status: paymentStatus,
                    cancellation_reason: reason 
                },
                { headers: { 'x-auth-token': token } }
            );
            
            fetchBookings();
            fetchStats();
            setShowModal(false);
            // Show success notification
        } catch (error) {
            console.error('Error updating booking:', error);
        } finally {
            setUpdating(false);
        }
    };

    const exportBookings = async () => {
        try {
            const token = localStorage.getItem('token');
            
            const queryParams = new URLSearchParams();
            if (filters.from_date) queryParams.append('from_date', filters.from_date);
            if (filters.to_date) queryParams.append('to_date', filters.to_date);
            if (filters.status) queryParams.append('status', filters.status);

            const response = await axios.get(
                `https://www.redgotrips.com/backend/api/bookings/export?${queryParams.toString()}`,
                { headers: { 'x-auth-token': token } }
            );

            const csvData = response.data.data;
            if (csvData.length === 0) {
                alert('No data to export');
                return;
            }

            const headers = Object.keys(csvData[0]).join(',');
            const rows = csvData.map(row => Object.values(row).join(',')).join('\n');
            const csv = `${headers}\n${rows}`;

            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `bookings_${new Date().toISOString().split('T')[0]}.csv`;
            a.click();
        } catch (error) {
            console.error('Error exporting bookings:', error);
            alert('Failed to export bookings');
        }
    };

    const getStatusBadgeClass = (status) => {
        switch(status) {
            case 'confirmed': return 'status-badge success';
            case 'cancelled': return 'status-badge danger';
            case 'completed': return 'status-badge info';
            case 'pending': return 'status-badge warning';
            default: return 'status-badge secondary';
        }
    };

    const getPaymentBadgeClass = (status) => {
        switch(status) {
            case 'completed': return 'payment-badge success';
            case 'partial': return 'payment-badge warning';
            case 'pending': return 'payment-badge danger';
            default: return 'payment-badge secondary';
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    return (
        <div className="admin-layout">
            <AdminSidebar />
            <div className="admin-main">
                <AdminHeader 
                    title="Booking Management" 
                    subtitle="View and manage all customer bookings"
                />

                {/* Stats Cards */}
                {stats && (
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #334f7f 0%, #764ba2 100%)' }}>
                                <i className="fas fa-calendar-check"></i>
                            </div>
                            <div className="stat-details">
                                <span className="stat-label">Total Bookings</span>
                                <span className="stat-value">{stats.total}</span>
                                <span className="stat-trend positive">
                                    <i className="fas fa-arrow-up"></i> +12%
                                </span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #48bb78 0%, #38a169 100%)' }}>
                                <i className="fas fa-check-circle"></i>
                            </div>
                            <div className="stat-details">
                                <span className="stat-label">Confirmed</span>
                                <span className="stat-value">{stats.confirmed}</span>
                                <span className="stat-trend">
                                    {Math.round((stats.confirmed / stats.total) * 100)}% of total
                                </span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #f6ad55 0%, #ed8936 100%)' }}>
                                <i className="fas fa-clock"></i>
                            </div>
                            <div className="stat-details">
                                <span className="stat-label">Pending Payment</span>
                                <span className="stat-value">{stats.pending_payment}</span>
                                <span className="stat-trend warning">
                                    Action required
                                </span>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon" style={{ background: 'linear-gradient(135deg, #9f7aea 0%, #805ad5 100%)' }}>
                                <i className="fas fa-rupee-sign"></i>
                            </div>
                            <div className="stat-details">
                                <span className="stat-label">Total Revenue</span>
                                <span className="stat-value">{formatCurrency(stats.revenue)}</span>
                                <span className="stat-trend positive">
                                    <i className="fas fa-chart-line"></i> This month
                                </span>
                            </div>
                        </div>
                    </div>
                )}

                {/* Filters Section */}
                <div className="filters-card">
                    <div className="filters-header">
                        <h3>
                            <i className="fas fa-filter"></i>
                            Filter Bookings
                        </h3>
                        <button 
                            className="toggle-filters"
                            onClick={() => setShowFilters(!showFilters)}
                        >
                            {showFilters ? (
                                <>
                                    <i className="fas fa-chevron-up"></i>
                                    Hide Filters
                                </>
                            ) : (
                                <>
                                    <i className="fas fa-chevron-down"></i>
                                    Show Filters
                                </>
                            )}
                        </button>
                    </div>

                    {showFilters && (
                        <div className="filters-body">
                            {/* Quick Date Filters */}
                            <div className="quick-filters">
                                <button 
                                    className={`quick-filter-btn ${dateRange === 'all' ? 'active' : ''}`}
                                    onClick={() => setDateRange('all')}
                                >
                                    All Time
                                </button>
                                <button 
                                    className={`quick-filter-btn ${dateRange === 'today' ? 'active' : ''}`}
                                    onClick={() => setDateRange('today')}
                                >
                                    Today
                                </button>
                                <button 
                                    className={`quick-filter-btn ${dateRange === 'week' ? 'active' : ''}`}
                                    onClick={() => setDateRange('week')}
                                >
                                    Last 7 Days
                                </button>
                                <button 
                                    className={`quick-filter-btn ${dateRange === 'month' ? 'active' : ''}`}
                                    onClick={() => setDateRange('month')}
                                >
                                    Last 30 Days
                                </button>
                            </div>

                            <div className="filters-grid">
                                <div className="filter-group">
                                    <label>
                                        <i className="fas fa-search"></i>
                                        Search
                                    </label>
                                    <input
                                        type="text"
                                        name="search"
                                        placeholder="Name, email, booking ID..."
                                        value={filters.search}
                                        onChange={handleFilterChange}
                                        className="filter-input"
                                    />
                                </div>

                                <div className="filter-group">
                                    <label>
                                        <i className="fas fa-tag"></i>
                                        Booking Status
                                    </label>
                                    <select
                                        name="status"
                                        value={filters.status}
                                        onChange={handleFilterChange}
                                        className="filter-select"
                                    >
                                        <option value="">All Status</option>
                                        <option value="confirmed">Confirmed</option>
                                        <option value="pending">Pending</option>
                                        <option value="completed">Completed</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </div>

                                <div className="filter-group">
                                    <label>
                                        <i className="fas fa-credit-card"></i>
                                        Payment Status
                                    </label>
                                    <select
                                        name="payment_status"
                                        value={filters.payment_status}
                                        onChange={handleFilterChange}
                                        className="filter-select"
                                    >
                                        <option value="">All Payments</option>
                                        <option value="completed">Completed</option>
                                        <option value="partial">Partial</option>
                                        <option value="pending">Pending</option>
                                    </select>
                                </div>

                                <div className="filter-group">
                                    <label>
                                        <i className="fas fa-calendar-alt"></i>
                                        From Date
                                    </label>
                                    <input
                                        type="date"
                                        name="from_date"
                                        value={filters.from_date}
                                        onChange={handleFilterChange}
                                        className="filter-input"
                                    />
                                </div>

                                <div className="filter-group">
                                    <label>
                                        <i className="fas fa-calendar-alt"></i>
                                        To Date
                                    </label>
                                    <input
                                        type="date"
                                        name="to_date"
                                        value={filters.to_date}
                                        onChange={handleFilterChange}
                                        className="filter-input"
                                    />
                                </div>

                                <div className="filter-actions">
                                    <button className="export-btn" onClick={exportBookings}>
                                        <i className="fas fa-download"></i>
                                        Export CSV
                                    </button>
                                    <button className="reset-btn" onClick={clearFilters}>
                                        <i className="fas fa-undo-alt"></i>
                                        Reset
                                    </button>
                                </div>
                            </div>

                            {/* Active Filters */}
                            {(filters.search || filters.status || filters.payment_status || filters.from_date || filters.to_date || dateRange !== 'all') && (
                                <div className="active-filters">
                                    <span className="active-filters-label">Active Filters:</span>
                                    {filters.search && (
                                        <span className="filter-tag">
                                            Search: "{filters.search}"
                                            <i className="fas fa-times" onClick={() => setFilters({...filters, search: ''})}></i>
                                        </span>
                                    )}
                                    {filters.status && (
                                        <span className="filter-tag">
                                            Status: {filters.status}
                                            <i className="fas fa-times" onClick={() => setFilters({...filters, status: ''})}></i>
                                        </span>
                                    )}
                                    {filters.payment_status && (
                                        <span className="filter-tag">
                                            Payment: {filters.payment_status}
                                            <i className="fas fa-times" onClick={() => setFilters({...filters, payment_status: ''})}></i>
                                        </span>
                                    )}
                                    {dateRange !== 'all' && (
                                        <span className="filter-tag">
                                            Period: {dateRange}
                                            <i className="fas fa-times" onClick={() => setDateRange('all')}></i>
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Results Summary */}
                <div className="results-summary">
                    <div className="results-info">
                        <i className="fas fa-list"></i>
                        <span>
                            Showing <strong>{filteredBookings.length}</strong> of <strong>{bookings.length}</strong> bookings
                        </span>
                    </div>
                    <div className="results-actions">
                        <button className="refresh-btn" onClick={fetchBookings}>
                            <i className="fas fa-sync-alt"></i>
                            Refresh
                        </button>
                    </div>
                </div>

                {/* Bookings Table */}
                <div className="table-wrapper">
                    {loading ? (
                        <div className="loading-state">
                            <div className="spinner"></div>
                            <p>Loading bookings...</p>
                        </div>
                    ) : (
                        <div className="table-container">
                            <table className="bookings-table">
                                <thead>
                                    <tr>
                                        <th>Booking ID</th>
                                        <th>Customer Details</th>
                                        <th>Package</th>
                                        <th>Travel Date</th>
                                        <th>Amount</th>
                                        <th>Status</th>
                                        <th>Payment</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredBookings.length > 0 ? (
                                        filteredBookings.map(booking => (
                                            <tr key={booking.id} className="booking-row">
                                                <td>
                                                    <span className="booking-id">{booking.booking_id}</span>
                                                </td>
                                                <td>
                                                    <div className="customer-cell">
                                                        <div className="customer-avatar">
                                                            {booking.customer_name?.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div className="customer-details">
                                                            <span className="customer-name">{booking.customer_name}</span>
                                                            <span className="customer-email">{booking.customer_email}</span>
                                                            <span className="customer-phone">{booking.customer_phone}</span>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className="package-name">{booking.package_title || 'N/A'}</span>
                                                </td>
                                                <td>
                                                    <span className="travel-date">
                                                        <i className="far fa-calendar"></i>
                                                        {formatDate(booking.travel_date)}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="amount-cell">
                                                        <span className="total-amount">{formatCurrency(booking.total_amount)}</span>
                                                        {booking.advance_amount > 0 && (
                                                            <span className="advance-amount">
                                                                Adv: {formatCurrency(booking.advance_amount)}
                                                            </span>
                                                        )}
                                                    </div>
                                                </td>
                                                <td>
                                                    <span className={getStatusBadgeClass(booking.booking_status)}>
                                                        {booking.booking_status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className={getPaymentBadgeClass(booking.payment_status)}>
                                                        {booking.payment_status}
                                                    </span>
                                                </td>
                                                <td>
                                                    <div className="action-buttons">
                                                        <button 
                                                            className="action-btn edit"
                                                            onClick={() => {
                                                                setSelectedBooking(booking);
                                                                setShowModal(true);
                                                            }}
                                                            title="Edit Status"
                                                        >
                                                            <i className="fas fa-edit"></i>
                                                        </button>
                                                        <Link 
                                                            to={`/booking/track/${booking.booking_id}`} 
                                                            className="action-btn view"
                                                            target="_blank"
                                                            title="View Details"
                                                        >
                                                            <i className="fas fa-eye"></i>
                                                        </Link>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="8" className="no-data">
                                                <div className="empty-state">
                                                    <i className="fas fa-inbox"></i>
                                                    <h3>No Bookings Found</h3>
                                                    <p>Try adjusting your filters or clear them to see all bookings.</p>
                                                    <button className="clear-filters-btn" onClick={clearFilters}>
                                                        Clear All Filters
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Edit Status Modal */}
            {showModal && selectedBooking && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Update Booking Status</h2>
                            <button className="modal-close" onClick={() => setShowModal(false)}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>

                        <div className="modal-body">
                            <div className="booking-summary">
                                <div className="summary-item">
                                    <span className="summary-label">Booking ID</span>
                                    <span className="summary-value booking-id">{selectedBooking.booking_id}</span>
                                </div>
                                <div className="summary-item">
                                    <span className="summary-label">Customer</span>
                                    <span className="summary-value">{selectedBooking.customer_name}</span>
                                </div>
                                <div className="summary-item">
                                    <span className="summary-label">Package</span>
                                    <span className="summary-value">{selectedBooking.package_title}</span>
                                </div>
                                <div className="summary-item">
                                    <span className="summary-label">Total Amount</span>
                                    <span className="summary-value amount">{formatCurrency(selectedBooking.total_amount)}</span>
                                </div>
                            </div>

                            <form onSubmit={(e) => {
                                e.preventDefault();
                                const formData = new FormData(e.target);
                                handleStatusUpdate(
                                    selectedBooking.id,
                                    formData.get('booking_status'),
                                    formData.get('payment_status'),
                                    formData.get('cancellation_reason')
                                );
                            }}>
                                <div className="form-group">
                                    <label>Booking Status</label>
                                    <select 
                                        name="booking_status" 
                                        defaultValue={selectedBooking.booking_status}
                                        className="form-select"
                                    >
                                        <option value="confirmed">Confirmed</option>
                                        <option value="pending">Pending</option>
                                        <option value="completed">Completed</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Payment Status</label>
                                    <select 
                                        name="payment_status" 
                                        defaultValue={selectedBooking.payment_status}
                                        className="form-select"
                                    >
                                        <option value="completed">Completed</option>
                                        <option value="partial">Partial</option>
                                        <option value="pending">Pending</option>
                                    </select>
                                </div>

                                <div className="form-group">
                                    <label>Cancellation Reason (if applicable)</label>
                                    <textarea 
                                        name="cancellation_reason" 
                                        rows="3"
                                        defaultValue={selectedBooking.cancellation_reason}
                                        placeholder="Enter cancellation reason..."
                                        className="form-textarea"
                                    ></textarea>
                                </div>

                                <div className="modal-footer">
                                    <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn-primary" disabled={updating}>
                                        {updating ? (
                                            <>
                                                <i className="fas fa-spinner fa-spin"></i>
                                                Updating...
                                            </>
                                        ) : (
                                            'Update Status'
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminBookings;
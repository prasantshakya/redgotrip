import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { bookingAPI } from '../services/api';

const BookingTrack = () => {
    const [email, setEmail] = useState('');
    const [bookingId, setBookingId] = useState('');
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [searchMethod, setSearchMethod] = useState('email');
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [showCancelModal, setShowCancelModal] = useState(false);
    const [cancelling, setCancelling] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSelectedBooking(null);

        try {
            if (searchMethod === 'email') {
                const response = await bookingAPI.getCustomerBookings(email);
                setBookings(response.data);
                if (response.data.length === 0) {
                    setError('No bookings found with this email address');
                }
            } else {
                const response = await bookingAPI.trackBooking(bookingId);
                setBookings([response.data]);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch bookings. Please try again.');
            setBookings([]);
        } finally {
            setLoading(false);
        }
    };

    const handleCancelBooking = async () => {
        if (!selectedBooking) return;
        
        setCancelling(true);
        try {
            await bookingAPI.cancelBooking(selectedBooking.id, selectedBooking.customer_email);
            // Refresh bookings after cancellation
            if (searchMethod === 'email') {
                const response = await bookingAPI.getCustomerBookings(email);
                setBookings(response.data);
            } else {
                const response = await bookingAPI.trackBooking(bookingId);
                setBookings([response.data]);
            }
            setShowCancelModal(false);
            setSelectedBooking(null);
        } catch (err) {
            alert(err.response?.data?.message || 'Failed to cancel booking');
        } finally {
            setCancelling(false);
        }
    };

    const getStatusBadge = (status) => {
        const badges = {
            confirmed: { bg: '#dcfce7', color: '#166534', icon: 'fa-check-circle' },
            pending: { bg: '#fed7aa', color: '#9a3412', icon: 'fa-clock' },
            completed: { bg: '#dbeafe', color: '#1e40af', icon: 'fa-check-double' },
            cancelled: { bg: '#fee2e2', color: '#991b1b', icon: 'fa-times-circle' }
        };
        return badges[status] || { bg: '#f1f5f9', color: '#475569', icon: 'fa-circle' };
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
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
        <div className="booking-track-page">
            {/* Hero Section */}
            <section className="track-hero">
                <div className="hero-pattern"></div>
                <div className="hero-content">
                    <h1>
                        <span className="hero-subtitle">Track Your Journey</span>
                        <span className="hero-title">Booking Status</span>
                    </h1>
                    <p className="hero-description">
                        Enter your email or booking ID to view real-time status of your Kashmir adventure
                    </p>
                </div>
            
            </section>

            <div className="track-container">
                {/* Search Methods */}
                <div className="search-methods-card">
                    <div className="methods-header">
                        <h3>How would you like to track?</h3>
                    </div>
                    <div className="methods-grid">
                        <button 
                            className={`method-card ${searchMethod === 'email' ? 'active' : ''}`}
                            onClick={() => setSearchMethod('email')}
                        >
                            <div className="method-icon">
                                <i className="fas fa-envelope"></i>
                            </div>
                            <div className="method-info">
                                <h4>Search by Email</h4>
                                <p>View all bookings associated with your email</p>
                            </div>
                            {searchMethod === 'email' && (
                                <div className="method-check">
                                    <i className="fas fa-check-circle"></i>
                                </div>
                            )}
                        </button>

                        <button 
                            className={`method-card ${searchMethod === 'id' ? 'active' : ''}`}
                            onClick={() => setSearchMethod('id')}
                        >
                            <div className="method-icon">
                                <i className="fas fa-hashtag"></i>
                            </div>
                            <div className="method-info">
                                <h4>Search by Booking ID</h4>
                                <p>Track a specific booking using its unique ID</p>
                            </div>
                            {searchMethod === 'id' && (
                                <div className="method-check">
                                    <i className="fas fa-check-circle"></i>
                                </div>
                            )}
                        </button>
                    </div>
                </div>

                {/* Search Form */}
                <div className="search-section">
                    <form onSubmit={handleSearch} className="search-form-wrapper">
                        <div className="search-input-group">
                            {searchMethod === 'email' ? (
                                <>
                                    <div className="input-icon">
                                        <i className="fas fa-envelope"></i>
                                    </div>
                                    <input
                                        type="email"
                                        placeholder="Enter your email address"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className="search-input"
                                    />
                                </>
                            ) : (
                                <>
                                    <div className="input-icon">
                                        <i className="fas fa-hashtag"></i>
                                    </div>
                                    <input
                                        type="text"
                                        placeholder="Enter booking ID (e.g., BK1234567890)"
                                        value={bookingId}
                                        onChange={(e) => setBookingId(e.target.value)}
                                        required
                                        className="search-input"
                                    />
                                </>
                            )}
                        </div>
                        <button 
                            type="submit" 
                            className="search-action-btn" 
                            disabled={loading}
                        >
                            {loading ? (
                                <>
                                    <i className="fas fa-spinner fa-spin"></i>
                                    <span>Searching...</span>
                                </>
                            ) : (
                                <>
                                    <i className="fas fa-search"></i>
                                    <span>Track Booking</span>
                                </>
                            )}
                        </button>
                    </form>

                    {/* Recent Searches Hint */}
                    <div className="search-hint">
                        <i className="fas fa-lightbulb"></i>
                        <p>Tip: Your booking ID is in the confirmation email we sent you</p>
                    </div>
                </div>

                {/* Error Message */}
                {error && (
                    <div className="error-alert">
                        <i className="fas fa-exclamation-circle"></i>
                        <p>{error}</p>
                        <button onClick={() => setError(null)} className="error-dismiss">
                            <i className="fas fa-times"></i>
                        </button>
                    </div>
                )}

                {/* Loading Skeleton */}
                {loading && (
                    <div className="loading-skeleton">
                        {[1, 2, 3].map((i) => (
                            <div key={i} className="skeleton-card">
                                <div className="skeleton-header"></div>
                                <div className="skeleton-body">
                                    <div className="skeleton-line"></div>
                                    <div className="skeleton-line"></div>
                                    <div className="skeleton-line"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Bookings List */}
                {!loading && bookings.length > 0 && (
                    <div className="bookings-section">
                        <div className="bookings-header">
                            <h2>
                                <i className="fas fa-ticket-alt"></i>
                                Your Bookings
                                <span className="booking-count">{bookings.length}</span>
                            </h2>
                            <button 
                                className="clear-search-btn"
                                onClick={() => {
                                    setBookings([]);
                                    setEmail('');
                                    setBookingId('');
                                }}
                            >
                                <i className="fas fa-times"></i>
                                Clear Results
                            </button>
                        </div>

                        <div className="bookings-grid">
                            {bookings.map((booking) => {
                                const statusBadge = getStatusBadge(booking.booking_status);
                                return (
                                    <div key={booking.id} className="booking-card">
                                        {/* Card Header */}
                                        <div className="booking-card-header">
                                            <div className="booking-id-wrapper">
                                                <span className="id-label">Booking ID</span>
                                                <span className="id-value">{booking.booking_id}</span>
                                            </div>
                                            <div 
                                                className="status-badge"
                                                style={{ backgroundColor: statusBadge.bg, color: statusBadge.color }}
                                            >
                                                <i className={`fas ${statusBadge.icon}`}></i>
                                                <span>{booking.booking_status}</span>
                                            </div>
                                        </div>

                                        {/* Card Body */}
                                        <div className="booking-card-body">
                                            <div className="package-info">
                                                <h3>{booking.package_title}</h3>
                                                <div className="package-meta">
                                                    <span>
                                                        <i className="fas fa-calendar-alt"></i>
                                                        {formatDate(booking.travel_date)}
                                                    </span>
                                                    <span>
                                                        <i className="fas fa-users"></i>
                                                        {booking.adults} Adult{booking.adults !== 1 ? 's' : ''}, {booking.children} Child{booking.children !== 1 ? 'ren' : ''}
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="booking-details-grid">
                                                <div className="detail-item">
                                                    <span className="detail-label">Customer</span>
                                                    <span className="detail-value">{booking.customer_name}</span>
                                                </div>
                                                <div className="detail-item">
                                                    <span className="detail-label">Email</span>
                                                    <span className="detail-value">{booking.customer_email}</span>
                                                </div>
                                                <div className="detail-item">
                                                    <span className="detail-label">Phone</span>
                                                    <span className="detail-value">{booking.customer_phone}</span>
                                                </div>
                                                <div className="detail-item">
                                                    <span className="detail-label">Total Amount</span>
                                                    <span className="detail-value amount">
                                                        {formatCurrency(booking.total_amount)}
                                                    </span>
                                                </div>
                                                <div className="detail-item">
                                                    <span className="detail-label">Payment Status</span>
                                                    <span className={`payment-badge ${booking.payment_status}`}>
                                                        {booking.payment_status}
                                                    </span>
                                                </div>
                                                <div className="detail-item">
                                                    <span className="detail-label">Payment Method</span>
                                                    <span className="detail-value">{booking.payment_method || 'Online'}</span>
                                                </div>
                                            </div>

                                            {booking.special_requests && (
                                                <div className="special-requests">
                                                    <i className="fas fa-comment-dots"></i>
                                                    <p>{booking.special_requests}</p>
                                                </div>
                                            )}
                                        </div>

                                        {/* Card Footer */}
                                        <div className="booking-card-footer">
                                            <Link 
                                                to={`/booking/${booking.package_id}`} 
                                                className="footer-action modify"
                                            >
                                                <i className="fas fa-edit"></i>
                                                <span>Modify</span>
                                            </Link>
                                            <button 
                                                className="footer-action cancel"
                                                onClick={() => {
                                                    setSelectedBooking(booking);
                                                    setShowCancelModal(true);
                                                }}
                                                disabled={booking.booking_status === 'cancelled' || booking.booking_status === 'completed'}
                                            >
                                                <i className="fas fa-times-circle"></i>
                                                <span>Cancel</span>
                                            </button>
                                            <Link 
                                                to={`/invoice/${booking.booking_id}`} 
                                                className="footer-action invoice"
                                            >
                                                <i className="fas fa-file-invoice"></i>
                                                <span>Invoice</span>
                                            </Link>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* No Results State */}
                {!loading && bookings.length === 0 && !error && (
                    <div className="no-results">
                        <div className="no-results-icon">
                            <i className="fas fa-search"></i>
                        </div>
                        <h3>No Bookings Found</h3>
                        <p>Enter your email or booking ID above to track your bookings</p>
                        <div className="help-tips">
                            <h4>Quick Tips:</h4>
                            <ul>
                                <li><i className="fas fa-check"></i> Check your email for the booking confirmation</li>
                                <li><i className="fas fa-check"></i> Booking ID starts with 'BK' followed by numbers</li>
                                <li><i className="fas fa-check"></i> Use the email you provided during booking</li>
                            </ul>
                        </div>
                    </div>
                )}
            </div>

            {/* Cancel Confirmation Modal */}
            {showCancelModal && selectedBooking && (
                <div className="modal-overlay" onClick={() => setShowCancelModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-icon warning">
                                <i className="fas fa-exclamation-triangle"></i>
                            </div>
                            <h2>Cancel Booking</h2>
                            <button className="modal-close" onClick={() => setShowCancelModal(false)}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>
                        <div className="modal-body">
                            <p>Are you sure you want to cancel this booking?</p>
                            <div className="booking-summary">
                                <p><strong>Booking ID:</strong> {selectedBooking.booking_id}</p>
                                <p><strong>Package:</strong> {selectedBooking.package_title}</p>
                                <p><strong>Travel Date:</strong> {formatDate(selectedBooking.travel_date)}</p>
                                <p><strong>Amount:</strong> {formatCurrency(selectedBooking.total_amount)}</p>
                            </div>
                            <p className="cancellation-note">
                                <i className="fas fa-info-circle"></i>
                                Cancellation charges may apply as per our policy. Refunds will be processed within 7-10 business days.
                            </p>
                        </div>
                        <div className="modal-footer">
                            <button 
                                className="btn-secondary" 
                                onClick={() => setShowCancelModal(false)}
                                disabled={cancelling}
                            >
                                Keep Booking
                            </button>
                            <button 
                                className="btn-danger" 
                                onClick={handleCancelBooking}
                                disabled={cancelling}
                            >
                                {cancelling ? (
                                    <>
                                        <i className="fas fa-spinner fa-spin"></i>
                                        Cancelling...
                                    </>
                                ) : (
                                    'Yes, Cancel Booking'
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <style jsx>{`
                .booking-track-page {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
                }

                /* Hero Section */
                .track-hero {
                    position: relative;
                    background: linear-gradient(135deg, #ec3134 0%, #ff6b35 100%);
                    padding: 5rem 2rem 2rem;
                    overflow: hidden;
                }

                .hero-pattern {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background-image: url('data:image/svg+xml,%3Csvg width="60" height="60" viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg"%3E%3Cpath d="M30 0 L60 30 L30 60 L0 30 Z" fill="rgba(255,255,255,0.03)" /%3E%3C/svg%3E');
                    opacity: 0.5;
                }

                .hero-content {
                    position: relative;
                    max-width: 800px;
                    margin: 0 auto;
                    text-align: center;
                    color: white;
                    z-index: 2;
                }

                .hero-subtitle {
                    display: block;
                    font-size: 1.2rem;
                    text-transform: uppercase;
                    letter-spacing: 3px;
                    margin-bottom: 1rem;
                    opacity: 0.9;
                }

                .hero-title {
                    display: block;
                    font-size: 3.5rem;
                    font-weight: 800;
                    margin-bottom: 1.5rem;
                    text-shadow: 2px 2px 4px rgba(0,0,0,0.2);
                }

                .hero-description {
                    font-size: 1.2rem;
                    max-width: 600px;
                    margin: 0 auto;
                    opacity: 0.95;
                }

                .hero-wave {
                    position: absolute;
                    bottom: 0;
                    left: 0;
                    right: 0;
                }

                .hero-wave svg {
                    width: 100%;
                    height: auto;
                    display: block;
                    fill: #f8fafc;
                }

                /* Container */
                .track-container {
                    max-width: 1200px;
                    margin: -3rem auto 0;
                    padding: 0 2rem 4rem;
                    position: relative;
                    z-index: 10;
                }

                /* Search Methods Card */
                .search-methods-card {
                    background: white;
                    border-radius: 20px;
                    padding: 2rem;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                    margin-bottom: 2rem;
                }

                .methods-header h3 {
                    color: #1e293b;
                    margin-bottom: 1.5rem;
                    font-size: 1.2rem;
                }

                .methods-grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1rem;
                }

                .method-card {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    padding: 1.5rem;
                    border: 2px solid #e2e8f0;
                    border-radius: 12px;
                    background: white;
                    cursor: pointer;
                    transition: all 0.3s;
                    position: relative;
                    text-align: left;
                }

                .method-card:hover {
                    border-color: #ec3134;
                    transform: translateY(-2px);
                    box-shadow: 0 10px 25px rgba(236,49,52,0.1);
                }

                .method-card.active {
                    border-color: #ec3134;
                    background: linear-gradient(135deg, #fff5f5 0%, #fff 100%);
                }

                .method-icon {
                    width: 50px;
                    height: 50px;
                    background: #f1f5f9;
                    border-radius: 12px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #ec3134;
                    font-size: 1.5rem;
                }

                .method-info h4 {
                    color: #1e293b;
                    margin-bottom: 0.25rem;
                }

                .method-info p {
                    color: #64748b;
                    font-size: 0.9rem;
                    margin: 0;
                }

                .method-check {
                    position: absolute;
                    top: 1rem;
                    right: 1rem;
                    color: #ec3134;
                    font-size: 1.2rem;
                }

                /* Search Section */
                .search-section {
                    margin-bottom: 2rem;
                }

                .search-form-wrapper {
                    display: flex;
                    gap: 1rem;
                    background: white;
                    border-radius: 60px;
                    padding: 0.5rem;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                }

                .search-input-group {
                    flex: 1;
                    position: relative;
                }

                .input-icon {
                    position: absolute;
                    left: 1.5rem;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #94a3b8;
                    font-size: 1.1rem;
                }

                .search-input {
                    width: 100%;
                    padding: 1.25rem 1.25rem 1.25rem 3.5rem;
                    border: none;
                    border-radius: 60px;
                    font-size: 1rem;
                    background: transparent;
                }

                .search-input:focus {
                    outline: none;
                }

                .search-action-btn {
                    padding: 1rem 2rem;
                    background: linear-gradient(135deg, #ec3134, #ff6b35);
                    color: white;
                    border: none;
                    border-radius: 60px;
                    font-size: 1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    white-space: nowrap;
                }

                .search-action-btn:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 10px 25px rgba(236,49,52,0.3);
                }

                .search-action-btn:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .search-hint {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    margin-top: 1rem;
                    padding: 0.75rem 1rem;
                    background: #fff7ed;
                    border-radius: 8px;
                    color: #9a3412;
                    font-size: 0.9rem;
                }

                .search-hint i {
                    color: #f97316;
                }

                /* Error Alert */
                .error-alert {
                    background: #fee2e2;
                    border: 1px solid #fecaca;
                    border-radius: 12px;
                    padding: 1rem 1.5rem;
                    margin-bottom: 2rem;
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    color: #991b1b;
                    position: relative;
                }

                .error-alert i {
                    font-size: 1.2rem;
                }

                .error-alert p {
                    flex: 1;
                    margin: 0;
                }

                .error-dismiss {
                    background: none;
                    border: none;
                    color: #991b1b;
                    cursor: pointer;
                    font-size: 1rem;
                    padding: 0.25rem;
                }

                /* Loading Skeleton */
                .loading-skeleton {
                    display: grid;
                    gap: 1.5rem;
                }

                .skeleton-card {
                    background: white;
                    border-radius: 20px;
                    padding: 1.5rem;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.05);
                }

                .skeleton-header {
                    height: 40px;
                    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                    background-size: 200% 100%;
                    animation: loading 1.5s infinite;
                    border-radius: 8px;
                    margin-bottom: 1rem;
                }

                .skeleton-body {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }

                .skeleton-line {
                    height: 20px;
                    background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
                    background-size: 200% 100%;
                    animation: loading 1.5s infinite;
                    border-radius: 4px;
                }

                @keyframes loading {
                    0% { background-position: 200% 0; }
                    100% { background-position: -200% 0; }
                }

                /* Bookings Section */
                .bookings-section {
                    margin-top: 2rem;
                }

                .bookings-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 1.5rem;
                }

                .bookings-header h2 {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    font-size: 1.5rem;
                    color: #1e293b;
                }

                .bookings-header h2 i {
                    color: #ec3134;
                }

                .booking-count {
                    background: #f1f5f9;
                    color: #1e293b;
                    padding: 0.25rem 0.75rem;
                    border-radius: 50px;
                    font-size: 0.9rem;
                    margin-left: 0.5rem;
                }

                .clear-search-btn {
                    background: none;
                    border: 1px solid #e2e8f0;
                    padding: 0.5rem 1rem;
                    border-radius: 8px;
                    color: #64748b;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    transition: all 0.3s;
                }

                .clear-search-btn:hover {
                    background: #f1f5f9;
                    border-color: #ec3134;
                    color: #ec3134;
                }

                .bookings-grid {
                    display: grid;
                    gap: 1.5rem;
                }

                .booking-card {
                    background: white;
                    border-radius: 20px;
                    overflow: hidden;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.05);
                    transition: all 0.3s;
                }

                .booking-card:hover {
                    transform: translateY(-5px);
                    box-shadow: 0 20px 40px rgba(236,49,52,0.1);
                }

                .booking-card-header {
                    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
                    padding: 1.5rem;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-bottom: 1px solid #e2e8f0;
                }

                .booking-id-wrapper {
                    display: flex;
                    flex-direction: column;
                }

                .id-label {
                    font-size: 0.8rem;
                    color: #64748b;
                }

                .id-value {
                    font-size: 1.1rem;
                    font-weight: 600;
                    color: #1e293b;
                    font-family: monospace;
                }

                .status-badge {
                    padding: 0.5rem 1rem;
                    border-radius: 50px;
                    font-size: 0.9rem;
                    font-weight: 600;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }

                .booking-card-body {
                    padding: 1.5rem;
                }

                .package-info h3 {
                    font-size: 1.2rem;
                    color: #1e293b;
                    margin-bottom: 0.5rem;
                }

                .package-meta {
                    display: flex;
                    gap: 1rem;
                    margin-bottom: 1.5rem;
                }

                .package-meta span {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: #64748b;
                    font-size: 0.9rem;
                }

                .package-meta i {
                    color: #ec3134;
                }

                .booking-details-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
                    gap: 1rem;
                    margin-bottom: 1rem;
                }

                .detail-item {
                    display: flex;
                    flex-direction: column;
                    gap: 0.25rem;
                }

                .detail-label {
                    font-size: 0.8rem;
                    color: #94a3b8;
                    text-transform: uppercase;
                    letter-spacing: 0.5px;
                }

                .detail-value {
                    font-size: 1rem;
                    color: #1e293b;
                    font-weight: 500;
                }

                .detail-value.amount {
                    color: #ec3134;
                    font-weight: 600;
                }

                .payment-badge {
                    display: inline-block;
                    padding: 0.25rem 0.75rem;
                    border-radius: 50px;
                    font-size: 0.8rem;
                    font-weight: 600;
                    text-transform: capitalize;
                }

                .payment-badge.completed {
                    background: #dcfce7;
                    color: #166534;
                }

                .payment-badge.partial {
                    background: #fed7aa;
                    color: #9a3412;
                }

                .payment-badge.pending {
                    background: #fee2e2;
                    color: #991b1b;
                }

                .special-requests {
                    display: flex;
                    gap: 0.75rem;
                    padding: 1rem;
                    background: #fff7ed;
                    border-radius: 8px;
                    margin-top: 1rem;
                }

                .special-requests i {
                    color: #ec3134;
                }

                .special-requests p {
                    color: #7b341e;
                    font-size: 0.9rem;
                    margin: 0;
                }

                .booking-card-footer {
                    display: flex;
                    border-top: 1px solid #e2e8f0;
                }

                .footer-action {
                    flex: 1;
                    padding: 1rem;
                    text-align: center;
                    text-decoration: none;
                    font-size: 0.9rem;
                    font-weight: 500;
                    transition: all 0.3s;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    border: none;
                    background: white;
                    cursor: pointer;
                }

                .footer-action.modify {
                    color: #3b82f6;
                    border-right: 1px solid #e2e8f0;
                }

                .footer-action.modify:hover {
                    background: #eff6ff;
                }

                .footer-action.cancel {
                    color: #ef4444;
                    border-right: 1px solid #e2e8f0;
                }

                .footer-action.cancel:hover:not(:disabled) {
                    background: #fee2e2;
                }

                .footer-action.cancel:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                .footer-action.invoice {
                    color: #8b5cf6;
                }

                .footer-action.invoice:hover {
                    background: #f5f3ff;
                }

                /* No Results */
                .no-results {
                    text-align: center;
                    padding: 4rem 2rem;
                    background: white;
                    border-radius: 20px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.05);
                }

                .no-results-icon {
                    width: 100px;
                    height: 100px;
                    background: #f1f5f9;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 1.5rem;
                    font-size: 2.5rem;
                    color: #94a3b8;
                }

                .no-results h3 {
                    color: #1e293b;
                    margin-bottom: 0.5rem;
                }

                .no-results p {
                    color: #64748b;
                    margin-bottom: 2rem;
                }

                .help-tips {
                    max-width: 400px;
                    margin: 0 auto;
                    padding: 1.5rem;
                    background: #f8fafc;
                    border-radius: 12px;
                    text-align: left;
                }

                .help-tips h4 {
                    color: #1e293b;
                    margin-bottom: 1rem;
                }

                .help-tips ul {
                    list-style: none;
                    padding: 0;
                }

                .help-tips li {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: #475569;
                    margin-bottom: 0.5rem;
                }

                .help-tips li i {
                    color: #10b981;
                }

                /* Modal */
                .modal-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: rgba(0,0,0,0.5);
                    backdrop-filter: blur(5px);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    z-index: 1000;
                    padding: 1rem;
                }

                .modal-content {
                    background: white;
                    border-radius: 20px;
                    max-width: 500px;
                    width: 100%;
                    max-height: 90vh;
                    overflow-y: auto;
                }

                .modal-header {
                    padding: 1.5rem;
                    border-bottom: 1px solid #e2e8f0;
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    position: relative;
                }

                .modal-icon {
                    width: 50px;
                    height: 50px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-size: 1.5rem;
                }

                .modal-icon.warning {
                    background: #fee2e2;
                    color: #ef4444;
                }

                .modal-header h2 {
                    flex: 1;
                    margin: 0;
                    font-size: 1.3rem;
                }

                .modal-close {
                    background: none;
                    border: none;
                    font-size: 1.2rem;
                    cursor: pointer;
                    color: #64748b;
                }

                .modal-body {
                    padding: 1.5rem;
                }

                .booking-summary {
                    background: #f8fafc;
                    padding: 1rem;
                    border-radius: 8px;
                    margin: 1rem 0;
                }

                .booking-summary p {
                    margin: 0.5rem 0;
                }

                .cancellation-note {
                    display: flex;
                    align-items: flex-start;
                    gap: 0.5rem;
                    padding: 1rem;
                    background: #fffbeb;
                    border-radius: 8px;
                    color: #92400e;
                    font-size: 0.9rem;
                }

                .cancellation-note i {
                    color: #f59e0b;
                }

                .modal-footer {
                    padding: 1.5rem;
                    border-top: 1px solid #e2e8f0;
                    display: flex;
                    gap: 1rem;
                }

                .btn-secondary,
                .btn-danger {
                    flex: 1;
                    padding: 0.75rem;
                    border: none;
                    border-radius: 8px;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s;
                }

                .btn-secondary {
                    background: #f1f5f9;
                    color: #475569;
                }

                .btn-secondary:hover:not(:disabled) {
                    background: #e2e8f0;
                }

                .btn-danger {
                    background: #ef4444;
                    color: white;
                }

                .btn-danger:hover:not(:disabled) {
                    background: #dc2626;
                }

                .btn-danger:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                /* Responsive */
                @media (max-width: 768px) {
                    .hero-title {
                        font-size: 2.5rem;
                    }

                    .methods-grid {
                        grid-template-columns: 1fr;
                    }

                    .search-form-wrapper {
                        flex-direction: column;
                        border-radius: 20px;
                    }

                    .search-action-btn {
                        width: 100%;
                        justify-content: center;
                    }

                    .booking-details-grid {
                        grid-template-columns: 1fr;
                    }

                    .booking-card-footer {
                        flex-direction: column;
                    }

                    .footer-action {
                        border-right: none;
                        border-bottom: 1px solid #e2e8f0;
                    }

                    .footer-action:last-child {
                        border-bottom: none;
                    }

                    .modal-footer {
                        flex-direction: column;
                    }
                }

                @media (max-width: 480px) {
                    .track-container {
                        padding: 0 1rem 3rem;
                    }

                    .hero-title {
                        font-size: 2rem;
                    }

                    .booking-card-header {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 1rem;
                    }
                }
            `}</style>
        </div>
    );
};

export default BookingTrack;
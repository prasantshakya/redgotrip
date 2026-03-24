import React, { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { bookingAPI } from '../services/api';

const BookingSuccess = () => {
    const { bookingId } = useParams();
    const [booking, setBooking] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchBookingDetails();
    }, [bookingId]);

    const fetchBookingDetails = async () => {
        try {
            setLoading(true);
            const response = await bookingAPI.trackBooking(bookingId);
            setBooking(response.data);
        } catch (err) {
            setError('Failed to load booking details');
            console.error('Error:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="booking-success-loading">
                <div className="spinner"></div>
                <p>Loading booking details...</p>
            </div>
        );
    }

    if (error || !booking) {
        return (
            <div className="booking-success-error">
                <i className="fas fa-exclamation-circle"></i>
                <h2>Booking Not Found</h2>
                <p>{error || 'The booking you are looking for does not exist.'}</p>
                <Link to="/" className="home-btn">Go to Home</Link>
            </div>
        );
    }

    return (
        <div className="booking-success-page">
            <div className="success-container">
                <div className="success-header">
                    <div className="success-icon">
                        <i className="fas fa-check-circle"></i>
                    </div>
                    <h1>Booking Confirmed!</h1>
                    <p>Your booking has been successfully created.</p>
                </div>

                <div className="booking-details-card">
                    <h2>Booking Details</h2>
                    
                    <div className="detail-row">
                        <span className="detail-label">Booking ID</span>
                        <span className="detail-value booking-id">{booking.booking_id}</span>
                    </div>

                    <div className="detail-row">
                        <span className="detail-label">Package</span>
                        <span className="detail-value">{booking.package_title}</span>
                    </div>

                    <div className="detail-row">
                        <span className="detail-label">Customer Name</span>
                        <span className="detail-value">{booking.customer_name}</span>
                    </div>

                    <div className="detail-row">
                        <span className="detail-label">Email</span>
                        <span className="detail-value">{booking.customer_email}</span>
                    </div>

                    <div className="detail-row">
                        <span className="detail-label">Travel Date</span>
                        <span className="detail-value">
                            {new Date(booking.travel_date).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric'
                            })}
                        </span>
                    </div>

                    <div className="detail-row">
                        <span className="detail-label">Travelers</span>
                        <span className="detail-value">
                            {booking.adults} Adults, {booking.children} Children
                        </span>
                    </div>

                    <div className="detail-row total">
                        <span className="detail-label">Total Amount</span>
                        <span className="detail-value">₹{booking.total_amount?.toLocaleString()}</span>
                    </div>

                    <div className="detail-row">
                        <span className="detail-label">Payment Status</span>
                        <span className={`detail-value status-badge ${booking.payment_status}`}>
                            {booking.payment_status}
                        </span>
                    </div>

                    <div className="detail-row">
                        <span className="detail-label">Booking Status</span>
                        <span className={`detail-value status-badge ${booking.booking_status}`}>
                            {booking.booking_status}
                        </span>
                    </div>
                </div>

                {booking.special_requests && (
                    <div className="special-requests-card">
                        <h3>Special Requests</h3>
                        <p>{booking.special_requests}</p>
                    </div>
                )}

                <div className="next-steps">
                    <h3>Next Steps</h3>
                    <ul>
                        <li>
                            <i className="fas fa-envelope"></i>
                            <span>You will receive a confirmation email shortly</span>
                        </li>
                        <li>
                            <i className="fas fa-phone-alt"></i>
                            <span>Our team will contact you within 24 hours</span>
                        </li>
                        <li>
                            <i className="fas fa-calendar-check"></i>
                            <span>Save your booking ID for future reference</span>
                        </li>
                    </ul>
                </div>

                <div className="action-buttons">
                    <Link to="/" className="btn-home">
                        <i className="fas fa-home"></i>
                        Go to Home
                    </Link>
                    <Link to="/packages" className="btn-packages">
                        <i className="fas fa-box"></i>
                        Browse More Packages
                    </Link>
                </div>

                <div className="contact-support">
                    <p>Need help? Contact our support team</p>
                    <a href="tel:+919580903041" className="support-phone">
                        <i className="fas fa-phone-alt"></i> +91 9580903041
                    </a>
                    <a href="mailto:bookings@redgotrip.com" className="support-email">
                        <i className="fas fa-envelope"></i> bookings@redgotrip.com
                    </a>
                </div>
            </div>

            <style jsx>{`
                .booking-success-page {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
                    padding: 3rem 1rem;
                }

                .success-container {
                    max-width: 800px;
                    margin: 0 auto;
                    background: white;
                    border-radius: 24px;
                    padding: 3rem;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                }

                .success-header {
                    text-align: center;
                    margin-bottom: 3rem;
                }

                .success-icon {
                    width: 80px;
                    height: 80px;
                    background: linear-gradient(135deg, #22c55e, #16a34a);
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    margin: 0 auto 1.5rem;
                    color: white;
                    font-size: 40px;
                    animation: scaleIn 0.5s ease;
                }

                @keyframes scaleIn {
                    from {
                        transform: scale(0);
                    }
                    to {
                        transform: scale(1);
                    }
                }

                .success-header h1 {
                    font-size: 32px;
                    color: #1e293b;
                    margin-bottom: 0.5rem;
                }

                .success-header p {
                    color: #64748b;
                }

                .booking-details-card {
                    background: #f8fafc;
                    border-radius: 16px;
                    padding: 2rem;
                    margin-bottom: 2rem;
                }

                .booking-details-card h2 {
                    font-size: 20px;
                    color: #1e293b;
                    margin-bottom: 1.5rem;
                }

                .detail-row {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    padding: 1rem 0;
                    border-bottom: 1px solid #e2e8f0;
                }

                .detail-row:last-child {
                    border-bottom: none;
                }

                .detail-row.total {
                    font-weight: 700;
                    font-size: 18px;
                    color: #ec3134;
                }

                .detail-label {
                    color: #64748b;
                }

                .detail-value {
                    color: #1e293b;
                    font-weight: 500;
                }

                .detail-value.booking-id {
                    font-family: monospace;
                    font-size: 14px;
                    background: #e2e8f0;
                    padding: 0.25rem 0.75rem;
                    border-radius: 4px;
                }

                .status-badge {
                    padding: 0.25rem 0.75rem;
                    border-radius: 50px;
                    font-size: 12px;
                    font-weight: 600;
                    text-transform: capitalize;
                }

                .status-badge.confirmed {
                    background: #dcfce7;
                    color: #166534;
                }

                .status-badge.pending {
                    background: #fed7aa;
                    color: #9a3412;
                }

                .status-badge.completed {
                    background: #cffafe;
                    color: #155e75;
                }

                .status-badge.cancelled {
                    background: #fee2e2;
                    color: #991b1b;
                }

                .special-requests-card {
                    background: #fff7ed;
                    border-radius: 16px;
                    padding: 2rem;
                    margin-bottom: 2rem;
                }

                .special-requests-card h3 {
                    font-size: 18px;
                    color: #9a3412;
                    margin-bottom: 1rem;
                }

                .special-requests-card p {
                    color: #7b341e;
                    line-height: 1.8;
                }

                .next-steps {
                    margin-bottom: 2rem;
                }

                .next-steps h3 {
                    font-size: 18px;
                    color: #1e293b;
                    margin-bottom: 1rem;
                }

                .next-steps ul {
                    list-style: none;
                    padding: 0;
                }

                .next-steps li {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    padding: 1rem;
                    background: #f1f5f9;
                    border-radius: 8px;
                    margin-bottom: 0.75rem;
                }

                .next-steps li i {
                    width: 24px;
                    color: #ec3134;
                }

                .action-buttons {
                    display: flex;
                    gap: 1rem;
                    margin-bottom: 2rem;
                }

                .btn-home, .btn-packages {
                    flex: 1;
                    padding: 1rem;
                    border-radius: 12px;
                    font-weight: 600;
                    text-decoration: none;
                    text-align: center;
                    transition: all 0.3s;
                }

                .btn-home {
                    background: #f1f5f9;
                    color: #1e293b;
                }

                .btn-home:hover {
                    background: #e2e8f0;
                }

                .btn-packages {
                    background: linear-gradient(135deg, #ec3134, #ea580c);
                    color: white;
                }

                .btn-packages:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 10px 25px rgba(249, 115, 22, 0.3);
                }

                .contact-support {
                    text-align: center;
                    padding-top: 2rem;
                    border-top: 1px solid #e2e8f0;
                }

                .contact-support p {
                    color: #64748b;
                    margin-bottom: 1rem;
                }

                .support-phone, .support-email {
                    display: inline-block;
                    margin: 0.5rem 1rem;
                    color: #1e293b;
                    text-decoration: none;
                }

                .support-phone i, .support-email i {
                    margin-right: 0.5rem;
                    color: #ec3134;
                }

                @media (max-width: 640px) {
                    .success-container {
                        padding: 2rem;
                    }

                    .action-buttons {
                        flex-direction: column;
                    }

                    .detail-row {
                        flex-direction: column;
                        align-items: flex-start;
                        gap: 0.5rem;
                    }
                }
            `}</style>
        </div>
    );
};

export default BookingSuccess;
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useBooking } from '../hooks/useBookings';
import { packageAPI } from '../services/api';
import { paymentService } from '../services/paymentService';

const Booking = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [packageData, setPackageData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [processingPayment, setProcessingPayment] = useState(false);
    const { createBooking, loading: bookingLoading, error } = useBooking();
    
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        adults: 2,
        children: 0,
        travelDate: '',
        specialRequests: '',
        paymentMethod: 'full'
    });

    const [currentStep, setCurrentStep] = useState(1);
    const [formErrors, setFormErrors] = useState({});

    // Helper function to get image URL
    const getImageUrl = (imagePath) => {
        if (!imagePath) return 'https://via.placeholder.com/300x200?text=No+Image';
        if (imagePath.startsWith('http')) return imagePath;
        if (imagePath.startsWith('data:')) return imagePath;
        return `https://www.redgotrips.com/backend/uploads/${imagePath}`;
    };

    useEffect(() => {
        fetchPackage();
        window.scrollTo(0, 0);
    }, [id]);

    const fetchPackage = async () => {
        try {
            setLoading(true);
            const response = await packageAPI.getPackageById(id);
            // Process image URL
            const data = {
                ...response.data,
                image: getImageUrl(response.data.image),
                gallery: response.data.gallery?.map(img => getImageUrl(img))
            };
            setPackageData(data);
        } catch (err) {
            console.error('Error fetching package:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
        if (formErrors[e.target.name]) {
            setFormErrors({
                ...formErrors,
                [e.target.name]: null
            });
        }
    };

    const validateStep1 = () => {
        const errors = {};
        if (!formData.name.trim()) errors.name = 'Full name is required';
        if (!formData.email.trim()) {
            errors.email = 'Email is required';
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            errors.email = 'Email is invalid';
        }
        if (!formData.phone.trim()) {
            errors.phone = 'Phone number is required';
        } else if (!/^\d{10}$/.test(formData.phone)) {
            errors.phone = 'Phone number must be 10 digits';
        }
        if (!formData.travelDate) errors.travelDate = 'Travel date is required';
        
        setFormErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleNext = () => {
        if (validateStep1()) {
            setCurrentStep(2);
            window.scrollTo(0, 0);
        }
    };

    const handlePrevious = () => {
        setCurrentStep(1);
        window.scrollTo(0, 0);
    };

    const processPayment = async (bookingId, amount) => {
        try {
            setProcessingPayment(true);

            // Create Razorpay order
            const orderData = await paymentService.createOrder(amount, `booking_${bookingId}`);
            
            // Initialize payment
            const paymentResponse = await paymentService.initPayment({
                amount: orderData.amount,
                currency: orderData.currency,
                orderId: orderData.orderId,
                description: `Payment for ${packageData.title}`,
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                notes: {
                    booking_id: bookingId,
                    package_id: id
                }
            });

            // Verify payment
            const verification = await paymentService.verifyPayment({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature
            }, bookingId);

            if (verification.success) {
                navigate(`/booking-success/${bookingId}?payment=success`);
            } else {
                throw new Error('Payment verification failed');
            }

        } catch (error) {
            console.error('Payment error:', error);
            alert(error.message || 'Payment failed. Please try again.');
        } finally {
            setProcessingPayment(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (currentStep === 1) {
            handleNext();
        } else {
            try {
                // Calculate amounts
                const subtotal = packageData.price * (parseInt(formData.adults) + parseInt(formData.children) * 0.5);
                const gst = (subtotal * 5) / 100;
                const total = subtotal + gst;
                const advanceAmount = total * 0.2;

                // Create booking first
                const bookingData = {
                    package_id: parseInt(id),
                    customer_name: formData.name,
                    customer_email: formData.email,
                    customer_phone: formData.phone,
                    adults: parseInt(formData.adults),
                    children: parseInt(formData.children),
                    travel_date: formData.travelDate,
                    special_requests: formData.specialRequests,
                    total_amount: total,
                    advance_amount: formData.paymentMethod === 'advance' ? advanceAmount : total,
                    payment_method: formData.paymentMethod === 'advance' ? 'advance' : 'full'
                };

                console.log('Sending booking data:', bookingData); // For debugging


                const response = await createBooking(bookingData);
                const bookingId = response.bookingId;

                // Process payment
                const paymentAmount = formData.paymentMethod === 'advance' ? advanceAmount : total;
                await processPayment(bookingId, paymentAmount);

            } catch (err) {
                console.error('Booking failed:', err);
                alert('Failed to create booking. Please try again.');
            }
        }
    };

    if (loading) {
        return (
            <div className="booking-loading">
                <div className="loading-spinner">
                    <div className="spinner"></div>
                    <p>Loading booking details...</p>
                </div>
            </div>
        );
    }

    if (!packageData) {
        return (
            <div className="booking-error">
                <div className="error-content">
                    <i className="fas fa-exclamation-circle"></i>
                    <h3>Package Not Found</h3>
                    <p>The package you're looking for doesn't exist or has been removed.</p>
                    <Link to="/packages" className="error-btn">
                        <i className="fas fa-arrow-left"></i>
                        Browse Packages
                    </Link>
                </div>
            </div>
        );
    }

    const subtotal = packageData.price * (parseInt(formData.adults) + parseInt(formData.children) * 0.5);
    const gst = (subtotal * 5) / 100;
    const total = subtotal + gst;
    const advanceAmount = total * 0.2;

    return (
        <div className="booking-page">
            {/* Hero Section */}
            <div className="booking-hero">
                <div className="hero-content">
                    <h1>Complete Your Booking</h1>
                    <p>You're just a few steps away from your dream Kashmir vacation</p>
                </div>
                
            </div>

            <div className="booking-container">
                {/* Progress Steps */}
                <div className="progress-section">
                    <div className="progress-steps">
                        <div className={`step-item ${currentStep >= 1 ? 'completed' : ''} ${currentStep === 1 ? 'active' : ''}`}>
                            <div className="step-number">
                                {currentStep > 1 ? <i className="fas fa-check"></i> : '1'}
                            </div>
                            <div className="step-content">
                                <span className="step-label">Step 1</span>
                                <span className="step-title">Personal Details</span>
                            </div>
                        </div>
                        <div className={`step-line ${currentStep >= 2 ? 'active' : ''}`}></div>
                        <div className={`step-item ${currentStep >= 2 ? 'completed' : ''} ${currentStep === 2 ? 'active' : ''}`}>
                            <div className="step-number">2</div>
                            <div className="step-content">
                                <span className="step-label">Step 2</span>
                                <span className="step-title">Payment</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <div className="booking-grid">
                    {/* Left Column - Form */}
                    <div className="form-column">
                        <div className="form-card">
                            <form onSubmit={handleSubmit}>
                                {/* Step 1: Personal Details */}
                                {currentStep === 1 && (
                                    <div className="step-content fade-in">
                                        <h2 className="form-title">
                                            <i className="fas fa-user"></i>
                                            Personal Information
                                        </h2>
                                        
                                        <div className="form-group">
                                            <label htmlFor="name">
                                                Full Name <span className="required">*</span>
                                            </label>
                                            <div className="input-wrapper">
                                                <i className="fas fa-user input-icon"></i>
                                                <input
                                                    type="text"
                                                    id="name"
                                                    name="name"
                                                    className={`form-input ${formErrors.name ? 'error' : ''}`}
                                                    value={formData.name}
                                                    onChange={handleChange}
                                                    placeholder="Enter your full name"
                                                />
                                            </div>
                                            {formErrors.name && <span className="error-message">{formErrors.name}</span>}
                                        </div>

                                        <div className="form-row">
                                            <div className="form-group">
                                                <label htmlFor="email">
                                                    Email Address <span className="required">*</span>
                                                </label>
                                                <div className="input-wrapper">
                                                    <i className="fas fa-envelope input-icon"></i>
                                                    <input
                                                        type="email"
                                                        id="email"
                                                        name="email"
                                                        className={`form-input ${formErrors.email ? 'error' : ''}`}
                                                        value={formData.email}
                                                        onChange={handleChange}
                                                        placeholder="your@email.com"
                                                    />
                                                </div>
                                                {formErrors.email && <span className="error-message">{formErrors.email}</span>}
                                            </div>

                                            <div className="form-group">
                                                <label htmlFor="phone">
                                                    Phone Number <span className="required">*</span>
                                                </label>
                                                <div className="input-wrapper">
                                                    <i className="fas fa-phone input-icon"></i>
                                                    <input
                                                        type="tel"
                                                        id="phone"
                                                        name="phone"
                                                        className={`form-input ${formErrors.phone ? 'error' : ''}`}
                                                        value={formData.phone}
                                                        onChange={handleChange}
                                                        placeholder="10 digit mobile number"
                                                    />
                                                </div>
                                                {formErrors.phone && <span className="error-message">{formErrors.phone}</span>}
                                            </div>
                                        </div>

                                        <h2 className="form-title" style={{ marginTop: '2rem' }}>
                                            <i className="fas fa-plane"></i>
                                            Travel Details
                                        </h2>

                                        <div className="form-row">
                                            <div className="form-group">
                                                <label htmlFor="adults">
                                                    Adults (12+ years) <span className="required">*</span>
                                                </label>
                                                <div className="counter-input">
                                                    <button 
                                                        type="button"
                                                        onClick={() => setFormData({...formData, adults: Math.max(1, formData.adults - 1)})}
                                                        className="counter-btn"
                                                    >
                                                        <i className="fas fa-minus"></i>
                                                    </button>
                                                    <input
                                                        type="number"
                                                        id="adults"
                                                        name="adults"
                                                        min="1"
                                                        value={formData.adults}
                                                        onChange={handleChange}
                                                        readOnly
                                                    />
                                                    <button 
                                                        type="button"
                                                        onClick={() => setFormData({...formData, adults: formData.adults + 1})}
                                                        className="counter-btn"
                                                    >
                                                        <i className="fas fa-plus"></i>
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="form-group">
                                                <label htmlFor="children">Children (5-12 years)</label>
                                                <div className="counter-input">
                                                    <button 
                                                        type="button"
                                                        onClick={() => setFormData({...formData, children: Math.max(0, formData.children - 1)})}
                                                        className="counter-btn"
                                                    >
                                                        <i className="fas fa-minus"></i>
                                                    </button>
                                                    <input
                                                        type="number"
                                                        id="children"
                                                        name="children"
                                                        min="0"
                                                        value={formData.children}
                                                        onChange={handleChange}
                                                        readOnly
                                                    />
                                                    <button 
                                                        type="button"
                                                        onClick={() => setFormData({...formData, children: formData.children + 1})}
                                                        className="counter-btn"
                                                    >
                                                        <i className="fas fa-plus"></i>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="travelDate">
                                                Preferred Travel Date <span className="required">*</span>
                                            </label>
                                            <div className="input-wrapper">
                                                <i className="fas fa-calendar-alt input-icon"></i>
                                                <input
                                                    type="date"
                                                    id="travelDate"
                                                    name="travelDate"
                                                    className={`form-input ${formErrors.travelDate ? 'error' : ''}`}
                                                    value={formData.travelDate}
                                                    onChange={handleChange}
                                                    min={new Date().toISOString().split('T')[0]}
                                                />
                                            </div>
                                            {formErrors.travelDate && <span className="error-message">{formErrors.travelDate}</span>}
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="specialRequests">Special Requests (Optional)</label>
                                            <textarea
                                                id="specialRequests"
                                                name="specialRequests"
                                                className="form-textarea"
                                                rows="4"
                                                value={formData.specialRequests}
                                                onChange={handleChange}
                                                placeholder="Any specific requirements, dietary restrictions, or preferences..."
                                            ></textarea>
                                        </div>
                                    </div>
                                )}

                                {/* Step 2: Payment */}
                                {currentStep === 2 && (
                                    <div className="step-content fade-in">
                                        <h2 className="form-title">
                                            <i className="fas fa-credit-card"></i>
                                            Payment Details
                                        </h2>
                                        
                                        <div className="booking-summary-card">
                                            <h3>Booking Summary</h3>
                                            <div className="summary-items">
                                                <div className="summary-item">
                                                    <span className="summary-label">Package:</span>
                                                    <span className="summary-value">{packageData.title}</span>
                                                </div>
                                                <div className="summary-item">
                                                    <span className="summary-label">Travel Date:</span>
                                                    <span className="summary-value">
                                                        {new Date(formData.travelDate).toLocaleDateString('en-IN', { 
                                                            day: 'numeric', 
                                                            month: 'long', 
                                                            year: 'numeric' 
                                                        })}
                                                    </span>
                                                </div>
                                                <div className="summary-item">
                                                    <span className="summary-label">Travelers:</span>
                                                    <span className="summary-value">
                                                        {formData.adults} Adult{formData.adults > 1 ? 's' : ''}
                                                        {formData.children > 0 ? `, ${formData.children} Child${formData.children > 1 ? 'ren' : ''}` : ''}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="payment-options">
                                            <h3>Select Payment Method</h3>
                                            
                                            <label className={`payment-option ${formData.paymentMethod === 'full' ? 'selected' : ''}`}>
                                                <input
                                                    type="radio"
                                                    name="paymentMethod"
                                                    value="full"
                                                    checked={formData.paymentMethod === 'full'}
                                                    onChange={handleChange}
                                                />
                                                <div className="option-content">
                                                    <div className="option-header">
                                                        <i className="fas fa-credit-card"></i>
                                                        <div>
                                                            <strong>Pay in Full</strong>
                                                            <span className="option-desc">Pay entire amount now</span>
                                                        </div>
                                                    </div>
                                                    <div className="option-price">
                                                        <span className="price">₹{total.toFixed(2)}</span>
                                                        <span className="badge">Save 5%</span>
                                                    </div>
                                                </div>
                                            </label>

                                            <label className={`payment-option ${formData.paymentMethod === 'advance' ? 'selected' : ''}`}>
                                                <input
                                                    type="radio"
                                                    name="paymentMethod"
                                                    value="advance"
                                                    checked={formData.paymentMethod === 'advance'}
                                                    onChange={handleChange}
                                                />
                                                <div className="option-content">
                                                    <div className="option-header">
                                                        <i className="fas fa-clock"></i>
                                                        <div>
                                                            <strong>Pay Advance (20%)</strong>
                                                            <span className="option-desc">Pay now, remaining later</span>
                                                        </div>
                                                    </div>
                                                    <div className="option-price">
                                                        <span className="price">₹{advanceAmount.toFixed(2)}</span>
                                                        <span className="remaining">Remaining: ₹{(total - advanceAmount).toFixed(2)}</span>
                                                    </div>
                                                </div>
                                            </label>
                                        </div>

                                        <div className="secure-payment">
                                            <div className="secure-header">
                                                <i className="fas fa-shield-alt"></i>
                                                <h4>100% Secure Payment</h4>
                                            </div>
                                            <p>Your payment information is encrypted and secure. We accept all major payment methods.</p>
                                            <div className="payment-methods">
                                                <i className="fab fa-cc-visa"></i>
                                                <i className="fab fa-cc-mastercard"></i>
                                                <i className="fab fa-cc-amex"></i>
                                                <i className="fab fa-cc-paypal"></i>
                                                <i className="fas fa-credit-card"></i>
                                            </div>
                                            <img src="https://images.indianexpress.com/2022/12/Razorpaylead.jpg" alt="Razorpay" className="razorpay-logo" />
                                        </div>

                                        <div className="terms-agreement">
                                            <input type="checkbox" id="terms" required />
                                            <label htmlFor="terms">
                                                I agree to the <Link to="/terms">terms and conditions</Link> and <Link to="/privacy">privacy policy</Link>
                                            </label>
                                        </div>
                                    </div>
                                )}

                                {/* Navigation Buttons */}
                                <div className="form-actions">
                                    {currentStep === 2 && (
                                        <button type="button" className="btn-back" onClick={handlePrevious}>
                                            <i className="fas fa-arrow-left"></i>
                                            Back
                                        </button>
                                    )}
                                    <button 
                                        type="submit" 
                                        className="btn-continue"
                                        disabled={bookingLoading || processingPayment}
                                    >
                                        {processingPayment ? (
                                            <>
                                                <i className="fas fa-spinner fa-spin"></i>
                                                Processing...
                                            </>
                                        ) : bookingLoading ? (
                                            'Please wait...'
                                        ) : (
                                            currentStep === 1 ? 'Continue to Payment' : 'Confirm & Pay'
                                        )}
                                        {!processingPayment && !bookingLoading && currentStep === 1 && (
                                            <i className="fas fa-arrow-right"></i>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Right Column - Summary */}
                    <div className="summary-column">
                        <div className="summary-card sticky">
                            <h3>Your Booking Summary</h3>
                            
                            <div className="package-preview">
                                <img 
                                    src={packageData.image} 
                                    alt={packageData.title}
                                    className="package-image"
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = 'https://via.placeholder.com/300x200?text=Image+Not+Found';
                                    }}
                                />
                                <div className="package-info">
                                    <h4>{packageData.title}</h4>
                                    <p className="package-meta">
                                        <i className="fas fa-clock"></i> {packageData.duration}
                                    </p>
                                    <p className="package-meta">
                                        <i className="fas fa-map-marker-alt"></i> {packageData.destinations}
                                    </p>
                                </div>
                            </div>

                            <div className="price-breakdown">
                                <h4>Price Breakdown</h4>
                                
                                <div className="breakdown-item">
                                    <span>Package Price (per adult)</span>
                                    <span>₹{packageData.price.toLocaleString()}</span>
                                </div>
                                
                                <div className="breakdown-item">
                                    <span>Adults ({formData.adults})</span>
                                    <span>₹{(packageData.price * formData.adults).toLocaleString()}</span>
                                </div>
                                
                                {formData.children > 0 && (
                                    <div className="breakdown-item">
                                        <span>Children ({formData.children})</span>
                                        <span>₹{(packageData.price * 0.5 * formData.children).toLocaleString()}</span>
                                    </div>
                                )}
                                
                                <div className="breakdown-item subtotal">
                                    <span>Subtotal</span>
                                    <span>₹{subtotal.toLocaleString()}</span>
                                </div>
                                
                                <div className="breakdown-item">
                                    <span>GST (5%)</span>
                                    <span>₹{gst.toFixed(2)}</span>
                                </div>
                                
                                <div className="breakdown-item total">
                                    <span>Total Amount</span>
                                    <span className="total-price">₹{total.toFixed(2)}</span>
                                </div>
                            </div>

                            {formData.paymentMethod === 'advance' && (
                                <div className="payment-note">
                                    <i className="fas fa-info-circle"></i>
                                    <p>You'll pay ₹{advanceAmount.toFixed(2)} now. The remaining ₹{(total - advanceAmount).toFixed(2)} can be paid later.</p>
                                </div>
                            )}

                            <div className="guarantee-badge">
                                <i className="fas fa-shield-alt"></i>
                                <div>
                                    <strong>Best Price Guarantee</strong>
                                    <p>Found a lower price? We'll match it.</p>
                                </div>
                            </div>

                            <div className="support-info">
                                <p>Need help? Call us</p>
                                <a href="tel:+919580903041" className="support-phone">
                                    <i className="fas fa-phone-alt"></i> +91 9580903041
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Custom CSS */}
            <style jsx>{`
                .booking-page {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
                }

                /* Loading State */
                .booking-loading {
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: linear-gradient(135deg, #334f7f 0%, #764ba2 100%);
                }

                .loading-spinner {
                    text-align: center;
                    color: white;
                }

                .spinner {
                    width: 60px;
                    height: 60px;
                    border: 4px solid rgba(255,255,255,0.3);
                    border-top-color: white;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin: 0 auto 1.5rem;
                }

                @keyframes spin {
                    to { transform: rotate(360deg); }
                }

                /* Error State */
                .booking-error {
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: linear-gradient(135deg, #f43f5e 0%, #e11d48 100%);
                }

                .error-content {
                    text-align: center;
                    color: white;
                    padding: 2rem;
                    max-width: 400px;
                }

                .error-content i {
                    font-size: 64px;
                    margin-bottom: 1.5rem;
                }

                .error-content h3 {
                    font-size: 28px;
                    margin-bottom: 1rem;
                }

                .error-content p {
                    margin-bottom: 2rem;
                    opacity: 0.9;
                }

                .error-btn {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 1rem 2rem;
                    background: white;
                    color: #e11d48;
                    border-radius: 12px;
                    text-decoration: none;
                    font-weight: 600;
                    transition: all 0.3s;
                }

                .error-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 10px 25px rgba(0,0,0,0.2);
                }

                /* Hero Section */
                .booking-hero {
                    background: linear-gradient(135deg, #334f7f 0%, #764ba2 100%);
                    padding: 6rem 2rem 5rem;
                    text-align: center;
                    color: white;
                    position: relative;
                }

                .hero-content h1 {
                    font-size: 42px;
                    margin-bottom: 1rem;
                    font-weight: 700;
                }

                .hero-content p {
                    font-size: 18px;
                    opacity: 0.95;
                    max-width: 600px;
                    margin: 0 auto;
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
                .booking-container {
                    max-width: 1400px;
                    margin: -3rem auto 3rem;
                    padding: 0 2rem;
                    position: relative;
                    z-index: 10;
                }

                /* Progress Steps */
                .progress-section {
                    background: white;
                    border-radius: 60px;
                    padding: 1.5rem 2rem;
                    margin-bottom: 2rem;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.05);
                }

                .progress-steps {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    max-width: 600px;
                    margin: 0 auto;
                }

                .step-item {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    flex: 1;
                }

                .step-number {
                    width: 40px;
                    height: 40px;
                    background: #e2e8f0;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    font-weight: 600;
                    color: #64748b;
                    transition: all 0.3s;
                }

                .step-item.completed .step-number {
                    background: #10b981;
                    color: white;
                }

                .step-item.active .step-number {
                    background: #ec3134;
                    color: white;
                    box-shadow: 0 0 0 4px rgba(249, 115, 22, 0.2);
                }

                .step-content {
                    display: flex;
                    flex-direction: column;
                }

                .step-label {
                    font-size: 12px;
                    color: #64748b;
                }

                .step-title {
                    font-size: 14px;
                    font-weight: 600;
                    color: #1e293b;
                }

                .step-line {
                    height: 2px;
                    background: #e2e8f0;
                    flex: 1;
                    margin: 0 1rem;
                }

                .step-line.active {
                    background: #ec3134;
                }

                /* Main Grid */
                .booking-grid {
                    display: grid;
                    grid-template-columns: 1fr 380px;
                    gap: 2rem;
                }

                /* Form Column */
                .form-card {
                    background: white;
                    border-radius: 24px;
                    padding: 2rem;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.05);
                }

                .form-title {
                    font-size: 20px;
                    color: #1e293b;
                    margin-bottom: 1.5rem;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }

                .form-title i {
                    color: #ec3134;
                }

                .form-group {
                    margin-bottom: 1.5rem;
                }

                .form-row {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1rem;
                }

                .input-wrapper {
                    position: relative;
                }

                .input-icon {
                    position: absolute;
                    left: 1rem;
                    top: 50%;
                    transform: translateY(-50%);
                    color: #94a3b8;
                }

                .form-input {
                    width: 100%;
                    padding: 0.875rem 1rem 0.875rem 2.75rem;
                    border: 2px solid #e2e8f0;
                    border-radius: 12px;
                    font-size: 15px;
                    transition: all 0.3s;
                }

                .form-input:focus {
                    outline: none;
                    border-color: #ec3134;
                    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
                }

                .form-input.error {
                    border-color: #ef4444;
                }

                .error-message {
                    display: block;
                    color: #ef4444;
                    font-size: 13px;
                    margin-top: 0.25rem;
                }

                .counter-input {
                    display: flex;
                    align-items: center;
                    border: 2px solid #e2e8f0;
                    border-radius: 12px;
                    overflow: hidden;
                }

                .counter-input input {
                    width: 60px;
                    text-align: center;
                    border: none;
                    padding: 0.75rem 0;
                    font-size: 16px;
                    font-weight: 600;
                    background: white;
                }

                .counter-btn {
                    width: 45px;
                    background: #f8fafc;
                    border: none;
                    font-size: 16px;
                    color: #64748b;
                    cursor: pointer;
                    padding: 0.75rem 0;
                    transition: all 0.3s;
                }

                .counter-btn:hover {
                    background: #ec3134;
                    color: white;
                }

                .form-textarea {
                    width: 100%;
                    padding: 1rem;
                    border: 2px solid #e2e8f0;
                    border-radius: 12px;
                    font-size: 15px;
                    transition: all 0.3s;
                    resize: vertical;
                }

                .form-textarea:focus {
                    outline: none;
                    border-color: #ec3134;
                    box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.1);
                }

                /* Booking Summary Card */
                .booking-summary-card {
                    background: #f8fafc;
                    border-radius: 16px;
                    padding: 1.5rem;
                    margin-bottom: 2rem;
                }

                .booking-summary-card h3 {
                    font-size: 16px;
                    color: #1e293b;
                    margin-bottom: 1rem;
                }

                .summary-items {
                    display: flex;
                    flex-direction: column;
                    gap: 0.75rem;
                }

                .summary-item {
                    display: flex;
                    justify-content: space-between;
                    color: #475569;
                }

                .summary-value {
                    font-weight: 500;
                    color: #1e293b;
                }

                /* Payment Options */
                .payment-options h3 {
                    font-size: 16px;
                    color: #1e293b;
                    margin-bottom: 1rem;
                }

                .payment-option {
                    display: block;
                    margin-bottom: 1rem;
                    cursor: pointer;
                }

                .payment-option input[type="radio"] {
                    display: none;
                }

                .option-content {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 1.5rem;
                    border: 2px solid #e2e8f0;
                    border-radius: 16px;
                    transition: all 0.3s;
                }

                .payment-option.selected .option-content {
                    border-color: #ec3134;
                    background: #fff7ed;
                }

                .option-header {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }

                .option-header i {
                    font-size: 24px;
                    color: #ec3134;
                }

                .option-header strong {
                    display: block;
                    font-size: 16px;
                    color: #1e293b;
                }

                .option-desc {
                    font-size: 13px;
                    color: #64748b;
                }

                .option-price {
                    text-align: right;
                }

                .price {
                    display: block;
                    font-size: 20px;
                    font-weight: 700;
                    color: #ec3134;
                }

                .badge {
                    display: inline-block;
                    padding: 0.25rem 0.75rem;
                    background: #10b981;
                    color: white;
                    border-radius: 50px;
                    font-size: 12px;
                    font-weight: 600;
                }

                .remaining {
                    display: block;
                    font-size: 12px;
                    color: #64748b;
                    margin-top: 0.25rem;
                }

                /* Secure Payment */
                .secure-payment {
                    background: #f0f9ff;
                    border-radius: 16px;
                    padding: 1.5rem;
                    margin: 1.5rem 0;
                }

                .secure-header {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    margin-bottom: 0.5rem;
                }

                .secure-header i {
                    color: #0369a1;
                    font-size: 20px;
                }

                .secure-header h4 {
                    color: #1e293b;
                    font-size: 16px;
                }

                .secure-payment p {
                    color: #64748b;
                    font-size: 14px;
                    margin-bottom: 1rem;
                }

                .payment-methods {
                    display: flex;
                    gap: 1rem;
                    margin-bottom: 1rem;
                    font-size: 24px;
                    color: #64748b;
                }

                .razorpay-logo {
                    height: 30px;
                }

                /* Terms Agreement */
                .terms-agreement {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 1rem;
                    background: #f8fafc;
                    border-radius: 12px;
                }

                .terms-agreement input[type="checkbox"] {
                    width: 18px;
                    height: 18px;
                    accent-color: #ec3134;
                }

                .terms-agreement label {
                    color: #475569;
                    font-size: 14px;
                }

                .terms-agreement a {
                    color: #ec3134;
                    text-decoration: none;
                }

                .terms-agreement a:hover {
                    text-decoration: underline;
                }

                /* Form Actions */
                .form-actions {
                    display: flex;
                    gap: 1rem;
                    margin-top: 2rem;
                    padding-top: 2rem;
                    border-top: 1px solid #e2e8f0;
                }

                .btn-back {
                    padding: 0.875rem 1.5rem;
                    background: white;
                    border: 2px solid #e2e8f0;
                    border-radius: 12px;
                    color: #64748b;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                }

                .btn-back:hover {
                    border-color: #ec3134;
                    color: #ec3134;
                }

                .btn-continue {
                    flex: 1;
                    padding: 0.875rem 1.5rem;
                    background: linear-gradient(135deg, #ec3134, #ea580c);
                    border: none;
                    border-radius: 12px;
                    color: white;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                }

                .btn-continue:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 10px 25px rgba(249, 115, 22, 0.3);
                }

                .btn-continue:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                }

                /* Summary Column */
                .summary-column {
                    position: sticky;
                    top: 100px;
                    align-self: start;
                }

                .summary-card {
                    background: white;
                    border-radius: 24px;
                    padding: 1.5rem;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                }

                .summary-card h3 {
                    font-size: 20px;
                    color: #1e293b;
                    margin-bottom: 1.5rem;
                }

                .package-preview {
                    display: flex;
                    gap: 1rem;
                    margin-bottom: 1.5rem;
                    padding-bottom: 1.5rem;
                    border-bottom: 1px solid #e2e8f0;
                }

                .package-image {
                    width: 100px;
                    height: 100px;
                    border-radius: 12px;
                    object-fit: cover;
                }

                .package-info h4 {
                    font-size: 16px;
                    color: #1e293b;
                    margin-bottom: 0.5rem;
                }

                .package-meta {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: #64748b;
                    font-size: 13px;
                    margin-bottom: 0.25rem;
                }

                .price-breakdown h4 {
                    font-size: 16px;
                    color: #1e293b;
                    margin-bottom: 1rem;
                }

                .breakdown-item {
                    display: flex;
                    justify-content: space-between;
                    padding: 0.5rem 0;
                    color: #475569;
                    font-size: 14px;
                }

                .breakdown-item.subtotal {
                    border-top: 1px dashed #e2e8f0;
                    margin-top: 0.5rem;
                    padding-top: 1rem;
                    font-weight: 600;
                }

                .breakdown-item.total {
                    border-top: 1px solid #e2e8f0;
                    margin-top: 0.5rem;
                    padding-top: 1rem;
                    font-size: 16px;
                    font-weight: 700;
                }

                .total-price {
                    color: #ec3134;
                }

                .payment-note {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 1rem;
                    background: #fff7ed;
                    border-radius: 8px;
                    margin: 1rem 0;
                }

                .payment-note i {
                    color: #ec3134;
                }

                .payment-note p {
                    color: #7b341e;
                    font-size: 13px;
                }

                .guarantee-badge {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    padding: 1rem;
                    background: #f0fdf4;
                    border-radius: 8px;
                    margin: 1rem 0;
                }

                .guarantee-badge i {
                    font-size: 24px;
                    color: #22c55e;
                }

                .guarantee-badge strong {
                    display: block;
                    color: #166534;
                    font-size: 14px;
                }

                .guarantee-badge p {
                    color: #166534;
                    font-size: 12px;
                }

                .guarantee-badge {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    padding: 1rem;
                    background: #f0fdf4;
                    border-radius: 8px;
                    margin: 1rem 0;
                }

                .guarantee-badge i {
                    font-size: 24px;
                    color: #22c55e;
                }

                .guarantee-badge strong {
                    display: block;
                    color: #166534;
                    font-size: 14px;
                }

                .guarantee-badge p {
                    color: #166534;
                    font-size: 12px;
                }

                .support-info {
                    text-align: center;
                    padding-top: 1rem;
                    border-top: 1px solid #e2e8f0;
                }

                .support-info p {
                    color: #64748b;
                    font-size: 14px;
                    margin-bottom: 0.5rem;
                }

                .support-phone {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: #1e293b;
                    text-decoration: none;
                    font-weight: 600;
                    transition: color 0.3s;
                }

                .support-phone:hover {
                    color: #ec3134;
                }

                .fade-in {
                    animation: fadeIn 0.5s ease;
                }

                @keyframes fadeIn {
                    from {
                        opacity: 0;
                        transform: translateY(10px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                /* Responsive */
                @media (max-width: 1024px) {
                    .booking-grid {
                        grid-template-columns: 1fr;
                    }

                    .summary-column {
                        position: static;
                    }
                }

                @media (max-width: 768px) {
                    .hero-content h1 {
                        font-size: 32px;
                    }

                    .form-row {
                        grid-template-columns: 1fr;
                    }

                    .progress-steps {
                        flex-direction: column;
                        gap: 1rem;
                    }

                    .step-line {
                        width: 100%;
                        height: 2px;
                    }

                    .option-content {
                        flex-direction: column;
                        text-align: center;
                        gap: 1rem;
                    }

                    .form-actions {
                        flex-direction: column;
                    }
                }

                @media (max-width: 480px) {
                    .booking-container {
                        padding: 0 1rem;
                    }

                    .progress-section {
                        padding: 1rem;
                    }

                    .step-item {
                        width: 100%;
                    }

                    .payment-methods {
                        flex-wrap: wrap;
                    }
                }
            `}</style>
        </div>
    );
};

export default Booking;
import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

const CampingDetail = () => {
    const { slug } = useParams();
    const [site, setSite] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeImage, setActiveImage] = useState(0);
    const [checkIn, setCheckIn] = useState(null);
    const [checkOut, setCheckOut] = useState(null);
    const [guests, setGuests] = useState(2);
    const [availability, setAvailability] = useState(null);
    const [showBooking, setShowBooking] = useState(false);
    const [bookingData, setBookingData] = useState({
        name: '',
        email: '',
        phone: '',
        special_requests: ''
    });

    useEffect(() => {
        fetchSite();
    }, [slug]);

    const fetchSite = async () => {
        try {
            setLoading(true);
            const response = await axios.get(`https://www.redgotrips.com/backend/api/camping/site/${slug}`);
            
            // API response structure: { success: true, data: {...} }
            if (response.data.success && response.data.data) {
                setSite(response.data.data);
                console.log('Site data:', response.data.data); // Debug
            } else {
                setSite(null);
            }
        } catch (error) {
            console.error('Error fetching camping site:', error);
            setSite(null);
        } finally {
            setLoading(false);
        }
    };

    const checkAvailability = async () => {
        if (!checkIn || !checkOut || !site) return;
        
        try {
            const response = await axios.get(
                `https://www.redgotrips.com/backend/api/camping/check-availability/${site.id}?check_in=${checkIn.toISOString().split('T')[0]}&check_out=${checkOut.toISOString().split('T')[0]}`
            );
            setAvailability(response.data);
        } catch (error) {
            console.error('Error checking availability:', error);
        }
    };

    const calculateNights = () => {
        if (!checkIn || !checkOut) return 0;
        const diffTime = Math.abs(checkOut - checkIn);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const calculateTotal = () => {
        if (!site) return 0;
        const nights = calculateNights();
        const price = site.discount_price || parseFloat(site.price_per_night);
        return nights * price;
    };

    const handleBooking = async (e) => {
        e.preventDefault();
        
        if (!site) return;

        // Validate required fields
        if (!bookingData.name || !bookingData.email || !bookingData.phone) {
            alert('Please fill in all required fields');
            return;
        }

        try {
            const bookingPayload = {
                site_id: site.id,
                customer_name: bookingData.name,
                customer_email: bookingData.email,
                customer_phone: bookingData.phone,
                check_in: checkIn.toISOString().split('T')[0],
                check_out: checkOut.toISOString().split('T')[0],
                guests,
                total_nights: calculateNights(),
                total_amount: calculateTotal(),
                special_requests: bookingData.special_requests
            };

            const response = await axios.post('https://www.redgotrips.com/backend/api/camping/book', bookingPayload);
            
            // Show success message with booking ID
            alert(`✅ Booking successful! Your booking ID: ${response.data.bookingId}`);
            
            // Reset form
            setShowBooking(false);
            setCheckIn(null);
            setCheckOut(null);
            setAvailability(null);
            setBookingData({
                name: '',
                email: '',
                phone: '',
                special_requests: ''
            });
        } catch (error) {
            console.error('Error creating booking:', error);
            alert(error.response?.data?.message || 'Failed to create booking. Please try again.');
        }
    };

    const getImageUrl = (imagePath) => {
        if (!imagePath) return 'https://www.redgotrips.com/images/default-camping.jpg';
        if (imagePath.startsWith('http')) return imagePath;
        return `https://www.redgotrips.com/backend/uploads/camping/${imagePath}`;
    };

    // Get all images for gallery
    const getAllImages = () => {
        if (!site) return [];
        const images = [];
        
        // Add main image
        if (site.image) images.push(site.image);
        
        // Add gallery images if available
        if (site.gallery && typeof site.gallery === 'string') {
            const galleryImages = site.gallery.split(',').filter(img => img.trim());
            images.push(...galleryImages);
        }
        
        return images;
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(price);
    };

    const formatNumber = (num) => {
        return new Intl.NumberFormat('en-IN').format(num);
    };

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading campsite details...</p>
            </div>
        );
    }

    if (!site) {
        return (
            <div className="error-container">
                <i className="fas fa-exclamation-circle"></i>
                <h3>Campsite not found</h3>
                <p>The campsite you're looking for doesn't exist or has been removed.</p>
                <Link to="/camping" className="back-btn">Browse All Campsites</Link>
            </div>
        );
    }

    const images = getAllImages();
    const currentPrice = site.discount_price || parseFloat(site.price_per_night);

    return (
        <div className="camping-detail-page">
            {/* Hero Section */}
            <section 
                className="camping-detail-hero" 
                style={{ backgroundImage: `url(${getImageUrl(site.image)})` }}
            >
                <div className="hero-overlay"></div>
                <div className="hero-content">
                    <span className="site-type-badge">{site.site_type}</span>
                    <h1>{site.name}</h1>
                    <p className="location">
                        <i className="fas fa-map-marker-alt"></i> 
                        {site.location_name}, {site.location_address}
                    </p>
                    <div className="hero-meta">
                        <span><i className="fas fa-users"></i> Up to {site.capacity} guests</span>
                        {site.altitude && (
                            <span><i className="fas fa-mountain"></i> {site.altitude}</span>
                        )}
                        {site.pet_friendly === 1 && (
                            <span><i className="fas fa-paw"></i> Pet Friendly</span>
                        )}
                        {site.rating && parseFloat(site.rating) > 0 && (
                            <span>
                                <i className="fas fa-star" style={{ color: '#ffc107' }}></i> 
                                {site.rating} ({site.reviews?.length || 0} reviews)
                            </span>
                        )}
                    </div>
                </div>
            </section>

            <div className="camping-detail-container">
                <div className="detail-grid">
                    {/* Left Column */}
                    <div className="detail-main">
                        {/* Gallery */}
                        {images.length > 0 && (
                            <div className="gallery-section">
                                <h2>Gallery</h2>
                                <div className="gallery-grid">
                                    <div className="main-image">
                                        <img 
                                            src={getImageUrl(images[activeImage])} 
                                            alt={site.name}
                                            onError={(e) => {
                                                e.target.src = 'https://www.redgotrips.com/images/default-camping.jpg';
                                            }}
                                        />
                                    </div>
                                    {images.length > 1 && (
                                        <div className="thumbnail-grid">
                                            {images.map((img, index) => (
                                                <button
                                                    key={index}
                                                    className={`thumbnail ${activeImage === index ? 'active' : ''}`}
                                                    onClick={() => setActiveImage(index)}
                                                >
                                                    <img 
                                                        src={getImageUrl(img)} 
                                                        alt={`${site.name} ${index + 1}`}
                                                        onError={(e) => {
                                                            e.target.src = 'https://www.redgotrips.com/images/default-camping.jpg';
                                                        }}
                                                    />
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Description */}
                        <div className="description-section">
                            <h2>About this campsite</h2>
                            <p>{site.description}</p>
                            
                            {site.location_description && (
                                <>
                                    <h3>The Location</h3>
                                    <p>{site.location_description}</p>
                                </>
                            )}

                            {/* Additional Info */}
                            <div className="additional-info">
                                {site.bed_type && (
                                    <div className="info-item">
                                        <i className="fas fa-bed"></i>
                                        <strong>Bed Type:</strong> {site.bed_type}
                                    </div>
                                )}
                                {site.size_sqm && (
                                    <div className="info-item">
                                        <i className="fas fa-vector-square"></i>
                                        <strong>Size:</strong> {site.size_sqm} sq.m
                                    </div>
                                )}
                                {site.best_time && (
                                    <div className="info-item">
                                        <i className="fas fa-calendar-alt"></i>
                                        <strong>Best Time:</strong> {site.best_time}
                                    </div>
                                )}
                                {site.difficulty && (
                                    <div className="info-item">
                                        <i className="fas fa-hiking"></i>
                                        <strong>Difficulty:</strong> {site.difficulty}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Amenities */}
                        {site.amenities && site.amenities.length > 0 && (
                            <div className="amenities-section">
                                <h2>Amenities</h2>
                                <div className="amenities-grid">
                                    {site.amenities.map((item, index) => (
                                        <div key={item.id || index} className="amenity-item">
                                            <i className={`fas ${item.icon || 'fa-check-circle'}`}></i>
                                            <span>{item.amenity}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Reviews */}
                        {site.reviews && site.reviews.length > 0 && (
                            <div className="reviews-section">
                                <h2>Guest Reviews</h2>
                                {site.reviews.map((review, index) => (
                                    <div key={review.id || index} className="review-card">
                                        <div className="review-header">
                                            <strong>{review.user_name || 'Anonymous'}</strong>
                                            <div className="rating">
                                                {[...Array(5)].map((_, i) => (
                                                    <i 
                                                        key={i} 
                                                        className="fas fa-star"
                                                        style={{ 
                                                            color: i < review.rating ? '#ffc107' : '#e2e8f0'
                                                        }}
                                                    ></i>
                                                ))}
                                            </div>
                                        </div>
                                        <p>{review.review}</p>
                                        <span className="review-date">
                                            {new Date(review.created_at).toLocaleDateString('en-IN', {
                                                day: 'numeric',
                                                month: 'long',
                                                year: 'numeric'
                                            })}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Right Column - Booking Widget */}
                    <div className="booking-widget">
                        <div className="price-card">
                            <div className="price-header">
                                {site.discount_price ? (
                                    <>
                                        <span className="original-price">{formatPrice(site.price_per_night)}</span>
                                        <span className="current-price">{formatPrice(site.discount_price)}</span>
                                    </>
                                ) : (
                                    <span className="current-price">{formatPrice(site.price_per_night)}</span>
                                )}
                                <span className="per-night">/night</span>
                            </div>

                            {!showBooking ? (
                                <button className="book-now-btn" onClick={() => setShowBooking(true)}>
                                    Check Availability
                                </button>
                            ) : (
                                <div className="booking-form">
                                    <h4>Select Dates</h4>
                                    <div className="date-inputs">
                                        <div className="date-input">
                                            <label>Check-in</label>
                                            <DatePicker
                                                selected={checkIn}
                                                onChange={date => setCheckIn(date)}
                                                minDate={new Date()}
                                                placeholderText="Select check-in date"
                                                dateFormat="dd/MM/yyyy"
                                                className="date-picker"
                                            />
                                        </div>
                                        <div className="date-input">
                                            <label>Check-out</label>
                                            <DatePicker
                                                selected={checkOut}
                                                onChange={date => setCheckOut(date)}
                                                minDate={checkIn || new Date()}
                                                placeholderText="Select check-out date"
                                                dateFormat="dd/MM/yyyy"
                                                className="date-picker"
                                            />
                                        </div>
                                    </div>

                                    <div className="guest-input">
                                        <label>Guests</label>
                                        <select 
                                            value={guests} 
                                            onChange={(e) => setGuests(parseInt(e.target.value))}
                                        >
                                            {[...Array(site.capacity || 6)].map((_, i) => (
                                                <option key={i + 1} value={i + 1}>
                                                    {i + 1} guest{i + 1 !== 1 ? 's' : ''}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <button 
                                        className="check-availability-btn" 
                                        onClick={checkAvailability}
                                        disabled={!checkIn || !checkOut}
                                    >
                                        Check Availability
                                    </button>

                                    {availability && (
                                        <div className={`availability-result ${availability.data?.available ? 'available' : 'unavailable'}`}>
                                            {availability.data?.available ? (
                                                <>
                                                    <i className="fas fa-check-circle"></i>
                                                    <span>Available for your dates!</span>
                                                </>
                                            ) : (
                                                <>
                                                    <i className="fas fa-times-circle"></i>
                                                    <span>Not available for selected dates</span>
                                                </>
                                            )}
                                        </div>
                                    )}

                                    {availability?.data?.available && (
                                        <div className="booking-details">
                                            <h4>Booking Summary</h4>
                                            <div className="summary-row">
                                                <span>Nights:</span>
                                                <span>{calculateNights()}</span>
                                            </div>
                                            <div className="summary-row">
                                                <span>Price per night:</span>
                                                <span>{formatPrice(currentPrice)}</span>
                                            </div>
                                            <div className="summary-row total">
                                                <span>Total:</span>
                                                <span>{formatPrice(calculateTotal())}</span>
                                            </div>

                                            <h4>Your Details</h4>
                                            <input
                                                type="text"
                                                placeholder="Full Name *"
                                                value={bookingData.name}
                                                onChange={(e) => setBookingData({...bookingData, name: e.target.value})}
                                                className="booking-input"
                                            />
                                            <input
                                                type="email"
                                                placeholder="Email Address *"
                                                value={bookingData.email}
                                                onChange={(e) => setBookingData({...bookingData, email: e.target.value})}
                                                className="booking-input"
                                            />
                                            <input
                                                type="tel"
                                                placeholder="Phone Number *"
                                                value={bookingData.phone}
                                                onChange={(e) => setBookingData({...bookingData, phone: e.target.value})}
                                                className="booking-input"
                                            />
                                            <textarea
                                                placeholder="Special Requests (optional)"
                                                rows="3"
                                                value={bookingData.special_requests}
                                                onChange={(e) => setBookingData({...bookingData, special_requests: e.target.value})}
                                                className="booking-textarea"
                                            ></textarea>

                                            <button 
                                                className="confirm-booking-btn" 
                                                onClick={handleBooking}
                                                disabled={!bookingData.name || !bookingData.email || !bookingData.phone}
                                            >
                                                Confirm Booking
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* CSS Styles (same as before) */}
            <style jsx>{`
                .camping-detail-page {
                    background: #f8fafc;
                    min-height: 100vh;
                }

                /* Hero Section */
                .camping-detail-hero {
                    position: relative;
                    height: 70vh;
                    min-height: 500px;
                    background-size: cover;
                    background-position: center;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .hero-overlay {
                    position: absolute;
                    top: 0;
                    left: 0;
                    right: 0;
                    bottom: 0;
                    background: linear-gradient(rgba(0,0,0,0.3), rgba(0,0,0,0.7));
                }

                .hero-content {
                    position: relative;
                    z-index: 2;
                    text-align: center;
                    color: white;
                    max-width: 800px;
                    padding: 0 2rem;
                }

                .site-type-badge {
                    background: #4CAF50;
                    padding: 0.5rem 1.5rem;
                    border-radius: 50px;
                    font-size: 1rem;
                    font-weight: 600;
                    display: inline-block;
                    margin-bottom: 1.5rem;
                    text-transform: capitalize;
                }

                .hero-content h1 {
                    font-size: 3rem;
                    margin-bottom: 1rem;
                    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
                }

                .hero-content .location {
                    font-size: 1.2rem;
                    margin-bottom: 1.5rem;
                    opacity: 0.95;
                }

                .hero-meta {
                    display: flex;
                    gap: 2rem;
                    justify-content: center;
                    flex-wrap: wrap;
                }

                .hero-meta span {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    background: rgba(255,255,255,0.2);
                    padding: 0.5rem 1.5rem;
                    border-radius: 50px;
                    backdrop-filter: blur(5px);
                }

                /* Container */
                .camping-detail-container {
                    max-width: 1400px;
                    margin: 2rem auto;
                    padding: 0 2rem;
                }

                /* Detail Grid */
                .detail-grid {
                    display: grid;
                    grid-template-columns: 2fr 1fr;
                    gap: 2rem;
                }

                /* Gallery */
                .gallery-section {
                    background: white;
                    border-radius: 16px;
                    padding: 2rem;
                    margin-bottom: 2rem;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.05);
                }

                .gallery-section h2 {
                    margin-bottom: 1.5rem;
                    color: #1e293b;
                    font-size: 1.5rem;
                }

                .main-image {
                    width: 100%;
                    height: 400px;
                    border-radius: 12px;
                    overflow: hidden;
                    margin-bottom: 1rem;
                }

                .main-image img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .thumbnail-grid {
                    display: grid;
                    grid-template-columns: repeat(5, 1fr);
                    gap: 0.75rem;
                }

                .thumbnail {
                    height: 80px;
                    border: 2px solid transparent;
                    border-radius: 8px;
                    overflow: hidden;
                    cursor: pointer;
                    padding: 0;
                    transition: all 0.3s;
                    background: none;
                }

                .thumbnail:hover {
                    transform: translateY(-2px);
                }

                .thumbnail.active {
                    border-color: #4CAF50;
                    transform: scale(1.02);
                }

                .thumbnail img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                /* Description Section */
                .description-section,
                .amenities-section,
                .reviews-section {
                    background: white;
                    border-radius: 16px;
                    padding: 2rem;
                    margin-bottom: 2rem;
                    box-shadow: 0 2px 10px rgba(0,0,0,0.05);
                }

                .description-section h2,
                .amenities-section h2,
                .reviews-section h2 {
                    margin-bottom: 1.5rem;
                    color: #1e293b;
                    font-size: 1.5rem;
                }

                .description-section h3 {
                    margin: 1.5rem 0 1rem;
                    color: #2d3748;
                    font-size: 1.2rem;
                }

                .description-section p {
                    color: #475569;
                    line-height: 1.8;
                }

                /* Additional Info */
                .additional-info {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
                    gap: 1rem;
                    margin-top: 1.5rem;
                    padding-top: 1.5rem;
                    border-top: 1px solid #e2e8f0;
                }

                .info-item {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: #475569;
                }

                .info-item i {
                    color: #4CAF50;
                    width: 20px;
                }

                .info-item strong {
                    color: #1e293b;
                    font-weight: 600;
                    margin-right: 0.25rem;
                }

                /* Amenities */
                .amenities-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
                    gap: 1rem;
                }

                .amenity-item {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    padding: 0.75rem;
                    background: #f8fafc;
                    border-radius: 8px;
                    transition: all 0.3s;
                }

                .amenity-item:hover {
                    background: #e6f7e6;
                    transform: translateX(5px);
                }

                .amenity-item i {
                    color: #4CAF50;
                    width: 20px;
                    font-size: 1.1rem;
                }

                .amenity-item span {
                    color: #475569;
                    font-size: 0.95rem;
                }

                /* Reviews */
                .review-card {
                    border-bottom: 1px solid #e2e8f0;
                    padding: 1.5rem 0;
                }

                .review-card:last-child {
                    border-bottom: none;
                }

                .review-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    margin-bottom: 0.75rem;
                }

                .review-header strong {
                    font-size: 1.1rem;
                    color: #1e293b;
                }

                .review-header .rating i {
                    margin-left: 2px;
                }

                .review-card p {
                    color: #475569;
                    line-height: 1.6;
                    margin-bottom: 0.75rem;
                }

                .review-date {
                    color: #94a3b8;
                    font-size: 0.85rem;
                }

                /* Booking Widget */
                .booking-widget {
                    position: sticky;
                    top: 100px;
                    height: fit-content;
                }

                .price-card {
                    background: white;
                    border-radius: 16px;
                    padding: 2rem;
                    box-shadow: 0 5px 20px rgba(0,0,0,0.1);
                }

                .price-header {
                    text-align: center;
                    margin-bottom: 1.5rem;
                    padding-bottom: 1.5rem;
                    border-bottom: 1px solid #e2e8f0;
                }

                .original-price {
                    text-decoration: line-through;
                    color: #94a3b8;
                    font-size: 1.1rem;
                    margin-right: 0.75rem;
                }

                .current-price {
                    font-size: 2.2rem;
                    font-weight: 700;
                    color: #4CAF50;
                }

                .per-night {
                    color: #64748b;
                    font-size: 0.9rem;
                    margin-left: 0.25rem;
                }

                .book-now-btn,
                .check-availability-btn,
                .confirm-booking-btn {
                    width: 100%;
                    padding: 1rem;
                    background: #4CAF50;
                    color: white;
                    border: none;
                    border-radius: 8px;
                    font-size: 1rem;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s;
                }

                .book-now-btn:hover,
                .check-availability-btn:hover,
                .confirm-booking-btn:hover {
                    background: #45a049;
                    transform: translateY(-2px);
                    box-shadow: 0 5px 15px rgba(76, 175, 80, 0.3);
                }

                .book-now-btn:disabled,
                .check-availability-btn:disabled,
                .confirm-booking-btn:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                    transform: none;
                }

                .booking-form {
                    margin-top: 1.5rem;
                }

                .booking-form h4 {
                    margin: 1.5rem 0 1rem;
                    color: #1e293b;
                    font-size: 1.1rem;
                }

                .booking-form h4:first-child {
                    margin-top: 0;
                }

                .date-inputs {
                    display: grid;
                    gap: 1rem;
                    margin-bottom: 1rem;
                }

                .date-input label {
                    display: block;
                    margin-bottom: 0.5rem;
                    color: #475569;
                    font-size: 0.9rem;
                    font-weight: 500;
                }

                .date-input .date-picker {
                    width: 100%;
                    padding: 0.75rem;
                    border: 1px solid #e2e8f0;
                    border-radius: 6px;
                    font-size: 0.95rem;
                }

                .guest-input {
                    margin-bottom: 1.5rem;
                }

                .guest-input label {
                    display: block;
                    margin-bottom: 0.5rem;
                    color: #475569;
                    font-weight: 500;
                }

                .guest-input select {
                    width: 100%;
                    padding: 0.75rem;
                    border: 1px solid #e2e8f0;
                    border-radius: 6px;
                    font-size: 0.95rem;
                }

                .availability-result {
                    margin: 1.5rem 0;
                    padding: 1rem;
                    border-radius: 8px;
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    font-weight: 500;
                }

                .availability-result.available {
                    background: #dcfce7;
                    color: #166534;
                }

                .availability-result.unavailable {
                    background: #fee2e2;
                    color: #991b1b;
                }

                .availability-result i {
                    font-size: 1.2rem;
                }

                .booking-details {
                    margin-top: 1.5rem;
                }

                .booking-input,
                .booking-textarea {
                    width: 100%;
                    padding: 0.75rem;
                    margin-bottom: 1rem;
                    border: 1px solid #e2e8f0;
                    border-radius: 6px;
                    font-size: 0.95rem;
                    transition: all 0.3s;
                }

                .booking-input:focus,
                .booking-textarea:focus {
                    outline: none;
                    border-color: #4CAF50;
                    box-shadow: 0 0 0 3px rgba(76, 175, 80, 0.1);
                }

                .summary-row {
                    display: flex;
                    justify-content: space-between;
                    padding: 0.75rem 0;
                    border-bottom: 1px solid #e2e8f0;
                    color: #475569;
                }

                .summary-row.total {
                    font-weight: 700;
                    font-size: 1.2rem;
                    color: #1e293b;
                    border-bottom: none;
                    padding-top: 1rem;
                }

                /* Loading */
                .loading-container {
                    min-height: 60vh;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                }

                .spinner {
                    width: 50px;
                    height: 50px;
                    border: 3px solid #f1f5f9;
                    border-top-color: #4CAF50;
                    border-radius: 50%;
                    animation: spin 1s linear infinite;
                    margin-bottom: 1rem;
                }

                @keyframes spin {
                    to { transform: rotate(360deg); }
                }

                /* Error */
                .error-container {
                    min-height: 60vh;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    text-align: center;
                    padding: 2rem;
                }

                .error-container i {
                    font-size: 3rem;
                    color: #ef4444;
                    margin-bottom: 1rem;
                }

                .error-container h3 {
                    font-size: 1.5rem;
                    color: #1e293b;
                    margin-bottom: 0.5rem;
                }

                .error-container p {
                    color: #64748b;
                    margin-bottom: 2rem;
                }

                .back-btn {
                    padding: 0.75rem 2rem;
                    background: #4CAF50;
                    color: white;
                    text-decoration: none;
                    border-radius: 8px;
                    transition: all 0.3s;
                }

                .back-btn:hover {
                    background: #45a049;
                    transform: translateY(-2px);
                }

                /* Responsive */
                @media (max-width: 1024px) {
                    .detail-grid {
                        grid-template-columns: 1fr;
                    }

                    .booking-widget {
                        position: static;
                    }

                    .thumbnail-grid {
                        grid-template-columns: repeat(4, 1fr);
                    }
                }

                @media (max-width: 768px) {
                    .hero-content h1 {
                        font-size: 2rem;
                    }

                    .hero-content .location {
                        font-size: 1rem;
                    }

                    .hero-meta {
                        gap: 1rem;
                    }

                    .hero-meta span {
                        padding: 0.4rem 1rem;
                        font-size: 0.9rem;
                    }

                    .main-image {
                        height: 300px;
                    }

                    .thumbnail-grid {
                        grid-template-columns: repeat(3, 1fr);
                    }

                    .additional-info {
                        grid-template-columns: 1fr;
                    }
                }

                @media (max-width: 480px) {
                    .camping-detail-container {
                        padding: 0 1rem;
                    }

                    .gallery-section,
                    .description-section,
                    .amenities-section,
                    .reviews-section {
                        padding: 1.5rem;
                    }

                    .thumbnail-grid {
                        grid-template-columns: repeat(2, 1fr);
                    }

                    .amenities-grid {
                        grid-template-columns: 1fr;
                    }

                    .price-card {
                        padding: 1.5rem;
                    }

                    .current-price {
                        font-size: 1.8rem;
                    }
                }
            `}</style>
        </div>
    );
};

export default CampingDetail;
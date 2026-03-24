import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { packageAPI } from '../services/api';

const PackageDetails = () => {
    const { id } = useParams();
    const [packageData, setPackageData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [expandedDay, setExpandedDay] = useState(null);
    const [activeTab, setActiveTab] = useState('itinerary');
    const [activeImage, setActiveImage] = useState(0);
    const [showAllFaq, setShowAllFaq] = useState(false);

    // Helper function to get image URL
    const getImageUrl = (imagePath) => {
        if (!imagePath) return 'https://via.placeholder.com/1200x600?text=No+Image';
        if (imagePath.startsWith('http')) return imagePath;
        if (imagePath.startsWith('data:')) return imagePath;
        return `https://www.redgotrips.com/backend/uploads/${imagePath}`;
    };

    // Helper function to get stay type icon
    const getStayTypeIcon = (type) => {
        switch(type?.toLowerCase()) {
            case 'hotel': return 'fa-hotel';
            case 'houseboat': return 'fa-ship';
            case 'resort': return 'fa-tree';
            case 'camp': return 'fa-campground';
            case 'homestay': return 'fa-home';
            default: return 'fa-hotel';
        }
    };

    // Helper function to get stay type label
    const getStayTypeLabel = (type) => {
        return type ? type.charAt(0).toUpperCase() + type.slice(1) : 'Hotel';
    };

    useEffect(() => {
        fetchPackageDetails();
        window.scrollTo(0, 0);
    }, [id]);

    const fetchPackageDetails = async () => {
        try {
            setLoading(true);
            const response = await packageAPI.getPackageById(id);
            
            console.log('📦 Package data received:', response.data);
            console.log('📋 Itinerary data:', response.data.itinerary);
            console.log('🏨 Stay Plan data:', response.data.stay_plan);
            
            // Process image URLs
            const data = {
                ...response.data,
                image: getImageUrl(response.data.image),
                gallery: response.data.gallery?.map(img => getImageUrl(img)),
                itinerary: Array.isArray(response.data.itinerary) ? response.data.itinerary : [],
                stay_plan: Array.isArray(response.data.stay_plan) ? response.data.stay_plan : []
            };
            
            setPackageData(data);
            setError(null);
        } catch (err) {
            console.error('Error fetching package:', err);
            setError('Failed to load package details. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const calculateDiscount = () => {
        if (packageData?.original_price) {
            const discount = ((packageData.original_price - packageData.price) / packageData.original_price * 100).toFixed(0);
            return discount;
        }
        return null;
    };

    // Format itinerary data
    const formattedItinerary = packageData?.itinerary || [];
    
    // Format stay plan data
    const formattedStayPlan = packageData?.stay_plan || [];

    // Group stay plan by location or day range (optional)
    const groupStayPlan = () => {
        return formattedStayPlan;
    };

    // Dynamic FAQ based on package type
    const getFAQs = () => {
        const baseFAQs = [
            {
                question: 'What is the best time to visit?',
                answer: `The best time to visit ${packageData?.destinations?.split('-')[0] || 'Kashmir'} is from April to October for pleasant weather. For snow activities, December to February is ideal.`
            },
            {
                question: 'Is this package customizable?',
                answer: 'Yes, we offer full customization options. You can add/remove days, change hotels, modify activities, or add special experiences. Contact our travel experts for a personalized itinerary.'
            },
            {
                question: 'What is the cancellation policy?',
                answer: 'Free cancellation up to 30 days before departure. 50% cancellation fee between 15-30 days. No refund within 15 days. Travel insurance is recommended.'
            }
        ];

        if (packageData?.type === 'honeymoon') {
            baseFAQs.push({
                question: 'Do you offer special honeymoon arrangements?',
                answer: 'Yes! We provide complimentary cake, flower decoration, candlelight dinner, and couple spa treatments for honeymoon packages.'
            });
        }

        if (packageData?.type === 'adventure') {
            baseFAQs.push({
                question: 'What adventure activities are included?',
                answer: 'Activities vary by season. Summer offers trekking and rafting, while winter provides skiing and snowboarding. Equipment rental can be arranged.'
            });
        }

        if (packageData?.type === 'family') {
            baseFAQs.push({
                question: 'Is this package suitable for children?',
                answer: 'Yes, this family-friendly package includes activities suitable for children, child-friendly meals, and comfortable accommodations.'
            });
        }

        return baseFAQs;
    };

    const faqs = getFAQs();
    const displayedFaqs = showAllFaq ? faqs : faqs.slice(0, 3);

    if (loading) {
        return (
            <div className="package-loading">
                <div className="loading-spinner">
                    <div className="spinner"></div>
                    <p>Loading amazing package details...</p>
                </div>
            </div>
        );
    }

    if (error || !packageData) {
        return (
            <div className="package-error">
                <div className="error-content">
                    <i className="fas fa-exclamation-circle"></i>
                    <h3>Package Not Found</h3>
                    <p>{error || 'The package you are looking for does not exist.'}</p>
                    <Link to="/packages" className="error-btn">
                        <i className="fas fa-arrow-left"></i>
                        Browse All Packages
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="package-details-page">
            {/* Hero Section */}
            <section 
                className="details-hero"
                style={{ backgroundImage: `url(${packageData.image})` }}
            >
                <div className="hero-overlay"></div>
                <div className="hero-content">
                    <span className="hero-badge">
                        <i className="fas fa-tag"></i>
                        {packageData.type ? packageData.type.charAt(0).toUpperCase() + packageData.type.slice(1) : 'Premium'} Package
                    </span>
                    <h1 className="hero-title">{packageData.title}</h1>
                    <div className="hero-meta">
                      
                        <div className="meta-item">
                            <i className="fas fa-map-marker-alt"></i>
                            <span>{packageData.destinations}</span>
                        </div>
                        <div className="meta-item">
                            <i className="fas fa-star"></i>
                            <span>{packageData.rating || '4.5'} ({packageData.reviews || 0} reviews)</span>
                        </div>
                    </div>
                </div>
            </section>

            <div className="details-container">
                {/* Breadcrumb */}
                <div className="breadcrumb">
                    <Link to="/">
                        <i className="fas fa-home"></i> Home
                    </Link>
                    <i className="fas fa-chevron-right"></i>
                    <Link to="/packages">Packages</Link>
                    <i className="fas fa-chevron-right"></i>
                    <span>{packageData.title}</span>
                </div>

                {/* Quick Info Bar */}
                <div className="quick-info-bar">
                    <div className="info-item">
                        <i className="fas fa-calendar-alt"></i>
                        <div>
                            <span className="info-label">Duration</span>
                            <span className="info-value">{packageData.duration}</span>
                        </div>
                    </div>
                    <div className="info-item">
                        <i className="fas fa-users"></i>
                        <div>
                            <span className="info-label">Group Size</span>
                            <span className="info-value">2-12 people</span>
                        </div>
                    </div>
                    <div className="info-item">
                        <i className="fas fa-language"></i>
                        <div>
                            <span className="info-label">Language</span>
                            <span className="info-value">English, Hindi</span>
                        </div>
                    </div>
                    <div className="info-item">
                        <i className="fas fa-map-marked-alt"></i>
                        <div>
                            <span className="info-label">Coverage</span>
                            <span className="info-value">Major attractions</span>
                        </div>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="content-grid">
                    {/* Left Column */}
                    <div className="main-content">
                        {/* Highlights Section */}
                        {packageData.highlights && packageData.highlights.length > 0 && (
                            <div className="highlights-section card">
                                <h2 className="section-title">
                                    <i className="fas fa-star"></i>
                                    Package Highlights
                                </h2>
                                <div className="highlights-grid">
                                    {packageData.highlights.map((highlight, index) => (
                                        <div key={index} className="highlight-card">
                                            <div className="highlight-icon">
                                                <i className="fas fa-check-circle"></i>
                                            </div>
                                            <span>{highlight}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Gallery Section */}
                        {packageData.gallery && packageData.gallery.length > 0 && (
                            <div className="card">
                                <h2 className="section-title">
                                    <i className="fas fa-camera-retro"></i>
                                    Gallery
                                </h2>
                                
                                <div className="featured-image-container">
                                    <div className="featured-image-wrapper">
                                        <img 
                                            src={packageData.gallery[activeImage]} 
                                            alt={`${packageData.title} - View ${activeImage + 1}`}
                                            className="featured-image"
                                            onError={(e) => {
                                                e.target.onerror = null;
                                                e.target.src = 'https://via.placeholder.com/1200x600?text=Image+Not+Available';
                                            }}
                                        />
                                        <div className="image-counter-badge">
                                            <i className="fas fa-images"></i>
                                            <span>{activeImage + 1} / {packageData.gallery.length}</span>
                                        </div>
                                        <button 
                                            className="nav-arrow prev-arrow"
                                            onClick={() => setActiveImage(prev => 
                                                prev === 0 ? packageData.gallery.length - 1 : prev - 1
                                            )}
                                        >
                                            <i className="fas fa-chevron-left"></i>
                                        </button>
                                        <button 
                                            className="nav-arrow next-arrow"
                                            onClick={() => setActiveImage(prev => 
                                                prev === packageData.gallery.length - 1 ? 0 : prev + 1
                                            )}
                                        >
                                            <i className="fas fa-chevron-right"></i>
                                        </button>
                                    </div>
                                </div>

                                <div className="thumbnail-strip">
                                    {packageData.gallery.map((img, index) => (
                                        <button
                                            key={index}
                                            className={`thumbnail-item ${activeImage === index ? 'active-thumbnail' : ''}`}
                                            onClick={() => setActiveImage(index)}
                                        >
                                            <div className="thumbnail-image-wrapper">
                                                <img 
                                                    src={img} 
                                                    alt={`Thumbnail ${index + 1}`}
                                                    onError={(e) => {
                                                        e.target.onerror = null;
                                                        e.target.src = 'https://via.placeholder.com/150x100?text=Error';
                                                    }}
                                                />
                                                {activeImage === index && (
                                                    <div className="thumbnail-active-indicator">
                                                        <i className="fas fa-check"></i>
                                                    </div>
                                                )}
                                            </div>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Tabs Section */}
                        <div className="tabs-section card">
                            <div className="tabs-header">
                                <button 
                                    className={`tab-btn ${activeTab === 'itinerary' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('itinerary')}
                                >
                                    <i className="fas fa-map-signals"></i>
                                    Itinerary
                                </button>
                                <button 
                                    className={`tab-btn ${activeTab === 'inclusions' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('inclusions')}
                                >
                                    <i className="fas fa-check-circle"></i>
                                    Inclusions
                                </button>
                                <button 
                                    className={`tab-btn ${activeTab === 'stay' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('stay')}
                                >
                                    <i className="fas fa-hotel"></i> Stay Plan
                                </button>
                                <button 
                                    className={`tab-btn ${activeTab === 'faq' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('faq')}
                                >
                                    <i className="fas fa-question-circle"></i>
                                    FAQ
                                </button>
                            </div>

                            <div className="tab-content">
                                {/* Itinerary Tab */}
                                {activeTab === 'itinerary' && (
                                    <div className="itinerary-tab">
                                        {formattedItinerary.length > 0 ? (
                                            formattedItinerary.map((day, index) => (
                                                <div key={index} className="itinerary-day">
                                                    <div 
                                                        className="day-header"
                                                        onClick={() => setExpandedDay(expandedDay === index ? null : index)}
                                                    >
                                                        <div className="day-badge">
                                                            <span className="day-number">Day {day.day_number}</span>
                                                            {day.meals && (
                                                                <div className="day-meals">
                                                                    {day.meals.split(',').map((meal, idx) => (
                                                                        <span key={idx} className="meal-badge">
                                                                            <i className={`fas fa-${meal.trim().toLowerCase().includes('breakfast') ? 'coffee' : meal.trim().toLowerCase().includes('dinner') ? 'utensils' : 'cookie'}`}></i>
                                                                            {meal.trim()}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="day-title">
                                                            <h3>{day.title}</h3>
                                                            <span className="expand-icon">
                                                                <i className={`fas fa-chevron-${expandedDay === index ? 'up' : 'down'}`}></i>
                                                            </span>
                                                        </div>
                                                    </div>
                                                    {expandedDay === index && (
                                                        <div className="day-details">
                                                            <p className="day-description">{day.description}</p>
                                                            {day.activities && (
                                                                <div className="day-activities">
                                                                    <h4>Activities:</h4>
                                                                    <div className="activities-list">
                                                                        {day.activities.split(',').map((activity, idx) => (
                                                                            <span key={idx} className="activity-chip">
                                                                                <i className="fas fa-check"></i>
                                                                                {activity.trim()}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            ))
                                        ) : (
                                            <div className="empty-itinerary">
                                                <i className="fas fa-map-signs"></i>
                                                <p>No itinerary details available for this package.</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* Inclusions Tab */}
                                {activeTab === 'inclusions' && (
                                    <div className="inclusions-tab">
                                        <div className="inclusions-wrapper">
                                            <div className="inclusion-column">
                                                <h3 className="column-title success">
                                                    <i className="fas fa-check-circle"></i>
                                                    What's Included
                                                </h3>
                                                <ul className="inclusion-list">
                                                    {packageData.inclusions && packageData.inclusions.length > 0 ? (
                                                        packageData.inclusions.map((item, index) => (
                                                            <li key={index} className="inclusion-item success">
                                                                <i className="fas fa-check"></i>
                                                                <span>{item}</span>
                                                            </li>
                                                        ))
                                                    ) : (
                                                        <li className="inclusion-item">No inclusions specified</li>
                                                    )}
                                                </ul>
                                            </div>
                                            <div className="inclusion-column">
                                                <h3 className="column-title danger">
                                                    <i className="fas fa-times-circle"></i>
                                                    What's Not Included
                                                </h3>
                                                <ul className="inclusion-list">
                                                    {packageData.exclusions && packageData.exclusions.length > 0 ? (
                                                        packageData.exclusions.map((item, index) => (
                                                            <li key={index} className="inclusion-item danger">
                                                                <i className="fas fa-times"></i>
                                                                <span>{item}</span>
                                                            </li>
                                                        ))
                                                    ) : (
                                                        <li className="inclusion-item">No exclusions specified</li>
                                                    )}
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {/* ✅ DYNAMIC Stay Plan Tab */}
                                {activeTab === 'stay' && (
                                    <div className="stay-tab">
                                        {formattedStayPlan.length > 0 ? (
                                            <>
                                                <div className="stay-grid">
                                                    {formattedStayPlan.map((stay, index) => (
                                                        <div key={index} className="stay-card">
                                                            <div className="stay-header">Day {stay.day_number}</div>
                                                            <div className="stay-body">
                                                                <h4>{stay.location}</h4>
                                                                <p className="stay-type">
                                                                    <i className={`fas ${getStayTypeIcon(stay.stay_type)}`}></i>
                                                                    {getStayTypeLabel(stay.stay_type)}
                                                                </p>
                                                                <p className="stay-property">{stay.property_name}</p>
                                                                {stay.room_type && (
                                                                    <p className="stay-room-type">
                                                                        <i className="fas fa-bed"></i> {stay.room_type}
                                                                    </p>
                                                                )}
                                                                {stay.amenities && (
                                                                    <div className="stay-amenities">
                                                                        {stay.amenities.split(',').map((item, idx) => (
                                                                            <span key={idx} className="amenity-tag">
                                                                                {item.trim()}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                )}
                                                                {stay.description && (
                                                                    <p className="stay-description">{stay.description}</p>
                                                                )}
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Meal Plan from Itinerary */}
                                                <div className="meal-plan-section">
                                                    <h3 className="meal-plan-title">
                                                        <i className="fas fa-utensils"></i>
                                                        Meal Plan
                                                    </h3>
                                                    <div className="meal-grid">
                                                        {formattedItinerary.length > 0 ? (
                                                            formattedItinerary.map((day, index) => (
                                                                <div key={index} className="meal-card">
                                                                    <span className="meal-day">Day {day.day_number}</span>
                                                                    <div className="meal-items">
                                                                        {day.meals?.split(',').map((meal, idx) => (
                                                                            <span key={idx} className="meal-chip">
                                                                                <i className={`fas fa-${meal.trim().toLowerCase().includes('breakfast') ? 'coffee' : 'utensils'}`}></i>
                                                                                {meal.trim()}
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                </div>
                                                            ))
                                                        ) : (
                                                            <div className="meal-card">
                                                                <span className="meal-day">Meal details not available</span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </>
                                        ) : (
                                            <div className="empty-itinerary">
                                                <i className="fas fa-hotel"></i>
                                                <p>No accommodation details available for this package.</p>
                                            </div>
                                        )}
                                    </div>
                                )}

                                {/* FAQ Tab */}
                                {activeTab === 'faq' && (
                                    <div className="faq-tab">
                                        {displayedFaqs.map((faq, index) => (
                                            <div key={index} className="faq-item">
                                                <h4 className="faq-question">
                                                    <i className="fas fa-question-circle"></i>
                                                    {faq.question}
                                                </h4>
                                                <p className="faq-answer">{faq.answer}</p>
                                            </div>
                                        ))}
                                        {faqs.length > 3 && (
                                            <button 
                                                className="view-more-faq"
                                                onClick={() => setShowAllFaq(!showAllFaq)}
                                            >
                                                {showAllFaq ? 'Show Less' : `View All ${faqs.length} FAQs`}
                                                <i className={`fas fa-chevron-${showAllFaq ? 'up' : 'down'}`}></i>
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Right Column - Booking Sidebar */}
                    <div className="booking-sidebar">
                        <div className="booking-card sticky">
                            <div className="price-header">
                                <span className="price-label">Starting from</span>
                                <div className="price-wrapper">
                                    {packageData.original_price && packageData.original_price > packageData.price && (
                                        <span className="original-price">
                                            ₹{packageData.original_price.toLocaleString()}
                                        </span>
                                    )}
                                    <span className="current-price">
                                        ₹{packageData.price?.toLocaleString()}
                                    </span>
                                </div>
                                <span className="price-note">per person</span>
                                {calculateDiscount() && (
                                    <span className="discount-tag">
                                        Save {calculateDiscount()}%
                                    </span>
                                )}
                            </div>

                            <div className="booking-details">
                                <div className="detail-row">
                                    <span>Base Price</span>
                                    <span>₹{packageData.price?.toLocaleString()}</span>
                                </div>
                                <div className="detail-row">
                                    <span>GST (5%)</span>
                                    <span>₹{packageData.price ? (packageData.price * 0.05).toLocaleString() : '0'}</span>
                                </div>
                                <div className="detail-row total">
                                    <span>Total</span>
                                    <span>₹{packageData.price ? (packageData.price * 1.05).toLocaleString() : '0'}</span>
                                </div>
                            </div>

                            <Link to={`/booking/${id}`} className="book-now-btn">
                                <span>Book Now</span>
                                <i className="fas fa-arrow-right"></i>
                            </Link>

                            <div className="trust-badges">
                                <div className="trust-badge">
                                    <i className="fas fa-shield-alt"></i>
                                    <span>Secure Booking</span>
                                </div>
                                <div className="trust-badge">
                                    <i className="fas fa-headset"></i>
                                    <span>24/7 Support</span>
                                </div>
                                <div className="trust-badge">
<i className="fas fa-coins"></i>
                                    <span>Best Price</span>
                                </div>
                            </div>

                            <div className="contact-support">
                                <p>Need help with booking?</p>
                                <a href="tel:+919580903041" className="support-phone">
                                    <i className="fas fa-phone-alt"></i>
                                    +91 9580903041
                                </a>
                                <a href="tel:+917895300727" className="support-phone">
                                    <i className="fas fa-phone-alt"></i>
                                    +91 7895300727
                                </a>
                                <a href="mailto:bookings@redgotrip.com" className="support-email">
                                    <i className="fas fa-envelope"></i>
                                    bookings@redgotrip.com
                                </a>
                            </div>

                            <div className="payment-methods">
                                <p>Secure Payment Options</p>
                                <div className="payment-icons">
                                    <i className="fab fa-cc-visa"></i>
                                    <i className="fab fa-cc-mastercard"></i>
                                    <i className="fab fa-cc-amex"></i>
                                    <i className="fab fa-cc-paypal"></i>
                                    <i className="fas fa-credit-card"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Additional CSS */}
            <style jsx>{`
                .package-details-page {
                    min-height: 100vh;
                    background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
                }

                .package-loading {
                    min-height: 100vh;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background: linear-gradient(135deg, #ec3134 0%, #764ba2 100%);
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

                .loading-spinner p {
                    font-size: 18px;
                    font-weight: 500;
                }

                .package-error {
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

                .details-hero {
                    position: relative;
                    height: 70vh;
                    min-height: 600px;
                    background-size: cover;
                    background-position: center;
                    background-attachment: fixed;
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
                    background: linear-gradient(135deg, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.8) 100%);
                }

                .hero-content {
                    position: relative;
                    z-index: 2;
                    max-width: 900px;
                    text-align: center;
                    color: white;
                    padding: 0 2rem;
                }

                .hero-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.5rem 1.5rem;
                    background: rgba(255,255,255,0.2);
                    backdrop-filter: blur(10px);
                    border-radius: 50px;
                    font-size: 14px;
                    font-weight: 600;
                    margin-bottom: 2rem;
                    border: 1px solid rgba(255,255,255,0.3);
                }

                .hero-title {
                    font-size: 56px;
                    font-weight: 800;
                    margin-bottom: 1.5rem;
                    text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
                }

                .hero-meta {
                    display: flex;
                    gap: 2rem;
                    justify-content: center;
                    flex-wrap: wrap;
                }

                .meta-item {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    padding: 0.5rem 1.5rem;
                    background: rgba(255,255,255,0.15);
                    backdrop-filter: blur(10px);
                    border-radius: 50px;
                    border: 1px solid rgba(255,255,255,0.2);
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

                .details-container {
                    max-width: 1400px;
                    margin: 0 auto;
                    padding: 2rem;
                }

                .breadcrumb {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    margin-bottom: 2rem;
                    color: #64748b;
                }

                .breadcrumb a {
                    color: #64748b;
                    text-decoration: none;
                    transition: color 0.3s;
                    display: flex;
                    align-items: center;
                    gap: 0.25rem;
                }

                .breadcrumb a:hover {
                    color: #ec3134;
                }

                .breadcrumb i {
                    font-size: 12px;
                }

                .breadcrumb span {
                    color: #1e293b;
                    font-weight: 500;
                }

                .quick-info-bar {
                    display: grid;
                    grid-template-columns: repeat(4, 1fr);
                    gap: 1.5rem;
                    margin-bottom: 3rem;
                    padding: 2rem;
                    background: white;
                    border-radius: 20px;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.05);
                }

                .info-item {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }

                .info-item i {
                    font-size: 32px;
                    color: #ec3134;
                    background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
                    width: 60px;
                    height: 60px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 15px;
                }

                .info-label {
                    display: block;
                    font-size: 13px;
                    color: #64748b;
                    margin-bottom: 0.25rem;
                }

                .info-value {
                    display: block;
                    font-size: 16px;
                    font-weight: 600;
                    color: #1e293b;
                }

                .content-grid {
                    display: grid;
                    grid-template-columns: 2fr 1fr;
                    gap: 2rem;
                }

                .card {
                    background: white;
                    border-radius: 24px;
                    padding: 2rem;
                    margin-bottom: 2rem;
                    box-shadow: 0 10px 30px rgba(0,0,0,0.05);
                }

                .section-title {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    font-size: 24px;
                    color: #1e293b;
                    margin-bottom: 1.5rem;
                }

                .section-title i {
                    color: #ec3134;
                }

                .highlights-grid {
                    display: grid;
                    grid-template-columns: repeat(2, 1fr);
                    gap: 1rem;
                }

                .highlight-card {
                    display: flex;
                    align-items: center;
                    gap: 0.75rem;
                    padding: 1rem;
                    background: #f8fafc;
                    border-radius: 12px;
                    transition: all 0.3s;
                }

                .highlight-card:hover {
                    transform: translateX(5px);
                    background: #fff7ed;
                }

                .highlight-icon i {
                    color: #22c55e;
                    font-size: 20px;
                }

                .highlight-card span {
                    color: #334155;
                    font-weight: 500;
                }

                .featured-image-container {
                    width: 100%;
                    margin-bottom: 1.5rem;
                    border-radius: 16px;
                    overflow: hidden;
                    background: #f8fafc;
                }

                .featured-image-wrapper {
                    position: relative;
                    width: 100%;
                    height: 500px;
                    overflow: hidden;
                }

                .featured-image {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    transition: transform 0.5s ease;
                }

                .featured-image-wrapper:hover .featured-image {
                    transform: scale(1.02);
                }

                .image-counter-badge {
                    position: absolute;
                    bottom: 20px;
                    right: 20px;
                    background: rgba(0, 0, 0, 0.7);
                    backdrop-filter: blur(5px);
                    color: white;
                    padding: 0.75rem 1.25rem;
                    border-radius: 50px;
                    font-size: 14px;
                    font-weight: 600;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    border: 1px solid rgba(255, 255, 255, 0.2);
                    z-index: 5;
                }

                .image-counter-badge i {
                    color: #ffd700;
                }

                .nav-arrow {
                    position: absolute;
                    top: 50%;
                    transform: translateY(-50%);
                    width: 45px;
                    height: 45px;
                    background: rgba(255, 255, 255, 0.9);
                    border: none;
                    border-radius: 50%;
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: #2d3748;
                    font-size: 18px;
                    transition: all 0.3s;
                    z-index: 10;
                    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
                    border: 1px solid rgba(255, 255, 255, 0.3);
                }

                .nav-arrow:hover {
                    background: white;
                    transform: translateY(-50%) scale(1.1);
                    box-shadow: 0 10px 25px rgba(0, 0, 0, 0.3);
                    color: #ec3134;
                }

                .prev-arrow {
                    left: 20px;
                }

                .next-arrow {
                    right: 20px;
                }

                .thumbnail-strip {
                    display: grid;
                    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
                    gap: 1rem;
                    margin-top: 1rem;
                }

                .thumbnail-item {
                    border: none;
                    background: none;
                    padding: 0;
                    cursor: pointer;
                    border-radius: 12px;
                    overflow: hidden;
                    transition: all 0.3s;
                }

                .thumbnail-item:hover {
                    transform: translateY(-3px);
                    box-shadow: 0 10px 20px rgba(236, 49, 52, 0.2);
                }

                .thumbnail-item.active-thumbnail {
                    transform: scale(1.02);
                    box-shadow: 0 0 0 3px #ec3134, 0 10px 20px rgba(236, 49, 52, 0.3);
                }

                .thumbnail-image-wrapper {
                    position: relative;
                    height: 100px;
                    overflow: hidden;
                    border-radius: 10px;
                }

                .thumbnail-image-wrapper img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    transition: transform 0.3s;
                }

                .thumbnail-item:hover .thumbnail-image-wrapper img {
                    transform: scale(1.1);
                }

                .thumbnail-active-indicator {
                    position: absolute;
                    top: 8px;
                    right: 8px;
                    width: 24px;
                    height: 24px;
                    background: #ec3134;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 12px;
                    border: 2px solid white;
                    box-shadow: 0 2px 5px rgba(0,0,0,0.2);
                }

                .tabs-header {
                    display: flex;
                    gap: 0.5rem;
                    margin-bottom: 2rem;
                    border-bottom: 2px solid #e2e8f0;
                    padding-bottom: 0.5rem;
                    overflow-x: auto;
                }

                .tab-btn {
                    padding: 0.75rem 1.5rem;
                    background: none;
                    border: none;
                    border-radius: 8px 8px 0 0;
                    font-size: 15px;
                    font-weight: 600;
                    color: #64748b;
                    cursor: pointer;
                    transition: all 0.3s;
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    white-space: nowrap;
                }

                .tab-btn:hover {
                    color: #ec3134;
                }

                .tab-btn.active {
                    color: #ec3134;
                    border-bottom: 2px solid #ec3134;
                    margin-bottom: -0.5rem;
                }

                .itinerary-day {
                    border: 1px solid #e2e8f0;
                    border-radius: 12px;
                    margin-bottom: 1rem;
                    overflow: hidden;
                }

                .day-header {
                    padding: 1.5rem;
                    background: #f8fafc;
                    cursor: pointer;
                    transition: background 0.3s;
                }

                .day-header:hover {
                    background: #f1f5f9;
                }

                .day-badge {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                    margin-bottom: 0.5rem;
                    flex-wrap: wrap;
                }

                .day-number {
                    background: #ec3134;
                    color: white;
                    padding: 0.25rem 1rem;
                    border-radius: 50px;
                    font-size: 14px;
                    font-weight: 600;
                }

                .day-meals {
                    display: flex;
                    gap: 0.5rem;
                    flex-wrap: wrap;
                }

                .meal-badge {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.25rem;
                    padding: 0.25rem 0.75rem;
                    background: white;
                    border-radius: 50px;
                    font-size: 12px;
                    color: #334155;
                }

                .day-title {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }

                .day-title h3 {
                    font-size: 14px;
                    color: #1e293b;
                    margin: 0;
                }

                .expand-icon {
                    color: #ec3134;
                }

                .day-details {
                    padding: 1.5rem;
                    border-top: 1px solid #e2e8f0;
                }

                .day-description {
                    color: #475569;
                    font-size: 14px;
                    line-height: 1.8;
                    margin-bottom: 1.5rem;
                }

                .day-activities h4 {
                    font-size: 16px;
                    color: #1e293b;
                    margin-bottom: 0.75rem;
                }

                .activities-list {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.75rem;
                }

                .activity-chip {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.25rem;
                    padding: 0.5rem 1rem;
                    background: #f0f9ff;
                    color: #0369a1;
                    border-radius: 50px;
                    font-size: 13px;
                }

                .inclusions-wrapper {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 2rem;
                }

                .column-title {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    font-size: 18px;
                    margin-bottom: 1.5rem;
                }

                .column-title.success {
                    color: #059669;
                }

                .column-title.danger {
                    color: #dc2626;
                }

                .inclusion-list {
                    list-style: none;
                    padding: 0;
                }

                .inclusion-item {
                    display: flex;
                    align-items: flex-start;
                    gap: 0.75rem;
                    padding: 0.5rem 0;
                    color: #475569;
                }

                .inclusion-item.success i {
                    color: #059669;
                }

                .inclusion-item.danger i {
                    color: #dc2626;
                }

                /* ✅ Dynamic Stay Plan Styles */
                .stay-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
                    gap: 1.5rem;
                    margin-bottom: 2rem;
                }

                .stay-card {
                    border: 1px solid #e2e8f0;
                    border-radius: 12px;
                    overflow: hidden;
                    transition: all 0.3s;
                    background: white;
                }

                .stay-card:hover {
                    transform: translateY(-4px);
                    box-shadow: 0 10px 25px rgba(236, 49, 52, 0.1);
                    border-color: #ec3134;
                }

                .stay-header {
                    padding: 0.75rem;
                    background: #ec3134;
                    color: white;
                    font-weight: 600;
                    text-align: center;
                    font-size: 1rem;
                }

                .stay-body {
                    padding: 1.5rem;
                }

                .stay-body h4 {
                    font-size: 1.2rem;
                    color: #1e293b;
                    margin-bottom: 0.5rem;
                    font-weight: 600;
                }

                .stay-type {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: #ec3134;
                    margin-bottom: 0.5rem;
                    font-size: 0.95rem;
                }

                .stay-property {
                    color: #475569;
                    font-size: 0.95rem;
                    margin-bottom: 0.5rem;
                    font-weight: 500;
                }

                .stay-room-type {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    color: #64748b;
                    font-size: 0.9rem;
                    margin-bottom: 0.75rem;
                }

                .stay-room-type i {
                    color: #ec3134;
                }

                .stay-amenities {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.5rem;
                    margin: 0.75rem 0;
                }

                .amenity-tag {
                    background: #f1f5f9;
                    color: #475569;
                    padding: 0.25rem 0.75rem;
                    border-radius: 50px;
                    font-size: 0.8rem;
                    transition: all 0.2s;
                }

                .amenity-tag:hover {
                    background: #ec3134;
                    color: white;
                }

                .stay-description {
                    color: #64748b;
                    font-size: 0.9rem;
                    line-height: 1.6;
                    margin-top: 0.75rem;
                    padding-top: 0.75rem;
                    border-top: 1px dashed #e2e8f0;
                }

                .meal-plan-section {
                    margin-top: 2rem;
                    background: white;
                    border-radius: 12px;
                    padding: 1.5rem;
                }

                .meal-plan-title {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    font-size: 18px;
                    color: #1e293b;
                    margin-bottom: 1rem;
                }

                .meal-grid {
                    display: grid;
                    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
                    gap: 1rem;
                }

                .meal-card {
                    padding: 1rem;
                    background: #f8fafc;
                    border-radius: 8px;
                    text-align: center;
                }

                .meal-day {
                    display: block;
                    font-weight: 600;
                    color: #1e293b;
                    margin-bottom: 0.5rem;
                }

                .meal-items {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.5rem;
                    justify-content: center;
                }

                .meal-chip {
                    display: inline-block;
                    padding: 0.25rem 0.75rem;
                    background: white;
                    border-radius: 50px;
                    font-size: 12px;
                    margin: 0.25rem;
                }

                .faq-item {
                    padding: 1.5rem;
                    border-bottom: 1px solid #e2e8f0;
                }

                .faq-item:last-child {
                    border-bottom: none;
                }

                .faq-question {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    font-size: 16px;
                    color: #1e293b;
                    margin-bottom: 0.5rem;
                }

                .faq-question i {
                    color: #ec3134;
                }

                .faq-answer {
                    color: #64748b;
                    line-height: 1.8;
                    margin-left: 2rem;
                }

                .view-more-faq {
                    display: flex;
                    align-items: center;
                    gap: 0.5rem;
                    margin: 1.5rem auto 0;
                    padding: 0.75rem 1.5rem;
                    background: none;
                    border: 2px solid #e2e8f0;
                    border-radius: 50px;
                    color: #1e293b;
                    font-weight: 600;
                    cursor: pointer;
                    transition: all 0.3s;
                }

                .view-more-faq:hover {
                    border-color: #ec3134;
                    color: #ec3134;
                }

                .booking-sidebar {
                    position: sticky;
                    top: 100px;
                    align-self: start;
                }

                .booking-card {
                    background: white;
                    border-radius: 24px;
                    padding: 2rem;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.1);
                }

                .price-header {
                    text-align: center;
                    margin-bottom: 2rem;
                    position: relative;
                }

                .price-label {
                    display: block;
                    font-size: 14px;
                    color: #64748b;
                    margin-bottom: 0.5rem;
                }

                .price-wrapper {
                    display: flex;
                    align-items: baseline;
                    justify-content: center;
                    gap: 0.5rem;
                }

                .original-price {
                    font-size: 18px;
                    color: #94a3b8;
                    text-decoration: line-through;
                }

                .current-price {
                    font-size: 36px;
                    font-weight: 800;
                    color: #ec3134;
                }

                .price-note {
                    display: block;
                    font-size: 14px;
                    color: #64748b;
                    margin-top: 0.25rem;
                }

                .discount-tag {
                    position: absolute;
                    top: -10px;
                    right: -10px;
                    padding: 0.5rem 1rem;
                    background: linear-gradient(135deg, #ec3134, #dc2626);
                    color: white;
                    border-radius: 50px;
                    font-size: 14px;
                    font-weight: 600;
                    animation: pulse 2s infinite;
                }

                @keyframes pulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.05); }
                }

                .booking-details {
                    background: #f8fafc;
                    padding: 1.5rem;
                    border-radius: 16px;
                    margin-bottom: 1.5rem;
                }

                .detail-row {
                    display: flex;
                    justify-content: space-between;
                    padding: 0.5rem 0;
                    color: #475569;
                }

                .detail-row.total {
                    font-weight: 700;
                    color: #1e293b;
                    font-size: 18px;
                    border-top: 1px solid #e2e8f0;
                    margin-top: 0.5rem;
                    padding-top: 1rem;
                }

                .book-now-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 0.5rem;
                    width: 100%;
                    padding: 1rem;
                    background: linear-gradient(135deg, #ec3134, #ea580c);
                    color: white;
                    border-radius: 12px;
                    font-size: 18px;
                    font-weight: 600;
                    text-decoration: none;
                    transition: all 0.3s;
                    margin-bottom: 1.5rem;
                }

                .book-now-btn:hover {
                    transform: translateY(-2px);
                    box-shadow: 0 10px 25px rgba(236, 49, 52, 0.3);
                }

                .book-now-btn i {
                    transition: transform 0.3s;
                }

                .book-now-btn:hover i {
                    transform: translateX(5px);
                }

                .trust-badges {
                    display: grid;
                    grid-template-columns: repeat(3, 1fr);
                    gap: 1rem;
                    margin-bottom: 1.5rem;
                    padding: 1rem;
                    background: #f8fafc;
                    border-radius: 12px;
                }

                .trust-badge {
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    gap: 0.25rem;
                    font-size: 12px;
                    color: #475569;
                }

                .trust-badge i {
                    font-size: 20px;
                    color: #ec3134;
                }

                .contact-support {
                    text-align: center;
                    margin-bottom: 1.5rem;
                }

                .contact-support p {
                    color: #64748b;
                    margin-bottom: 0.5rem;
                }

                .support-phone {
                    display: block;
                    color: #1e293b;
                    text-decoration: none;
                    font-weight: 600;
                    margin: 0.25rem 0;
                }

                .support-email {
                    display: block;
                    color: #64748b;
                    text-decoration: none;
                    font-size: 14px;
                }

                .payment-methods {
                    text-align: center;
                }

                .payment-methods p {
                    color: #64748b;
                    font-size: 13px;
                    margin-bottom: 0.5rem;
                }

                .payment-icons {
                    display: flex;
                    gap: 0.5rem;
                    justify-content: center;
                    font-size: 24px;
                    color: #94a3b8;
                }

                .empty-itinerary {
                    text-align: center;
                    padding: 3rem;
                    background: #f8fafc;
                    border-radius: 12px;
                    color: #64748b;
                }
                
                .empty-itinerary i {
                    font-size: 48px;
                    color: #cbd5e0;
                    margin-bottom: 1rem;
                }
                
                .empty-itinerary p {
                    font-size: 16px;
                }

                @media (max-width: 1024px) {
                    .content-grid {
                        grid-template-columns: 1fr;
                    }

                    .booking-sidebar {
                        position: static;
                    }

                    .quick-info-bar {
                        grid-template-columns: repeat(2, 1fr);
                    }
                }

                @media (max-width: 768px) {
                    .hero-title {
                        font-size: 36px;
                    }

                    .quick-info-bar {
                        grid-template-columns: 1fr;
                    }

                    .highlights-grid,
                    .inclusions-wrapper,
                    .stay-grid,
                    .meal-grid {
                        grid-template-columns: 1fr;
                    }

                    .thumbnail-strip {
                        grid-template-columns: repeat(3, 1fr);
                    }

                    .featured-image-wrapper {
                        height: 350px;
                    }
                }

                @media (max-width: 480px) {
                    .hero-title {
                        font-size: 28px;
                    }

                    .thumbnail-strip {
                        grid-template-columns: repeat(2, 1fr);
                    }

                    .trust-badges {
                        grid-template-columns: 1fr;
                    }

                    .featured-image-wrapper {
                        height: 250px;
                    }

                    .stay-grid {
                        grid-template-columns: 1fr;
                    }
                }
            `}</style>
        </div>
    );
};

export default PackageDetails;
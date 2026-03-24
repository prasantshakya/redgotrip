import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import HeroSection from '../components/HeroSection';
import SearchBar from '../components/SearchBar';
import PackageCard from '../components/PackageCard';
import WhyChooseUs from '../components/WhyChooseUs';
import { destinationAPI, packageAPI } from '../services/api';
import { newsletterAPI } from '../services/newsletterAPI';

const Home = () => {
    const [featuredPackages, setFeaturedPackages] = useState([]);
    const [trendingPackages, setTrendingPackages] = useState([]);
    const [destinations, setDestinations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    
    // Newsletter state
    const [email, setEmail] = useState('');
    const [subscribed, setSubscribed] = useState(false);
    const [subscribing, setSubscribing] = useState(false);
    const [subscribeError, setSubscribeError] = useState('');

    // Helper function to get image URL
    const getImageUrl = (imagePath) => {
        if (!imagePath) return 'https://via.placeholder.com/400x300?text=No+Image';
        if (imagePath.startsWith('http')) return imagePath;
        if (imagePath.startsWith('data:')) return imagePath;
        return `https://www.redgotrips.com/backend/uploads/${imagePath}`;
    };

    const fetchHomeData = useCallback(async () => {
        try {
            setLoading(true);
            setError(null);
            const [packagesRes, trendingRes, destinationsRes] = await Promise.all([
                packageAPI.getAllPackages(),
                packageAPI.getTrendingPackages(),
                destinationAPI.getFeaturedDestinations(6)
            ]);
            
            setFeaturedPackages(packagesRes.data.slice(0, 4));
            setTrendingPackages(trendingRes.data);
            setDestinations(destinationsRes.data);
        } catch (err) {
            setError('Failed to load data. Please try again.');
            console.error('Error fetching home data:', err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchHomeData();
    }, [fetchHomeData]);

    const handleSubscribe = async (e) => {
        e.preventDefault();
        setSubscribing(true);
        setSubscribeError('');
        
        try {
            await newsletterAPI.subscribe(email);
            setSubscribed(true);
            setEmail('');
            setTimeout(() => setSubscribed(false), 5000);
        } catch (err) {
            setSubscribeError(err.response?.data?.message || 'Subscription failed. Please try again.');
        } finally {
            setSubscribing(false);
        }
    };

    const offers = [
        {
            title: 'Early Bird Discount',
            description: 'Book 30 days in advance and get 15% off',
            code: 'EARLY15',
            validTill: '31 Mar 2026',
            gradient: 'linear-gradient(135deg, #334f7f 0%, #764ba2 100%)',
            icon: 'fas fa-calendar'
        },
        {
            title: 'Group Booking Offer',
            description: '5+ people booking, get 20% off',
            code: 'GROUP20',
            validTill: '31 Mar 2026',
            gradient: 'linear-gradient(135deg, #6b8cff 0%, #4a6cf7 100%)',
            icon: 'fas fa-users'
        },
        {
            title: 'Honeymoon Special',
            description: 'Complimentary couple spa and dinner',
            code: 'LOVE10',
            validTill: '31 Mar 2026',
            gradient: 'linear-gradient(135deg, #ff758c 0%, #ff7eb3 100%)',
            icon: 'fas fa-heart'
        }
    ];

    const testimonials = [
        {
            name: 'Rahul Sharma',
            location: 'Delhi',
            comment: 'Amazing experience with RedGoTrip! The Kashmir tour was well organized and the houseboat stay was memorable.',
            rating: 5,
            image: 'https://www.redgotrips.com/backend/uploads/rahul.png',
            date: 'Feb 2026'
        },
        {
            name: 'Priya Singh',
            location: 'Mumbai',
            comment: 'Great service and very responsive team. Our honeymoon trip was perfect. The Gulmarg gondola ride was fantastic!',
            rating: 5,
            image: 'https://www.redgotrips.com/backend/uploads/priya.png',
            date: 'Jan 2026'
        },
        {
            name: 'Amit Kumar',
            location: 'Bangalore',
            comment: 'Everything was well planned. Will book again! Special thanks to the team for making our trip special.',
            rating: 4,
            image: 'https://www.redgotrips.com/backend/uploads/amit.png',
            date: 'Mar 2026'
        }
    ];

    if (loading) {
        return (
            <div className="loading-container">
                <div className="spinner"></div>
                <p>Loading amazing destinations...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="error-container">
                <i className="fas fa-exclamation-circle"></i>
                <h3>Oops! Something went wrong</h3>
                <p>{error}</p>
                <button onClick={fetchHomeData} className="retry-btn">
                    Try Again
                </button>
            </div>
        );
    }

    return (
        <>
            <HeroSection />
            <SearchBar />
            
            {/* Popular Destinations Section */}
            <section className="destinations-section">
                <div className="section-header">
                    <h2>Popular Destinations in India</h2>
                    <p>Explore the most beautiful places in paradise on earth</p>
                    <Link to="/destinations" className="view-all">
                        View All Destinations <i className="fas fa-arrow-right"></i>
                    </Link>
                </div>
                <div className="destinations-grid">
                    {destinations.length > 0 ? (
                        destinations.map((dest, index) => (
                            <div key={dest.id || index} className="destination-card">
                                <Link to={`/destinations/${dest.id}`}>
                                    <img 
                                        src={getImageUrl(dest.image)} 
                                        alt={dest.name}
                                        onError={(e) => {
                                            e.target.onerror = null;
                                            e.target.src = 'https://via.placeholder.com/400x300?text=Image+Not+Found';
                                        }}
                                    />
                                    <div className="destination-info">
                                        <h3>{dest.name}</h3>
                                        <p className="destination-tours">{dest.ideal_duration || '2-3 days'}</p>
                                        <p className="destination-price">
                                            <i className="fas fa-star" style={{ color: '#ffc107' }}></i> 
                                            {dest.rating || '4.5'} ({dest.reviews || 0} reviews)
                                        </p>
                                    </div>
                                </Link>
                            </div>
                        ))
                    ) : (
                        <div className="no-destinations">
                            <p>No destinations found</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Featured Packages Section */}
            <section className="packages-section">
                <div className="section-header">
                    <h2>Featured Holidays Tour Packages</h2>
                    <p>Handpicked tours for an unforgettable experience</p>
                    <Link to="/packages" className="view-all">
                        View All Packages <i className="fas fa-arrow-right"></i>
                    </Link>
                </div>
                <div className="packages-grid">
                    {featuredPackages.length > 0 ? (
                        featuredPackages.map(pkg => (
                            <PackageCard key={pkg.id} package={pkg} />
                        ))
                    ) : (
                        <p className="no-data">No featured packages available</p>
                    )}
                </div>
            </section>

            {/* Special Offers Section */}
            <section className="offers-section">
                <div className="section-header">
                    <h2>Special Offers & Deals</h2>
                    <p>Grab the best deals on Holiday's tour packages</p>
                </div>
                <div className="offers-grid">
                    {offers.map((offer, index) => (
                        <div key={index} className="offer-card" style={{ background: offer.gradient }}>
                            <div className="offer-icon">
                                <i className={offer.icon}></i>
                            </div>
                            <h3>{offer.title}</h3>
                            <p>{offer.description}</p>
                            <div className="offer-code">
                                <span>Use Code:</span> <strong>{offer.code}</strong>
                            </div>
                            <div className="offer-valid">
                                <i className="far fa-clock"></i> Valid till: {offer.validTill}
                            </div>
                            <Link to="/packages" className="offer-btn">
                                Grab This Offer <i className="fas fa-arrow-right"></i>
                            </Link>
                        </div>
                    ))}
                </div>
            </section>

            {/* Trending Packages Section */}
            <section className="packages-section">
                <div className="section-header">
                    <h2>Trending Now</h2>
                    <p>Most popular packages among travelers</p>
                    <Link to="/packages?trending=true" className="view-all">
                        View All <i className="fas fa-arrow-right"></i>
                    </Link>
                </div>
                <div className="packages-grid">
                    {trendingPackages.length > 0 ? (
                        trendingPackages.map(pkg => (
                            <PackageCard key={pkg.id} package={pkg} />
                        ))
                    ) : (
                        <p className="no-data">No trending packages available</p>
                    )}
                </div>
            </section>

            {/* Why Choose Us Section */}
            <WhyChooseUs />

            {/* Testimonials Section */}
            <section className="testimonials-section">
                <div className="section-header">
                    <h2>What Our Travelers Say</h2>
                    <p>Real experiences from our happy customers</p>
                    <Link to="/testimonials" className="view-all">
                        Read More Reviews <i className="fas fa-arrow-right"></i>
                    </Link>
                </div>
                <div className="testimonials-grid">
                    {testimonials.map((testimonial, index) => (
                        <div key={index} className="testimonial-card">
                            <div className="testimonial-header">
                                <img 
                                    src={testimonial.image} 
                                    alt={testimonial.name}
                                    onError={(e) => {
                                        e.target.onerror = null;
                                        e.target.src = 'https://via.placeholder.com/60?text=User';
                                    }}
                                />
                                <div>
                                    <h4>{testimonial.name}</h4>
                                    <p className="testimonial-location">{testimonial.location}</p>
                                    <p className="testimonial-date">{testimonial.date}</p>
                                </div>
                            </div>
                            <div className="testimonial-rating">
                                {[...Array(5)].map((_, i) => (
                                    <i 
                                        key={i} 
                                        className={`fas fa-star ${i < testimonial.rating ? 'filled' : ''}`}
                                        style={{ color: i < testimonial.rating ? '#ffc107' : '#e2e8f0' }}
                                    ></i>
                                ))}
                            </div>
                            <p className="testimonial-comment">"{testimonial.comment}"</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Newsletter Section */}
            <section className="newsletter-section">
                <div className="newsletter-container">
                    <div className="newsletter-content">
                        <h2>Get Travel Inspiration & Deals</h2>
                        <p>Subscribe to our newsletter and get exclusive offers, travel tips, and updates straight to your inbox.</p>
                        
                        {subscribed && (
                            <div className="success-message">
                                <i className="fas fa-check-circle"></i>
                                <p>Thank you for subscribing! Check your email for confirmation.</p>
                            </div>
                        )}
                        
                        {subscribeError && (
                            <div className="error-message">
                                <i className="fas fa-exclamation-circle"></i>
                                <p>{subscribeError}</p>
                            </div>
                        )}
                        
                        <form className="newsletter-form" onSubmit={handleSubscribe}>
                            <div className="form-group">
                                <input 
                                    type="email" 
                                    placeholder="Enter your email address" 
                                    className="newsletter-input"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    disabled={subscribing}
                                />
                                <button 
                                    type="submit" 
                                    className="newsletter-btn"
                                    disabled={subscribing}
                                >
                                    {subscribing ? (
                                        <>Subscribing <i className="fas fa-spinner fa-spin"></i></>
                                    ) : (
                                        <>Subscribe <i className="fas fa-paper-plane"></i></>
                                    )}
                                </button>
                            </div>
                            <div className="form-checkbox">
                                <input type="checkbox" id="privacy" required />
                                <label htmlFor="privacy">
                                    I agree to the <Link to="/privacy">privacy policy</Link> and <Link to="/terms">terms of service</Link>
                                </label>
                            </div>
                        </form>
                    </div>
                </div>
            </section>
        </>
    );
};

export default Home;
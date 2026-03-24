import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Camping = () => {
    const [sites, setSites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [locations, setLocations] = useState([]);
    const [activeTab, setActiveTab] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [sortBy, setSortBy] = useState('popular');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const [priceRange, setPriceRange] = useState([0, 10000]);
    const [selectedAmenities, setSelectedAmenities] = useState([]);

    // Debounce search term
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    // Fetch sites when dependencies change
    useEffect(() => {
        fetchSites();
    }, [activeTab, sortBy, debouncedSearchTerm, priceRange, selectedAmenities]);

    // Fetch locations on mount
    useEffect(() => {
        fetchLocations();
    }, []);

    const fetchSites = async () => {
        try {
            setLoading(true);
            const params = new URLSearchParams();
            
            if (debouncedSearchTerm && debouncedSearchTerm.trim() !== '') {
                params.append('search', debouncedSearchTerm.trim());
            }
            
            if (activeTab !== 'all') {
                params.append('category', activeTab);
            }

            if (sortBy === 'price_asc') {
                params.append('sort', 'price_asc');
            } else if (sortBy === 'price_desc') {
                params.append('sort', 'price_desc');
            } else if (sortBy === 'rating') {
                params.append('sort', 'rating');
            }
            
            params.append('min_price', priceRange[0]);
            params.append('max_price', priceRange[1]);
            
            const url = `https://www.redgotrips.com/backend/api/camping/sites${params.toString() ? `?${params.toString()}` : ''}`;
            const response = await axios.get(url);
            
            if (response.data.success && Array.isArray(response.data.data)) {
                let filteredSites = [...response.data.data];
                
                // Filter by amenities
                if (selectedAmenities.length > 0) {
                    filteredSites = filteredSites.filter(site => {
                        return selectedAmenities.every(amenity => site[amenity] === 1);
                    });
                }
                
                setSites(filteredSites);
            } else {
                setSites([]);
            }
        } catch (error) {
            console.error('Error fetching camping sites:', error);
            setSites([]);
        } finally {
            setLoading(false);
        }
    };

    const fetchLocations = async () => {
        try {
            const response = await axios.get('https://www.redgotrips.com/backend/api/camping/locations');
            if (response.data.success && Array.isArray(response.data.data)) {
                setLocations(response.data.data);
            }
        } catch (error) {
            console.error('Error fetching locations:', error);
        }
    };

    const getImageUrl = (imagePath) => {
        if (!imagePath) return '/images/camping-placeholder.jpg';
        if (imagePath.startsWith('http')) return imagePath;
        return `https://www.redgotrips.com/backend/uploads/camping/${imagePath}`;
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(price);
    };

    const tabs = [
        { id: 'all', label: 'All Campsites', icon: '🏕️' },
        { id: 'trending', label: 'Trending', icon: '🔥' },
        { id: 'featured', label: 'Featured', icon: '⭐' },
        { id: 'luxury', label: 'Luxury', icon: '✨' },
        { id: 'budget', label: 'Budget', icon: '💰' },
        { id: 'family', label: 'Family', icon: '👨‍👩‍👧‍👦' },
        { id: 'adventure', label: 'Adventure', icon: '⛰️' }
    ];

    const amenities = [
        { id: 'has_electricity', label: 'Electricity', icon: '⚡' },
        { id: 'has_water', label: 'Water Supply', icon: '💧' },
        { id: 'has_wifi', label: 'WiFi', icon: '📶' },
        { id: 'has_fire_pit', label: 'Fire Pit', icon: '🔥' },
        { id: 'pet_friendly', label: 'Pet Friendly', icon: '🐕' }
    ];

    const toggleAmenity = (amenityId) => {
        setSelectedAmenities(prev =>
            prev.includes(amenityId)
                ? prev.filter(a => a !== amenityId)
                : [...prev, amenityId]
        );
    };

    const resetFilters = () => {
        setSearchTerm('');
        setDebouncedSearchTerm('');
        setActiveTab('all');
        setSortBy('popular');
        setPriceRange([0, 10000]);
        setSelectedAmenities([]);
    };

    return (
        <div className="camping-modern">
            {/* Hero Section */}
            <div className="hero-modern">
                <div className="hero-bg"></div>
                <div className="hero-content">
                    <h1 className="hero-title">Find Your Perfect Camping Spot</h1>
                    <p className="hero-subtitle">Discover the most beautiful camping sites in Kashmir</p>
                    
                    {/* Search Bar */}
                    <div className="search-container">
                        <div className="search-box-modern">
                            <i className="fas fa-search"></i>
                            <input
                                type="text"
                                placeholder="Search by name, location..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                            <button className="search-btn-modern" onClick={() => setDebouncedSearchTerm(searchTerm)}>
                                Search
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="main-container">
                {/* Filter Toggle for Mobile */}
                <button className="filter-toggle" onClick={() => setShowFilters(!showFilters)}>
                    <i className="fas fa-sliders-h"></i> Filters
                </button>

                <div className="content-wrapper">
                    {/* Sidebar Filters */}
                 

                    {/* Main Content Area */}
                    <main className="main-content">
                        {/* Tabs and Sort */}
                        <div className="top-bar">
                            <div className="tabs-modern">
                                {tabs.map(tab => (
                                    <button
                                        key={tab.id}
                                        className={`tab ${activeTab === tab.id ? 'active' : ''}`}
                                        onClick={() => setActiveTab(tab.id)}
                                    >
                                        <span className="tab-icon">{tab.icon}</span>
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            <div className="sort-section">
                                <select 
                                    value={sortBy} 
                                    onChange={(e) => setSortBy(e.target.value)}
                                    className="sort-select-modern"
                                >
                                    <option value="popular">Most Popular</option>
                                    <option value="price_asc">Price: Low to High</option>
                                    <option value="price_desc">Price: High to Low</option>
                                    <option value="rating">Highest Rated</option>
                                </select>
                            </div>
                        </div>

                        {/* Results Count */}
                        <div className="results-header">
                            <h3 className="results-count">
                                {sites.length} {sites.length === 1 ? 'campsite found' : 'campsites found'}
                            </h3>
                            {debouncedSearchTerm && (
                                <p className="search-term">Search results for: "{debouncedSearchTerm}"</p>
                            )}
                        </div>

                        {/* Campsites Grid */}
                        {loading ? (
                            <div className="skeleton-grid">
                                {[...Array(6)].map((_, i) => (
                                    <div key={i} className="skeleton-card">
                                        <div className="skeleton-image"></div>
                                        <div className="skeleton-info">
                                            <div className="skeleton-title"></div>
                                            <div className="skeleton-location"></div>
                                            <div className="skeleton-price"></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : sites.length > 0 ? (
                            <div className="campsites-grid">
                                {sites.map(site => (
                                    <Link to={`/camping/${site.slug || site.id}`} key={site.id} className="campsite-card">
                                        <div className="card-image-wrapper">
                                            <img 
                                                src={getImageUrl(site.image)} 
                                                alt={site.name}
                                                onError={(e) => {
                                                    e.target.src = '/images/camping-placeholder.jpg';
                                                }}
                                            />
                                            {site.discount_price && (
                                                <span className="discount-tag">
                                                    {Math.round((1 - site.discount_price / site.price_per_night) * 100)}% OFF
                                                </span>
                                            )}
                                            <div className="type-tag">{site.site_type}</div>
                                        </div>
                                        
                                        <div className="card-info">
                                            <h3 className="campsite-name">{site.name}</h3>
                                            <div className="location-info">
                                                <i className="fas fa-map-marker-alt"></i>
                                                <span>{site.location_name}</span>
                                            </div>
                                            
                                            <div className="rating-info">
                                                <div className="stars">
                                                    {[...Array(5)].map((_, i) => (
                                                        <i key={i} className={`fas fa-star ${i < Math.floor(site.rating || 0) ? 'filled' : ''}`}></i>
                                                    ))}
                                                </div>
                                                <span className="review-count">({site.reviews || 0} reviews)</span>
                                            </div>
                                            
                                            <div className="features">
                                                <span className="feature">
                                                    <i className="fas fa-users"></i> {site.capacity} guests
                                                </span>
                                                {site.bed_type && (
                                                    <span className="feature">
                                                        <i className="fas fa-bed"></i> {site.bed_type}
                                                    </span>
                                                )}
                                            </div>
                                            
                                            <div className="price-section">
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
                                            
                                            <div className="book-btn-modern">
                                                View Details <i className="fas fa-arrow-right"></i>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        ) : (
                            <div className="no-results-modern">
                                <div className="no-results-icon">🏕️</div>
                                <h3>No campsites found</h3>
                                <p>Try adjusting your filters or search term</p>
                                <button onClick={resetFilters} className="reset-btn-modern">Reset Filters</button>
                            </div>
                        )}
                    </main>
                </div>
            </div>
        </div>
    );
};

export default Camping;
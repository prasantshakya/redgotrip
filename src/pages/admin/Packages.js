import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import axios from 'axios';

const AdminPackages = () => {
    const [packages, setPackages] = useState([]);
    const [filteredPackages, setFilteredPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedPackage, setSelectedPackage] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [activeTab, setActiveTab] = useState('basic');
    
    // Search and filter states
    const [searchTerm, setSearchTerm] = useState('');
    const [typeFilter, setTypeFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all');
    const [showFilters, setShowFilters] = useState(false);
    
    // Form state
    const [formData, setFormData] = useState({
        title: '',
        duration: '',
        destinations: '',
        price: '',
        original_price: '',
        discount: '',
        rating: 0,
        reviews: 0,
        trending: false,
        type: 'featured',
        status: 'active',
        highlights: [],
        inclusions: [],
        exclusions: [],
        itinerary: [],
        stay_plan: []
    });

    // Input states for dynamic fields
    const [highlightInput, setHighlightInput] = useState('');
    const [inclusionInput, setInclusionInput] = useState('');
    const [exclusionInput, setExclusionInput] = useState('');
    
    // Itinerary form
    const [itineraryForm, setItineraryForm] = useState({
        day_number: '',
        title: '',
        description: '',
        meals: '',
        activities: ''
    });

    // Stay Plan form
    const [stayPlanForm, setStayPlanForm] = useState({
        day_number: '',
        location: '',
        stay_type: 'hotel',
        property_name: '',
        room_type: '',
        amenities: '',
        description: ''
    });

    // Image upload
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [previewUrls, setPreviewUrls] = useState([]);

    useEffect(() => {
        fetchPackages();
    }, []);

    // Filter packages function
    const filterPackages = useCallback(() => {
        let filtered = [...packages];

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(pkg => 
                pkg.title?.toLowerCase().includes(term) ||
                pkg.destinations?.toLowerCase().includes(term)
            );
        }

        if (typeFilter !== 'all') {
            filtered = filtered.filter(pkg => pkg.type === typeFilter);
        }

        if (statusFilter !== 'all') {
            filtered = filtered.filter(pkg => pkg.status === statusFilter);
        }

        setFilteredPackages(filtered);
    }, [packages, searchTerm, typeFilter, statusFilter]);

    useEffect(() => {
        filterPackages();
    }, [filterPackages]);

    // Fetch all packages
    const fetchPackages = async () => {
        try {
            setLoading(true);
            const response = await axios.get('https://www.redgotrips.com/backend/api/packages');
            console.log('📦 Fetched packages:', response.data);
            
            // Fetch detailed data for each package
            const packagesWithDetails = await Promise.all(
                response.data.map(async (pkg) => {
                    try {
                        const detailsResponse = await axios.get(`https://www.redgotrips.com/backend/api/packages/${pkg.id}`);
                        return detailsResponse.data;
                    } catch (error) {
                        console.error(`Error fetching details for package ${pkg.id}:`, error);
                        return pkg;
                    }
                })
            );
            
            setPackages(packagesWithDetails);
            setFilteredPackages(packagesWithDetails);
        } catch (error) {
            console.error('Error fetching packages:', error);
            alert('Failed to fetch packages');
        } finally {
            setLoading(false);
        }
    };

    const packageTypes = [
        { value: 'all', label: 'All Types' },
        { value: 'featured', label: 'Featured' },
        { value: 'popular', label: 'Popular' },
        { value: 'premium', label: 'Premium' },
        { value: 'family', label: 'Family' },
        { value: 'honeymoon', label: 'Honeymoon' },
        { value: 'adventure', label: 'Adventure' },
        { value: 'luxury', label: 'Luxury' },
        { value: 'budget', label: 'Budget' }
    ];

    const stayTypes = [
        { value: 'hotel', label: 'Hotel' },
        { value: 'houseboat', label: 'Houseboat' },
        { value: 'resort', label: 'Resort' },
        { value: 'camp', label: 'Camp' },
        { value: 'homestay', label: 'Homestay' }
    ];

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({
            ...formData,
            [name]: type === 'checkbox' ? checked : value
        });
    };

    // Highlights handlers
    const addHighlight = () => {
        if (highlightInput.trim()) {
            setFormData({
                ...formData,
                highlights: [...formData.highlights, highlightInput.trim()]
            });
            setHighlightInput('');
        }
    };

    const removeHighlight = (index) => {
        const newHighlights = formData.highlights.filter((_, i) => i !== index);
        setFormData({
            ...formData,
            highlights: newHighlights
        });
    };

    // Inclusions handlers
    const addInclusion = () => {
        if (inclusionInput.trim()) {
            setFormData({
                ...formData,
                inclusions: [...formData.inclusions, inclusionInput.trim()]
            });
            setInclusionInput('');
        }
    };

    const removeInclusion = (index) => {
        const newInclusions = formData.inclusions.filter((_, i) => i !== index);
        setFormData({
            ...formData,
            inclusions: newInclusions
        });
    };

    // Exclusions handlers
    const addExclusion = () => {
        if (exclusionInput.trim()) {
            setFormData({
                ...formData,
                exclusions: [...formData.exclusions, exclusionInput.trim()]
            });
            setExclusionInput('');
        }
    };

    const removeExclusion = (index) => {
        const newExclusions = formData.exclusions.filter((_, i) => i !== index);
        setFormData({
            ...formData,
            exclusions: newExclusions
        });
    };

    // Itinerary handlers
    const handleItineraryChange = (e) => {
        const { name, value } = e.target;
        setItineraryForm({
            ...itineraryForm,
            [name]: value
        });
    };

    const addItinerary = () => {
        if (!itineraryForm.day_number || !itineraryForm.title || !itineraryForm.description) {
            alert('Please fill in day number, title and description');
            return;
        }

        const dayNumber = parseInt(itineraryForm.day_number, 10);
        
        if (isNaN(dayNumber) || dayNumber < 1) {
            alert('Please enter a valid day number (positive integer)');
            return;
        }

        const newItinerary = {
            day_number: dayNumber,
            title: itineraryForm.title.trim(),
            description: itineraryForm.description.trim(),
            meals: itineraryForm.meals || '',
            activities: itineraryForm.activities || ''
        };

        setFormData({
            ...formData,
            itinerary: [...formData.itinerary, newItinerary]
        });

        setItineraryForm({
            day_number: '',
            title: '',
            description: '',
            meals: '',
            activities: ''
        });
    };

    const removeItinerary = (index) => {
        const newItinerary = formData.itinerary.filter((_, i) => i !== index);
        setFormData({
            ...formData,
            itinerary: newItinerary
        });
    };

    // Stay Plan handlers
    const handleStayPlanChange = (e) => {
        const { name, value } = e.target;
        setStayPlanForm({
            ...stayPlanForm,
            [name]: value
        });
    };

    const addStayPlan = () => {
        if (!stayPlanForm.day_number || !stayPlanForm.location || !stayPlanForm.property_name) {
            alert('Please fill in day number, location and property name');
            return;
        }

        const dayNumber = parseInt(stayPlanForm.day_number, 10);
        
        if (isNaN(dayNumber) || dayNumber < 1) {
            alert('Please enter a valid day number (positive integer)');
            return;
        }

        const newStay = {
            day_number: dayNumber,
            location: stayPlanForm.location.trim(),
            stay_type: stayPlanForm.stay_type,
            property_name: stayPlanForm.property_name.trim(),
            room_type: stayPlanForm.room_type || '',
            amenities: stayPlanForm.amenities || '',
            description: stayPlanForm.description || ''
        };

        setFormData({
            ...formData,
            stay_plan: [...(formData.stay_plan || []), newStay]
        });

        setStayPlanForm({
            day_number: '',
            location: '',
            stay_type: 'hotel',
            property_name: '',
            room_type: '',
            amenities: '',
            description: ''
        });
    };

    const removeStayPlan = (index) => {
        const newStayPlan = formData.stay_plan.filter((_, i) => i !== index);
        setFormData({
            ...formData,
            stay_plan: newStayPlan
        });
    };

    // Image handlers
    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        
        const validFiles = files.filter(file => file.size <= 10 * 1024 * 1024);
        if (validFiles.length !== files.length) {
            alert('Some files exceed 10MB limit and were skipped');
        }
        
        setSelectedFiles(validFiles);
        const urls = validFiles.map(file => URL.createObjectURL(file));
        setPreviewUrls(urls);
    };

    // Form submission
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!formData.title || !formData.duration || !formData.destinations || !formData.price) {
            alert('Please fill in all required fields');
            return;
        }

        setUploading(true);
        
        const formDataToSend = new FormData();
        
        Object.keys(formData).forEach(key => {
            if (key === 'itinerary' || key === 'highlights' || key === 'inclusions' || key === 'exclusions' || key === 'stay_plan') {
                formDataToSend.append(key, JSON.stringify(formData[key]));
            } else if (key === 'trending') {
                formDataToSend.append(key, formData[key] ? 'true' : 'false');
            } else {
                formDataToSend.append(key, formData[key]);
            }
        });

        if (selectedFiles.length > 0) {
            selectedFiles.forEach(file => {
                formDataToSend.append('images', file);
            });
        }

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                alert('Please login again');
                window.location.href = '/admin/login';
                return;
            }

            const url = selectedPackage 
                ? `https://www.redgotrips.com/backend/api/packages/${selectedPackage.id}`
                : 'https://www.redgotrips.com/backend/api/packages';
            
            const method = selectedPackage ? 'put' : 'post';

            console.log(`🚀 Sending ${method.toUpperCase()} request to:`, url);
            
            const response = await axios({ // eslint-disable-line no-unused-vars
                method,
                url,
                data: formDataToSend,
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'x-auth-token': token
                }
            });

            alert(`Package ${selectedPackage ? 'updated' : 'created'} successfully!`);
            setShowModal(false);
            resetForm();
            fetchPackages();
        } catch (error) {
            console.error('❌ Error saving package:', error);
            
            if (error.response?.status === 401) {
                alert('Session expired. Please login again.');
                localStorage.removeItem('token');
                window.location.href = '/admin/login';
            } else {
                alert(error.response?.data?.message || 'Failed to save package');
            }
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this package?')) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`https://www.redgotrips.com/backend/api/packages/${id}`, {
                headers: { 'x-auth-token': token }
            });
            alert('Package deleted successfully!');
            fetchPackages();
        } catch (error) {
            console.error('Error deleting package:', error);
            alert('Failed to delete package');
        }
    };

    const resetForm = () => {
        setFormData({
            title: '',
            duration: '',
            destinations: '',
            price: '',
            original_price: '',
            discount: '',
            rating: 0,
            reviews: 0,
            trending: false,
            type: 'featured',
            status: 'active',
            highlights: [],
            inclusions: [],
            exclusions: [],
            itinerary: [],
            stay_plan: []
        });
        setSelectedFiles([]);
        setPreviewUrls([]);
        setSelectedPackage(null);
        setActiveTab('basic');
        setHighlightInput('');
        setInclusionInput('');
        setExclusionInput('');
        setItineraryForm({
            day_number: '',
            title: '',
            description: '',
            meals: '',
            activities: ''
        });
        setStayPlanForm({
            day_number: '',
            location: '',
            stay_type: 'hotel',
            property_name: '',
            room_type: '',
            amenities: '',
            description: ''
        });
    };

    // ✅ FIXED: openEditModal with proper stay_plan handling
    const openEditModal = (pkg) => {
        console.log('========== EDIT MODAL OPENED ==========');
        console.log('📦 Package ID:', pkg?.id);
        console.log('📦 Package Title:', pkg?.title);
        console.log('📋 Itinerary from API:', pkg?.itinerary);
        console.log('🏨 Stay Plan from API:', pkg?.stay_plan);
        console.log('📋 Itinerary length:', pkg?.itinerary?.length);
        console.log('🏨 Stay Plan length:', pkg?.stay_plan?.length);
        console.log('=====================================');
        
        // Process itinerary - ensure it's an array
        const itinerary = Array.isArray(pkg?.itinerary) ? pkg.itinerary : [];
        
        // Process stay plan - ensure it's an array
        const stayPlan = Array.isArray(pkg?.stay_plan) ? pkg.stay_plan : [];
        
        console.log('✅ Processed itinerary:', itinerary);
        console.log('✅ Processed stay plan:', stayPlan);

        setSelectedPackage(pkg);
        setFormData({
            title: pkg.title || '',
            duration: pkg.duration || '',
            destinations: pkg.destinations || '',
            price: pkg.price || '',
            original_price: pkg.original_price || '',
            discount: pkg.discount || '',
            rating: pkg.rating || 0,
            reviews: pkg.reviews || 0,
            trending: pkg.trending || false,
            type: pkg.type || 'featured',
            status: pkg.status || 'active',
            highlights: pkg.highlights || [],
            inclusions: pkg.inclusions || [],
            exclusions: pkg.exclusions || [],
            itinerary: itinerary,
            stay_plan: stayPlan
        });
        
        setShowModal(true);
    };

    const clearFilters = () => {
        setSearchTerm('');
        setTypeFilter('all');
        setStatusFilter('all');
    };

    const getImageUrl = (imagePath) => {
        if (!imagePath) return 'https://via.placeholder.com/50';
        if (imagePath.startsWith('http')) return imagePath;
        return `https://www.redgotrips.com/backend/uploads/${imagePath}`;
    };

    return (
        <div className="admin-layout">
            <AdminSidebar />
            <div className="admin-main">
                <AdminHeader 
                    title="Manage Packages" 
                    subtitle="Add, edit, or remove tour packages"
                    onAdd={() => {
                        resetForm();
                        setShowModal(true);
                    }}
                />

                {/* Search and Filter Section */}
                <div className="filters-card">
                    <div className="filters-header">
                        <h3>
                            <i className="fas fa-search"></i>
                            Search & Filter Packages
                        </h3>
                        <button 
                            className="toggle-filters"
                            onClick={() => setShowFilters(!showFilters)}
                        >
                            {showFilters ? 'Hide Filters' : 'Show Filters'}
                        </button>
                    </div>

                    {showFilters && (
                        <div className="filters-body">
                            <div className="filters-grid">
                                <div className="filter-group">
                                    <label>Search</label>
                                    <input
                                        type="text"
                                        placeholder="Search by title or destinations..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                                <div className="filter-group">
                                    <label>Package Type</label>
                                    <select
                                        value={typeFilter}
                                        onChange={(e) => setTypeFilter(e.target.value)}
                                    >
                                        {packageTypes.map(type => (
                                            <option key={type.value} value={type.value}>
                                                {type.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div className="filter-group">
                                    <label>Status</label>
                                    <select
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                    >
                                        <option value="all">All Status</option>
                                        <option value="active">Active</option>
                                        <option value="inactive">Inactive</option>
                                    </select>
                                </div>
                                <div className="filter-actions">
                                    <button className="reset-btn" onClick={clearFilters}>
                                        <i className="fas fa-undo-alt"></i> Clear
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Results Summary */}
                <div className="results-summary">
                    <div className="results-info">
                        <i className="fas fa-box"></i>
                        <span>
                            Showing <strong>{filteredPackages.length}</strong> of <strong>{packages.length}</strong> packages
                        </span>
                    </div>
                </div>

                {/* Packages Table */}
                <div className="admin-content">
                    {loading ? (
                        <div className="loading-state">
                            <div className="spinner"></div>
                            <p>Loading packages...</p>
                        </div>
                    ) : (
                        <div className="table-container">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Image</th>
                                        <th>Title</th>
                                        <th>Duration</th>
                                        <th>Price</th>
                                        <th>Type</th>
                                        <th>Rating</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredPackages.length > 0 ? (
                                        filteredPackages.map(pkg => (
                                            <tr key={pkg.id}>
                                                <td>
                                                    <img 
                                                        src={getImageUrl(pkg.image)} 
                                                        alt={pkg.title}
                                                        className="table-thumbnail"
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            e.target.src = 'https://via.placeholder.com/50';
                                                        }}
                                                    />
                                                </td>
                                                <td>
                                                    <strong>{pkg.title}</strong>
                                                    <br />
                                                    <small>{pkg.destinations}</small>
                                                </td>
                                                <td>{pkg.duration}</td>
                                                <td>₹{pkg.price?.toLocaleString()}</td>
                                                <td>
                                                    <span className="type-badge">{pkg.type}</span>
                                                </td>
                                                <td>
                                                    <span className="rating-badge">
                                                        <i className="fas fa-star"></i> {pkg.rating}
                                                    </span>
                                                </td>
                                                <td>
                                                    <span className={`status-badge ${pkg.status}`}>
                                                        {pkg.status}
                                                    </span>
                                                </td>
                                                <td className="actions">
                                                    <button 
                                                        className="action-btn edit"
                                                        onClick={() => openEditModal(pkg)}
                                                        title="Edit"
                                                    >
                                                        <i className="fas fa-edit"></i>
                                                    </button>
                                                    <button 
                                                        className="action-btn delete"
                                                        onClick={() => handleDelete(pkg.id)}
                                                        title="Delete"
                                                    >
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                    <Link 
                                                        to={`/package/${pkg.id}`} 
                                                        className="action-btn view"
                                                        target="_blank"
                                                        title="View"
                                                    >
                                                        <i className="fas fa-eye"></i>
                                                    </Link>
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan="8" className="no-data">
                                                No packages found
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>

            {/* Add/Edit Modal */}
            {showModal && (
                <div className="modal-overlay" onClick={() => setShowModal(false)}>
                    <div className="modal-content large" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{selectedPackage ? 'Edit Package' : 'Add New Package'}</h2>
                            <button className="close-btn" onClick={() => setShowModal(false)}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>

                        {/* Tab Navigation */}
                        <div className="modal-tabs">
                            <button 
                                className={`tab-btn ${activeTab === 'basic' ? 'active' : ''}`}
                                onClick={() => setActiveTab('basic')}
                            >
                                <i className="fas fa-info-circle"></i> Basic Info
                            </button>
                            <button 
                                className={`tab-btn ${activeTab === 'highlights' ? 'active' : ''}`}
                                onClick={() => setActiveTab('highlights')}
                            >
                                <i className="fas fa-star"></i> Highlights
                            </button>
                            <button 
                                className={`tab-btn ${activeTab === 'inclusions' ? 'active' : ''}`}
                                onClick={() => setActiveTab('inclusions')}
                            >
                                <i className="fas fa-check-circle"></i> Inclusions
                            </button>
                            <button 
                                className={`tab-btn ${activeTab === 'itinerary' ? 'active' : ''}`}
                                onClick={() => setActiveTab('itinerary')}
                            >
                                <i className="fas fa-map-signals"></i> Itinerary
                            </button>
                            <button 
                                className={`tab-btn ${activeTab === 'stay' ? 'active' : ''}`}
                                onClick={() => setActiveTab('stay')}
                            >
                                <i className="fas fa-hotel"></i> Stay Plan
                            </button>
                            <button 
                                className={`tab-btn ${activeTab === 'images' ? 'active' : ''}`}
                                onClick={() => setActiveTab('images')}
                            >
                                <i className="fas fa-images"></i> Images
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="modal-form">
                            {/* Basic Info Tab */}
                            {activeTab === 'basic' && (
                                <div className="tab-pane">
                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Package Title *</label>
                                            <input
                                                type="text"
                                                name="title"
                                                value={formData.title}
                                                onChange={handleInputChange}
                                                required
                                                placeholder="e.g., Kashmir 5 Nights 6 Days"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Duration *</label>
                                            <input
                                                type="text"
                                                name="duration"
                                                value={formData.duration}
                                                onChange={handleInputChange}
                                                required
                                                placeholder="e.g., 5N/6D"
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label>Destinations *</label>
                                        <input
                                            type="text"
                                            name="destinations"
                                            value={formData.destinations}
                                            onChange={handleInputChange}
                                            required
                                            placeholder="e.g., Srinagar - Gulmarg - Pahalgam"
                                        />
                                    </div>

                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Price (₹) *</label>
                                            <input
                                                type="number"
                                                name="price"
                                                value={formData.price}
                                                onChange={handleInputChange}
                                                required
                                                placeholder="24999"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Original Price (₹)</label>
                                            <input
                                                type="number"
                                                name="original_price"
                                                value={formData.original_price}
                                                onChange={handleInputChange}
                                                placeholder="29999"
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Discount (%)</label>
                                            <input
                                                type="text"
                                                name="discount"
                                                value={formData.discount}
                                                onChange={handleInputChange}
                                                placeholder="17%"
                                            />
                                        </div>
                                    </div>

                                    <div className="form-row">
                                        <div className="form-group">
                                            <label>Package Type</label>
                                            <select
                                                name="type"
                                                value={formData.type}
                                                onChange={handleInputChange}
                                            >
                                                {packageTypes.slice(1).map(type => (
                                                    <option key={type.value} value={type.value}>
                                                        {type.label}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                        <div className="form-group">
                                            <label>Rating</label>
                                            <input
                                                type="number"
                                                step="0.1"
                                                min="0"
                                                max="5"
                                                name="rating"
                                                value={formData.rating}
                                                onChange={handleInputChange}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Reviews Count</label>
                                            <input
                                                type="number"
                                                name="reviews"
                                                value={formData.reviews}
                                                onChange={handleInputChange}
                                            />
                                        </div>
                                    </div>

                                    <div className="form-row">
                                        <div className="form-group checkbox">
                                            <label>
                                                <input
                                                    type="checkbox"
                                                    name="trending"
                                                    checked={formData.trending}
                                                    onChange={handleInputChange}
                                                />
                                                Mark as Trending
                                            </label>
                                        </div>
                                        <div className="form-group">
                                            <label>Status</label>
                                            <select
                                                name="status"
                                                value={formData.status}
                                                onChange={handleInputChange}
                                            >
                                                <option value="active">Active</option>
                                                <option value="inactive">Inactive</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Highlights Tab */}
                            {activeTab === 'highlights' && (
                                <div className="tab-pane">
                                    <div className="form-group">
                                        <label>Package Highlights</label>
                                        <div className="input-group">
                                            <input
                                                type="text"
                                                value={highlightInput}
                                                onChange={(e) => setHighlightInput(e.target.value)}
                                                placeholder="Add a highlight"
                                            />
                                            <button type="button" onClick={addHighlight} className="add-btn">
                                                Add
                                            </button>
                                        </div>
                                        <div className="tags-list">
                                            {formData.highlights.map((item, index) => (
                                                <span key={index} className="tag">
                                                    {item}
                                                    <i className="fas fa-times" onClick={() => removeHighlight(index)}></i>
                                                </span>
                                            ))}
                                            {formData.highlights.length === 0 && (
                                                <p className="empty-message">No highlights added yet</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Inclusions Tab */}
                            {activeTab === 'inclusions' && (
                                <div className="tab-pane">
                                    <div className="form-group">
                                        <label>Inclusions</label>
                                        <div className="input-group">
                                            <input
                                                type="text"
                                                value={inclusionInput}
                                                onChange={(e) => setInclusionInput(e.target.value)}
                                                placeholder="Add an inclusion"
                                            />
                                            <button type="button" onClick={addInclusion} className="add-btn">
                                                Add
                                            </button>
                                        </div>
                                        <div className="tags-list">
                                            {formData.inclusions.map((item, index) => (
                                                <span key={index} className="tag">
                                                    {item}
                                                    <i className="fas fa-times" onClick={() => removeInclusion(index)}></i>
                                                </span>
                                            ))}
                                            {formData.inclusions.length === 0 && (
                                                <p className="empty-message">No inclusions added yet</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label>Exclusions</label>
                                        <div className="input-group">
                                            <input
                                                type="text"
                                                value={exclusionInput}
                                                onChange={(e) => setExclusionInput(e.target.value)}
                                                placeholder="Add an exclusion"
                                            />
                                            <button type="button" onClick={addExclusion} className="add-btn">
                                                Add
                                            </button>
                                        </div>
                                        <div className="tags-list">
                                            {formData.exclusions.map((item, index) => (
                                                <span key={index} className="tag">
                                                    {item}
                                                    <i className="fas fa-times" onClick={() => removeExclusion(index)}></i>
                                                </span>
                                            ))}
                                            {formData.exclusions.length === 0 && (
                                                <p className="empty-message">No exclusions added yet</p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Itinerary Tab */}
                            {activeTab === 'itinerary' && (
                                <div className="tab-pane">
                                    <div className="itinerary-form">
                                        <h3>Add Day to Itinerary</h3>
                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Day Number *</label>
                                                <input
                                                    type="number"
                                                    name="day_number"
                                                    value={itineraryForm.day_number}
                                                    onChange={handleItineraryChange}
                                                    placeholder="1"
                                                    min="1"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Day Title *</label>
                                                <input
                                                    type="text"
                                                    name="title"
                                                    value={itineraryForm.title}
                                                    onChange={handleItineraryChange}
                                                    placeholder="e.g., Arrival in Srinagar"
                                                />
                                            </div>
                                        </div>
                                        <div className="form-group">
                                            <label>Description *</label>
                                            <textarea
                                                name="description"
                                                value={itineraryForm.description}
                                                onChange={handleItineraryChange}
                                                rows="3"
                                                placeholder="Day description..."
                                            ></textarea>
                                        </div>
                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Meals (comma separated)</label>
                                                <input
                                                    type="text"
                                                    name="meals"
                                                    value={itineraryForm.meals}
                                                    onChange={handleItineraryChange}
                                                    placeholder="Breakfast,Dinner"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Activities (comma separated)</label>
                                                <input
                                                    type="text"
                                                    name="activities"
                                                    value={itineraryForm.activities}
                                                    onChange={handleItineraryChange}
                                                    placeholder="Sightseeing,Shikara ride"
                                                />
                                            </div>
                                        </div>
                                        <button 
                                            type="button" 
                                            onClick={addItinerary} 
                                            className="add-btn"
                                        >
                                            Add to Itinerary
                                        </button>
                                    </div>

                                    <div className="itinerary-list">
                                        <h3>Itinerary Days ({formData.itinerary.length})</h3>
                                        {formData.itinerary.length > 0 ? (
                                            <div className="itinerary-items">
                                                {formData.itinerary.map((day, index) => (
                                                    <div key={index} className="itinerary-item-card">
                                                        <div className="itinerary-item-header">
                                                            <span className="day-badge">Day {day.day_number}</span>
                                                            <button 
                                                                type="button"
                                                                className="remove-btn-small"
                                                                onClick={() => removeItinerary(index)}
                                                            >
                                                                <i className="fas fa-times"></i>
                                                            </button>
                                                        </div>
                                                        <h4 className="itinerary-item-title">{day.title}</h4>
                                                        <p className="itinerary-item-description">{day.description}</p>
                                                        {(day.meals || day.activities) && (
                                                            <div className="itinerary-item-meta">
                                                                {day.meals && (
                                                                    <span className="meta-tag meals-tag">
                                                                        <i className="fas fa-utensils"></i> {day.meals}
                                                                    </span>
                                                                )}
                                                                {day.activities && (
                                                                    <span className="meta-tag activities-tag">
                                                                        <i className="fas fa-hiking"></i> {day.activities}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="empty-message">No itinerary days added yet</p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* ✅ COMPLETE Stay Plan Tab */}
                            {activeTab === 'stay' && (
                                <div className="tab-pane">
                                    <div className="stay-plan-form">
                                        <h3>Add Accommodation</h3>
                                        
                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Day Number *</label>
                                                <input
                                                    type="number"
                                                    name="day_number"
                                                    value={stayPlanForm.day_number}
                                                    onChange={handleStayPlanChange}
                                                    placeholder="1"
                                                    min="1"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Location *</label>
                                                <input
                                                    type="text"
                                                    name="location"
                                                    value={stayPlanForm.location}
                                                    onChange={handleStayPlanChange}
                                                    placeholder="e.g., Srinagar, Gulmarg"
                                                />
                                            </div>
                                        </div>

                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Stay Type *</label>
                                                <select
                                                    name="stay_type"
                                                    value={stayPlanForm.stay_type}
                                                    onChange={handleStayPlanChange}
                                                >
                                                    {stayTypes.map(type => (
                                                        <option key={type.value} value={type.value}>
                                                            {type.label}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="form-group">
                                                <label>Property Name *</label>
                                                <input
                                                    type="text"
                                                    name="property_name"
                                                    value={stayPlanForm.property_name}
                                                    onChange={handleStayPlanChange}
                                                    placeholder="e.g., Grand Palace"
                                                />
                                            </div>
                                        </div>

                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Room Type</label>
                                                <input
                                                    type="text"
                                                    name="room_type"
                                                    value={stayPlanForm.room_type}
                                                    onChange={handleStayPlanChange}
                                                    placeholder="e.g., Deluxe Room, Suite"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Amenities (comma separated)</label>
                                                <input
                                                    type="text"
                                                    name="amenities"
                                                    value={stayPlanForm.amenities}
                                                    onChange={handleStayPlanChange}
                                                    placeholder="WiFi, Breakfast, AC, TV"
                                                />
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <label>Description (Optional)</label>
                                            <textarea
                                                name="description"
                                                value={stayPlanForm.description}
                                                onChange={handleStayPlanChange}
                                                rows="2"
                                                placeholder="Any special notes about the stay..."
                                            ></textarea>
                                        </div>

                                        <button 
                                            type="button" 
                                            onClick={addStayPlan} 
                                            className="add-btn"
                                        >
                                            Add to Stay Plan
                                        </button>
                                    </div>

                                    {/* Stay Plan List */}
                                    <div className="stay-plan-list">
                                        <h3>Accommodation Plan ({formData.stay_plan?.length || 0})</h3>
                                        {formData.stay_plan && formData.stay_plan.length > 0 ? (
                                            <div className="stay-items">
                                                {formData.stay_plan.map((stay, index) => (
                                                    <div key={index} className="stay-item-card">
                                                        <div className="stay-item-header">
                                                            <span className="day-badge">Day {stay.day_number}</span>
                                                            <span className="stay-type-badge">{stay.stay_type}</span>
                                                            <button 
                                                                type="button"
                                                                className="remove-btn-small"
                                                                onClick={() => removeStayPlan(index)}
                                                            >
                                                                <i className="fas fa-times"></i>
                                                            </button>
                                                        </div>
                                                        <h4 className="stay-property-name">{stay.property_name}</h4>
                                                        <p className="stay-location">
                                                            <i className="fas fa-map-marker-alt"></i> {stay.location}
                                                        </p>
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
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="empty-message">No accommodation added yet</p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Images Tab */}
                            {activeTab === 'images' && (
                                <div className="tab-pane">
                                    <div className="form-group">
                                        <label>Package Images</label>
                                        <input
                                            type="file"
                                            multiple
                                            accept="image/*"
                                            onChange={handleFileChange}
                                        />
                                        {previewUrls.length > 0 && (
                                            <div className="image-previews">
                                                {previewUrls.map((url, index) => (
                                                    <img key={index} src={url} alt="Preview" className="preview" />
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div className="modal-actions">
                                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="submit-btn" disabled={uploading}>
                                    {uploading ? 'Saving...' : (selectedPackage ? 'Update Package' : 'Create Package')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminPackages;
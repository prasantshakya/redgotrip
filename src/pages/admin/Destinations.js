import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminHeader from '../../components/admin/AdminHeader';
import { destinationAPI } from '../../services/api';
import axios from 'axios';

const AdminDestinations = () => {
    const [destinations, setDestinations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [selectedDest, setSelectedDest] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        region: 'srinagar',
        title: '',
        description: '',
        long_description: '',
        best_time: '',
        ideal_duration: '',
        altitude: '',
        rating: 0,
        reviews: 0,
        status: 'active',
        highlights: [],
        activities: []
    });
    const [highlightInput, setHighlightInput] = useState('');
    const [activityInput, setActivityInput] = useState('');
    const [selectedFiles, setSelectedFiles] = useState([]);
    const [previewUrls, setPreviewUrls] = useState([]);

    useEffect(() => {
        fetchDestinations();
    }, []);

    const fetchDestinations = async () => {
        try {
            setLoading(true);
            const response = await destinationAPI.getAllDestinations();
            setDestinations(response.data);
        } catch (error) {
            console.error('Error fetching destinations:', error);
            alert('Failed to fetch destinations');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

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

    const addActivity = () => {
        if (activityInput.trim()) {
            setFormData({
                ...formData,
                activities: [...formData.activities, activityInput.trim()]
            });
            setActivityInput('');
        }
    };

    const removeActivity = (index) => {
        const newActivities = formData.activities.filter((_, i) => i !== index);
        setFormData({
            ...formData,
            activities: newActivities
        });
    };

    const handleFileChange = (e) => {
        const files = Array.from(e.target.files);
        console.log('Selected files:', files.map(f => f.name));
        
        // Validate file types
        const validFiles = files.filter(file => {
            const isValid = file.type.startsWith('image/');
            if (!isValid) {
                alert(`${file.name} is not an image file`);
            }
            return isValid;
        });

        // Validate file size (10MB max)
        const sizeValidFiles = validFiles.filter(file => {
            const isValid = file.size <= 10 * 1024 * 1024;
            if (!isValid) {
                alert(`${file.name} is too large. Max size 10MB`);
            }
            return isValid;
        });

        setSelectedFiles(sizeValidFiles);

        // Create preview URLs
        const urls = sizeValidFiles.map(file => URL.createObjectURL(file));
        setPreviewUrls(urls);
        
        console.log(`✅ Selected ${sizeValidFiles.length} valid files`);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Validate required fields
        if (!formData.name || !formData.region || !formData.description) {
            alert('Please fill in all required fields');
            return;
        }

        setUploading(true);
        
        const formDataToSend = new FormData();
        
        // Append all form fields
        Object.keys(formData).forEach(key => {
            if (key === 'highlights' || key === 'activities') {
                formDataToSend.append(key, JSON.stringify(formData[key]));
                console.log(`Appending ${key}:`, formData[key]);
            } else {
                formDataToSend.append(key, formData[key]);
                console.log(`Appending ${key}:`, formData[key]);
            }
        });

        // Append images
        if (selectedFiles.length > 0) {
            selectedFiles.forEach((file, index) => {
                formDataToSend.append('images', file);
                console.log(`Appending image ${index + 1}:`, file.name, file.type, file.size);
            });
        } else {
            console.log('No images selected');
        }

        try {
            const token = localStorage.getItem('token');
            if (!token) {
                alert('Please login again');
                window.location.href = '/admin/login';
                return;
            }

            const url = selectedDest 
                ? `https://www.redgotrips.com/backend/api/destinations/${selectedDest.id}`
                : 'https://www.redgotrips.com/backend/api/destinations';
            
            const method = selectedDest ? 'put' : 'post';

            console.log(`🚀 Sending ${method.toUpperCase()} request to:`, url);
            
            const response = await axios({
                method,
                url,
                data: formDataToSend,
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'x-auth-token': token
                }
            });

            console.log('✅ Response:', response.data);
            alert(`Destination ${selectedDest ? 'updated' : 'created'} successfully!`);
            setShowModal(false);
            resetForm();
            fetchDestinations();
        } catch (error) {
            console.error('❌ Error saving destination:', error);
            console.error('Error response:', error.response?.data);
            
            if (error.response?.status === 401) {
                alert('Session expired. Please login again.');
                localStorage.removeItem('token');
                window.location.href = '/admin/login';
            } else {
                alert(error.response?.data?.message || 'Failed to save destination');
            }
        } finally {
            setUploading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this destination? This action cannot be undone.')) return;

        try {
            const token = localStorage.getItem('token');
            await axios.delete(`https://www.redgotrips.com/backend/api/destinations/${id}`, {
                headers: { 'x-auth-token': token }
            });
            alert('Destination deleted successfully!');
            fetchDestinations();
        } catch (error) {
            console.error('Error deleting destination:', error);
            alert('Failed to delete destination');
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            region: 'srinagar',
            title: '',
            description: '',
            long_description: '',
            best_time: '',
            ideal_duration: '',
            altitude: '',
            rating: 0,
            reviews: 0,
            status: 'active',
            highlights: [],
            activities: []
        });
        setSelectedFiles([]);
        setPreviewUrls([]);
        setSelectedDest(null);
        setHighlightInput('');
        setActivityInput('');
    };

    const openEditModal = (dest) => {
        setSelectedDest(dest);
        setFormData({
            name: dest.name || '',
            region: dest.region || 'srinagar',
            title: dest.title || '',
            description: dest.description || '',
            long_description: dest.long_description || '',
            best_time: dest.best_time || '',
            ideal_duration: dest.ideal_duration || '',
            altitude: dest.altitude || '',
            rating: dest.rating || 0,
            reviews: dest.reviews || 0,
            status: dest.status || 'active',
            highlights: dest.highlights || [],
            activities: dest.activities || []
        });
        setShowModal(true);
    };

    const regions = [
        { value: 'srinagar', label: 'Srinagar' },
        { value: 'gulmarg', label: 'Gulmarg' },
        { value: 'pahalgam', label: 'Pahalgam' },
        { value: 'sonmarg', label: 'Sonmarg' },
        { value: 'patnitop', label: 'Patnitop' },
        { value: 'jammu', label: 'Jammu' },
        { value: 'kargil', label: 'Kargil' }
    ];

    return (
        <div className="admin-layout">
            <AdminSidebar />
            <div className="admin-main">
                <AdminHeader 
                    title="Manage Destinations" 
                    subtitle="Add, edit, or remove destinations"
                    onAdd={() => {
                        resetForm();
                        setShowModal(true);
                    }}
                />

                <div className="admin-content">
                    {loading ? (
                        <div className="loading-spinner">
                            <div className="spinner"></div>
                            <p>Loading destinations...</p>
                        </div>
                    ) : (
                        <div className="table-container">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Image</th>
                                        <th>Name</th>
                                        <th>Region</th>
                                        <th>Rating</th>
                                        <th>Reviews</th>
                                        <th>Status</th>
                                        <th>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {destinations.length > 0 ? (
                                        destinations.map(dest => (
                                            <tr key={dest.id}>
                                                <td>
                                                    <img 
                                                        src={dest.image ? `https://www.redgotrips.com/backend/uploads/${dest.image}` : 'https://via.placeholder.com/50'} 
                                                        alt={dest.name}
                                                        className="table-thumbnail"
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            e.target.src = 'https://via.placeholder.com/50';
                                                        }}
                                                    />
                                                </td>
                                                <td>
                                                    <strong>{dest.name}</strong>
                                                    <br />
                                                    <small>{dest.title}</small>
                                                </td>
                                                <td>{dest.region}</td>
                                                <td>
                                                    <span className="rating-badge">
                                                        <i className="fas fa-star"></i> {dest.rating}
                                                    </span>
                                                </td>
                                                <td>{dest.reviews}</td>
                                                <td>
                                                    <span className={`status-badge ${dest.status}`}>
                                                        {dest.status}
                                                    </span>
                                                </td>
                                                <td className="actions">
                                                    <button 
                                                        className="action-btn edit"
                                                        onClick={() => openEditModal(dest)}
                                                        title="Edit"
                                                    >
                                                        <i className="fas fa-edit"></i>
                                                    </button>
                                                    <button 
                                                        className="action-btn delete"
                                                        onClick={() => handleDelete(dest.id)}
                                                        title="Delete"
                                                    >
                                                        <i className="fas fa-trash"></i>
                                                    </button>
                                                    <Link 
                                                        to={`/destinations/${dest.id}`} 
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
                                            <td colSpan="7" className="no-data">
                                                No destinations found. Click "Add New" to create one.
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
                            <h2>{selectedDest ? 'Edit Destination' : 'Add New Destination'}</h2>
                            <button className="close-btn" onClick={() => setShowModal(false)}>
                                <i className="fas fa-times"></i>
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="modal-form">
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Destination Name *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                        placeholder="e.g., Srinagar"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Region *</label>
                                    <select
                                        name="region"
                                        value={formData.region}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        {regions.map(region => (
                                            <option key={region.value} value={region.value}>
                                                {region.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Title</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    placeholder="e.g., The Heart of Kashmir"
                                />
                            </div>

                            <div className="form-group">
                                <label>Short Description *</label>
                                <textarea
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    rows="3"
                                    required
                                    placeholder="Brief description..."
                                ></textarea>
                            </div>

                            <div className="form-group">
                                <label>Long Description</label>
                                <textarea
                                    name="long_description"
                                    value={formData.long_description}
                                    onChange={handleInputChange}
                                    rows="5"
                                    placeholder="Detailed description..."
                                ></textarea>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Best Time to Visit</label>
                                    <input
                                        type="text"
                                        name="best_time"
                                        value={formData.best_time}
                                        onChange={handleInputChange}
                                        placeholder="e.g., April to October"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Ideal Duration</label>
                                    <input
                                        type="text"
                                        name="ideal_duration"
                                        value={formData.ideal_duration}
                                        onChange={handleInputChange}
                                        placeholder="e.g., 2-3 days"
                                    />
                                </div>
                            </div>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Altitude</label>
                                    <input
                                        type="text"
                                        name="altitude"
                                        value={formData.altitude}
                                        onChange={handleInputChange}
                                        placeholder="e.g., 1,585 m"
                                    />
                                </div>
                                <div className="form-group">
                                    <label>Rating (0-5)</label>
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
                                        min="0"
                                        name="reviews"
                                        value={formData.reviews}
                                        onChange={handleInputChange}
                                    />
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Highlights</label>
                                <div className="input-group">
                                    <input
                                        type="text"
                                        value={highlightInput}
                                        onChange={(e) => setHighlightInput(e.target.value)}
                                        placeholder="Add a highlight"
                                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addHighlight())}
                                    />
                                    <button type="button" onClick={addHighlight} className="add-btn">
                                        Add
                                    </button>
                                </div>
                                <div className="tags-list">
                                    {formData.highlights.map((item, index) => (
                                        <span key={index} className="tag">
                                            {item}
                                            <i 
                                                className="fas fa-times" 
                                                onClick={() => removeHighlight(index)}
                                            ></i>
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Activities</label>
                                <div className="input-group">
                                    <input
                                        type="text"
                                        value={activityInput}
                                        onChange={(e) => setActivityInput(e.target.value)}
                                        placeholder="Add an activity"
                                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addActivity())}
                                    />
                                    <button type="button" onClick={addActivity} className="add-btn">
                                        Add
                                    </button>
                                </div>
                                <div className="tags-list">
                                    {formData.activities.map((item, index) => (
                                        <span key={index} className="tag">
                                            {item}
                                            <i 
                                                className="fas fa-times" 
                                                onClick={() => removeActivity(index)}
                                            ></i>
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Images (Max 10, up to 10MB each)</label>
                                <input
                                    type="file"
                                    multiple
                                    accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                                    onChange={handleFileChange}
                                />
                                <small className="help-text">
                                    Supported formats: JPEG, JPG, PNG, GIF, WEBP
                                </small>
                                {previewUrls.length > 0 && (
                                    <div className="image-previews">
                                        {previewUrls.map((url, index) => (
                                            <div key={index} className="preview-container">
                                                <img src={url} alt={`Preview ${index + 1}`} className="preview" />
                                                <span className="preview-index">{index + 1}</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                {selectedDest && selectedDest.gallery && selectedDest.gallery.length > 0 && !selectedFiles.length && (
                                    <div className="existing-images">
                                        <p>Existing images:</p>
                                        <div className="image-previews">
                                            {selectedDest.gallery.map((img, index) => (
                                                <div key={index} className="preview-container">
                                                    <img 
                                                        src={`https://www.redgotrips.com/backend/uploads/${img}`} 
                                                        alt={`Existing ${index + 1}`} 
                                                        className="preview"
                                                        onError={(e) => {
                                                            e.target.onerror = null;
                                                            e.target.src = 'https://via.placeholder.com/100';
                                                        }}
                                                    />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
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

                            <div className="modal-actions">
                                <button type="button" className="cancel-btn" onClick={() => setShowModal(false)}>
                                    Cancel
                                </button>
                                <button type="submit" className="submit-btn" disabled={uploading}>
                                    {uploading ? (
                                        <>
                                            <i className="fas fa-spinner fa-spin"></i> 
                                            {selectedDest ? 'Updating...' : 'Creating...'}
                                        </>
                                    ) : (
                                        selectedDest ? 'Update Destination' : 'Create Destination'
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDestinations;
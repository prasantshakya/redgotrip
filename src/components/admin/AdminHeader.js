import React from 'react';
import { useNavigate } from 'react-router-dom';

const AdminHeader = ({ title }) => {
    const navigate = useNavigate();
    
    // Get user info from localStorage
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const token = localStorage.getItem('token');

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        localStorage.removeItem('adminToken');
        navigate('/admin/login', { replace: true });
    };

    return (
        <header className="admin-header">
            <div className="header-left">
                <h1>{title}</h1>
            </div>
            
            <div className="header-right">
                {/* Token Status Indicator */}
                <div className="token-status">
                    {token ? (
                        <span className="token-valid">
                            <i className="fas fa-check-circle"></i> Token Active
                        </span>
                    ) : (
                        <span className="token-invalid">
                            <i className="fas fa-exclamation-circle"></i> No Token
                        </span>
                    )}
                </div>

                <div className="admin-profile">
                    <div className="admin-avatar">
                        {user.name ? user.name.charAt(0).toUpperCase() : 'A'}
                    </div>
                    <div className="admin-info">
                        <span className="admin-name">{user.name || 'Admin'}</span>
                        <span className="admin-email">{user.email || 'admin@redgotrips.com'}</span>
                    </div>
                    <button onClick={handleLogout} className="logout-btn-header">
                        <i className="fas fa-sign-out-alt"></i>
                    </button>
                </div>
            </div>
        </header>
    );
};

export default AdminHeader;
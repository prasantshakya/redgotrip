import React from 'react';
import { NavLink } from 'react-router-dom';

const CampingSidebar = () => {
    const menuItems = [
        { path: '/admin/camping', icon: 'chart-pie', label: 'Dashboard' },
        { path: '/admin/camping/locations', icon: 'map-marker-alt', label: 'Locations' },
        { path: '/admin/camping/sites', icon: 'campground', label: 'Camping Sites' },
        { path: '/admin/camping/bookings', icon: 'calendar-check', label: 'Bookings' }
    ];

    return (
        <div className="camping-sidebar">
            <div className="sidebar-header">
                <h3>Camping Manager</h3>
            </div>
            <nav className="sidebar-nav">
                {menuItems.map(item => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) => 
                            `nav-link ${isActive ? 'active' : ''}`
                        }
                        end={item.path === '/admin/camping'}
                    >
                        <i className={`fas fa-${item.icon}`}></i>
                        <span>{item.label}</span>
                    </NavLink>
                ))}
            </nav>
        </div>
    );
};

export default CampingSidebar;
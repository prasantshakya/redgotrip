import { useState, useEffect } from 'react';
import { packageAPI } from '../services/api';

export const usePackages = (initialParams = {}) => {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [params, setParams] = useState(initialParams);

    useEffect(() => {
        fetchPackages();
    }, [JSON.stringify(params)]);

    const fetchPackages = async () => {
        try {
            setLoading(true);
            const response = await packageAPI.getAllPackages(params);
            setPackages(response.data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch packages');
            console.error('Error fetching packages:', err);
        } finally {
            setLoading(false);
        }
    };

    return { packages, loading, error, setParams, refetch: fetchPackages };
};

export const usePackage = (id) => {
    const [packageData, setPackageData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (id) {
            fetchPackage();
        }
    }, [id]);

    const fetchPackage = async () => {
        try {
            setLoading(true);
            const response = await packageAPI.getPackageById(id);
            setPackageData(response.data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch package');
            console.error('Error fetching package:', err);
        } finally {
            setLoading(false);
        }
    };

    return { packageData, loading, error, refetch: fetchPackage };
};

export const useTrendingPackages = () => {
    const [packages, setPackages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchTrendingPackages();
    }, []);

    const fetchTrendingPackages = async () => {
        try {
            setLoading(true);
            const response = await packageAPI.getTrendingPackages();
            setPackages(response.data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch trending packages');
            console.error('Error fetching trending packages:', err);
        } finally {
            setLoading(false);
        }
    };

    return { packages, loading, error, refetch: fetchTrendingPackages };
};
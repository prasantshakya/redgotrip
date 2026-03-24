import axios from 'axios';

const API_URL = 'https://www.redgotrips.com/backend/api';

export const newsletterAPI = {
    subscribe: async (email) => {
        const response = await axios.post(`${API_URL}/contact/newsletter/subscribe`, { email });
        return response.data;
    },
    
    unsubscribe: async (email) => {
        const response = await axios.post(`${API_URL}/contact/newsletter/unsubscribe`, { email });
        return response.data;
    }
};
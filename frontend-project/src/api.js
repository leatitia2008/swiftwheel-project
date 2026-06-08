// Axios instance with base URL and credentials for session cookies
import axios from 'axios';

const api = axios.create({
    baseURL: 'http://localhost:5000/api',
    withCredentials: true, // send session cookies with every request
});

export default api;

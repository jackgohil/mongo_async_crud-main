import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BASE_URL = 'http://localhost:3500';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use(async (config) => {
    const token = await AsyncStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

api.interceptors.response.use(
    (res) => res,
    async (error) => {
        const original = error.config;
        if (error.response?.status === 403 && !original._retry) {
            original._retry = true;
            try {
                const { data } = await axios.get(`${BASE_URL}/refresh`, { withCredentials: true });
                await AsyncStorage.setItem('accessToken', data.accessToken);
                original.headers.Authorization = `Bearer ${data.accessToken}`;
                return api(original);
            } catch {
                await AsyncStorage.removeItem('accessToken');
            }
        }
        return Promise.reject(error);
    }
);

export const authAPI = {
    register: (username: string, password: string) =>
        api.post('/register', { username, password }),
    login: (username: string, password: string) =>
        api.post('/auth', { username, password }),
    logout: () => api.get('/logout'),
};

export const storiesAPI = {
    getAll: (params?: { category?: string; page?: number; limit?: number }) =>
        api.get('/stories', { params }),
    getFeatured: () => api.get('/stories/featured'),
    getOne: (id: string) => api.get(`/stories/${id}`),
    create: (data: { title: string; content: string; category: string; isAnonymous?: boolean }) =>
        api.post('/stories', data),
    update: (id: string, data: Partial<{ title: string; content: string; category: string; isAnonymous: boolean }>) =>
        api.put(`/stories/${id}`, data),
    delete: (id: string) => api.delete(`/stories/${id}`),
};

export const wingsAPI = {
    give: (storyId: string) => api.post('/wings', { storyId }),
    remove: (storyId: string) => api.delete(`/wings/${storyId}`),
    getMyWings: () => api.get('/wings/my'),
};

export default api;

import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

// Auth
export const authApi = {
  register: (data: { username: string; email: string; password: string; displayName: string }) =>
    api.post('/auth/register', data),
  login: (data: { email: string; password: string }) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  updateProfile: (data: { displayName?: string; bio?: string; avatarUrl?: string }) =>
    api.put('/auth/me', data),
};

// Users
export const usersApi = {
  getProfile: (username: string) => api.get(`/users/${username}`),
  getUserProducts: (username: string, params?: { category?: string; page?: number }) =>
    api.get(`/users/${username}/products`, { params }),
  getFollowers: (username: string) => api.get(`/users/${username}/followers`),
  getFollowing: (username: string) => api.get(`/users/${username}/following`),
  follow: (username: string) => api.post(`/users/${username}/follow`),
  unfollow: (username: string) => api.delete(`/users/${username}/follow`),
  search: (q: string) => api.get('/users/search', { params: { q } }),
};

// Products
export const productsApi = {
  search: (q: string, category?: string) =>
    api.get('/products/search', { params: { q, category } }),
  addToProfile: (data: {
    productId?: string;
    name?: string;
    brand?: string;
    description?: string;
    imageUrl?: string;
    externalId?: string;
    source?: string;
    productUrl?: string;
    categoryId?: string;
    note?: string;
    rating?: number;
  }) => api.post('/products/me', data),
  update: (userProductId: string, data: {
    note?: string;
    rating?: number | null;
    name?: string;
    brand?: string | null;
    description?: string | null;
    imageUrl?: string | null;
    productUrl?: string | null;
  }) => api.put(`/products/me/${userProductId}`, data),
  remove: (userProductId: string) => api.delete(`/products/me/${userProductId}`),
  toggleLike: (userProductId: string) => api.post(`/products/${userProductId}/like`),
  getComments: (userProductId: string) => api.get(`/products/${userProductId}/comments`),
  addComment: (userProductId: string, data: { content: string; parentId?: string }) =>
    api.post(`/products/${userProductId}/comments`, data),
  deleteComment: (commentId: string) => api.delete(`/products/comments/${commentId}`),
};

// Categories
export const categoriesApi = {
  getAll: () => api.get('/categories'),
  getTrending: (slug: string, page?: number) =>
    api.get(`/categories/${slug}/trending`, { params: { page } }),
};

// Feed
export const feedApi = {
  getFeed: (page?: number) => api.get('/feed', { params: { page } }),
};

// Discover
export const discoverApi = {
  getTrending: (params?: { category?: string; limit?: number }) =>
    api.get('/discover/trending', { params }),
  getSuggestedUsers: () => api.get('/discover/users'),
};

// Upload
export const uploadApi = {
  upload: (file: File) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post<{ url: string }>('/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default api;

/**
 * API Client Service
 * Centralized service for making HTTP requests to NestJS backend
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';

// Token storage key
const TOKEN_KEY = 'auth_token';

/**
 * Get stored auth token
 */
export function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(TOKEN_KEY);
}

/**
 * Store auth token
 */
export function setToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(TOKEN_KEY, token);
}

/**
 * Remove auth token
 */
export function removeToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(TOKEN_KEY);
}

/**
 * API Error class
 */
export class ApiError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public errors?: Record<string, string[]>
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

/**
 * Base fetch wrapper with auth and error handling
 */
async function fetchApi<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...options.headers,
  };

  if (token) {
    (headers as Record<string, string>)['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  // Handle non-JSON responses
  const contentType = response.headers.get('content-type');
  if (!contentType || !contentType.includes('application/json')) {
    if (!response.ok) {
      throw new ApiError(response.status, 'An error occurred');
    }
    return {} as T;
  }

  const data = await response.json();

  if (!response.ok) {
    throw new ApiError(
      response.status,
      data.message || 'An error occurred',
      data.errors
    );
  }

  return data as T;
}

// ==================== AUTH API ====================

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface AuthResponse {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  accessToken: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  role: string;
  createdAt: string;
  sellerProfile?: {
    id: string;
    shopName: string;
    isApproved: boolean;
  } | null;
}

export const authApi = {
  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await fetchApi<AuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    setToken(response.accessToken);
    return response;
  },

  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await fetchApi<AuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
    setToken(response.accessToken);
    return response;
  },

  getProfile: async (): Promise<UserProfile> => {
    return fetchApi<UserProfile>('/auth/profile');
  },

  logout: () => {
    removeToken();
  },
};

// ==================== PRODUCTS API ====================

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  comparePrice: number | null;
  stock: number;
  images: string[];
  isActive: boolean;
  isFeatured: boolean;
  createdAt: string;
  seller: {
    id: string;
    shopName: string;
  };
  category: {
    id: string;
    name: string;
  } | null;
}

export interface ProductsResponse {
  data: Product[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface SearchProductsParams {
  search?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  sortBy?: 'price' | 'createdAt' | 'name';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  comparePrice?: number;
  stock: number;
  categoryId?: string;
  images: string[];
  isActive?: boolean;
  isFeatured?: boolean;
}

export const productsApi = {
  search: async (params: SearchProductsParams = {}): Promise<ProductsResponse> => {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== '') {
        queryParams.append(key, String(value));
      }
    });
    return fetchApi<ProductsResponse>(`/products?${queryParams.toString()}`);
  },

  getFeatured: async (limit: number = 8): Promise<Product[]> => {
    return fetchApi<Product[]>(`/products/featured?limit=${limit}`);
  },

  getBySlug: async (slug: string): Promise<Product> => {
    return fetchApi<Product>(`/products/${slug}`);
  },

  getMyProducts: async (): Promise<Product[]> => {
    return fetchApi<Product[]>('/products/seller/my-products');
  },

  create: async (data: CreateProductRequest): Promise<Product> => {
    return fetchApi<Product>('/products', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id: string, data: Partial<CreateProductRequest>): Promise<Product> => {
    return fetchApi<Product>(`/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  delete: async (id: string): Promise<void> => {
    return fetchApi<void>(`/products/${id}`, {
      method: 'DELETE',
    });
  },
};

// ==================== CATEGORIES API ====================

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  parentId: string | null;
  children?: Category[];
  _count?: {
    products: number;
  };
}

export const categoriesApi = {
  getAll: async (): Promise<Category[]> => {
    return fetchApi<Category[]>('/categories');
  },

  getById: async (id: string): Promise<Category> => {
    return fetchApi<Category>(`/categories/${id}`);
  },
};

// ==================== ORDERS API ====================

export interface OrderItem {
  id: string;
  productId: string;
  quantity: number;
  price: number;
  subtotal: number;
  product: Product;
}

export interface Order {
  id: string;
  userId: string;
  status: string;
  totalAmount: number;
  paymentMethod: string;
  createdAt: string;
  items: OrderItem[];
  address: Address;
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface CreateOrderRequest {
  addressId: string;
  paymentMethod: string;
  items: {
    productId: string;
    quantity: number;
  }[];
}

export const ordersApi = {
  getMyOrders: async (): Promise<Order[]> => {
    return fetchApi<Order[]>('/orders');
  },

  getById: async (id: string): Promise<Order> => {
    return fetchApi<Order>(`/orders/${id}`);
  },

  create: async (data: CreateOrderRequest): Promise<Order> => {
    return fetchApi<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  updateStatus: async (id: string, status: string): Promise<Order> => {
    return fetchApi<Order>(`/orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },
};

// ==================== SELLERS API ====================

export interface SellerProfile {
  id: string;
  shopName: string;
  description: string | null;
  phone: string;
  kpayNumber: string | null;
  waveNumber: string | null;
  isApproved: boolean;
  isActive: boolean;
  createdAt: string;
  user?: {
    id: string;
    name: string;
    email: string;
  };
}

export interface SellerStats {
  totalProducts: number;
  totalOrders: number;
  revenue: number;
}

export interface RegisterSellerRequest {
  shopName: string;
  description?: string;
  phone: string;
  kpayNumber?: string;
  waveNumber?: string;
}

export const sellersApi = {
  register: async (data: RegisterSellerRequest): Promise<SellerProfile> => {
    return fetchApi<SellerProfile>('/sellers/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getProfile: async (): Promise<SellerProfile> => {
    return fetchApi<SellerProfile>('/sellers/profile');
  },

  updateProfile: async (data: Partial<RegisterSellerRequest>): Promise<SellerProfile> => {
    return fetchApi<SellerProfile>('/sellers/profile', {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  getDashboard: async (): Promise<SellerStats> => {
    return fetchApi<SellerStats>('/sellers/dashboard');
  },

  getById: async (id: string): Promise<SellerProfile> => {
    return fetchApi<SellerProfile>(`/sellers/${id}`);
  },
};

// ==================== PAYMENTS API ====================

export const paymentsApi = {
  uploadProof: async (orderId: string, imageUrl: string): Promise<any> => {
    return fetchApi(`/payments/proof/${orderId}`, {
      method: 'POST',
      body: JSON.stringify({ imageUrl }),
    });
  },
};

// ==================== ADDRESSES API ====================

export interface Address {
  id: string;
  userId: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  township: string;
  isDefault: boolean;
}

export const addressesApi = {
  getMyAddresses: async (): Promise<Address[]> => {
    return fetchApi<Address[]>('/users/me').then((user: any) => user.addresses || []);
  },
};

// ==================== ADMIN API ====================

export interface AdminDashboardStats {
  totalUsers: number;
  totalSellers: number;
  totalProducts: number;
  totalOrders: number;
  pendingOrders: number;
  pendingPayments: number;
  totalRevenue: number;
  recentOrders: Order[];
}

export const adminApi = {
  getDashboard: async (): Promise<AdminDashboardStats> => {
    return fetchApi<AdminDashboardStats>('/admin/dashboard');
  },

  getUsers: async (page = 1, limit = 20) => {
    return fetchApi(`/admin/users?page=${page}&limit=${limit}`);
  },

  getSellers: async (page = 1, limit = 20, status?: string) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (status) params.append('status', status);
    return fetchApi(`/admin/sellers?${params.toString()}`);
  },

  approveSeller: async (id: string) => {
    return fetchApi(`/admin/sellers/${id}/approve`, { method: 'PUT' });
  },

  getOrders: async (page = 1, limit = 20, status?: string) => {
    const params = new URLSearchParams({ page: String(page), limit: String(limit) });
    if (status) params.append('status', status);
    return fetchApi(`/admin/orders?${params.toString()}`);
  },

  getPendingPayments: async (page = 1, limit = 20) => {
    return fetchApi(`/payments/pending?page=${page}&limit=${limit}`);
  },

  verifyPayment: async (proofId: string, status: 'VERIFIED' | 'REJECTED', adminNote?: string) => {
    return fetchApi(`/payments/verify/${proofId}`, {
      method: 'PUT',
      body: JSON.stringify({ status, adminNote }),
    });
  },
};

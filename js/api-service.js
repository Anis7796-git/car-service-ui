// API Service Module
// Handles all API communication with the Spring Boot backend

class ApiService {
    constructor() {
        this.baseURL = 'http://localhost:9989/api';
        this.headers = {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
        };
    }

    // ===== UTILITY METHODS =====

    async showLoader() {
        document.getElementById('global-loader').style.display = 'flex';
    }

    async hideLoader() {
        document.getElementById('global-loader').style.display = 'none';
    }

    async handleResponse(response) {
        if (!response.ok) {
            const error = await response.json().catch(() => ({ 
                message: 'An error occurred' 
            }));
            throw new Error(error.message || `HTTP error! status: ${response.status}`);
        }
        return response.json();
    }

    async handleError(error) {
        console.error('API Error:', error);
        throw error;
    }

    // ===== CUSTOMER ENDPOINTS =====

    // async getCustomers(page = 0, size = 10, search = '') {
    //     try {
    //         let url = `${this.baseURL}/customers?page=${page}&size=${size}`;
    //         if (search) {
    //             url += `&search=${encodeURIComponent(search)}`;
    //         }
            
    //         const response = await fetch(url, {
    //             method: 'GET',
    //             headers: this.headers
    //         });
            
    //         return this.handleResponse(response);
    //     } catch (error) {
    //         return this.handleError(error);
    //     }
    // }
async getCustomers(page = 0, size = 10, search = '') {
    try {
        let url = `${this.baseURL}/customers?page=${page}&size=${size}`;

        const response = await fetch(url, {
            method: 'GET',
            headers: this.headers
        });

        const result = await this.handleResponse(response);

        // 👇 IMPORTANT FIX
        return {
            content: result.data.customers,
            totalElements: result.data.totalItems,
            totalPages: result.data.totalPages,
            currentPage: result.data.currentPage
        };

    } catch (error) {
        return this.handleError(error);
    }
}

    async getCustomerById(id) {
        try {
            const response = await fetch(`${this.baseURL}/customers/${id}`, {
                method: 'GET',
                headers: this.headers
            });
            
            return this.handleResponse(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    async createCustomer(customerData) {
        try {
            const response = await fetch(`${this.baseURL}/customers`, {
                method: 'POST',
                headers: this.headers,
                body: JSON.stringify(customerData)
            });
            
            return this.handleResponse(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    async updateCustomer(id, customerData) {
        try {
            const response = await fetch(`${this.baseURL}/customers/${id}`, {
                method: 'PUT',
                headers: this.headers,
                body: JSON.stringify(customerData)
            });
            
            return this.handleResponse(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    async deleteCustomer(id) {
        try {
            const response = await fetch(`${this.baseURL}/customers/${id}`, {
                method: 'DELETE',
                headers: this.headers
            });
            
            if (response.status === 204) {
                return { success: true };
            }
            
            return this.handleResponse(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    // ===== CAR ENDPOINTS =====

  async getCars(page = 0, size = 10) {
    try {
        const response = await fetch(
            `${this.baseURL}/cars?page=${page}&size=${size}`,
            {
                method: 'GET',
                headers: this.headers
            }
        );

        const result = await this.handleResponse(response);

        // 🔥 IMPORTANT: unwrap backend response
        return {
            content: result.data.cars,
            totalElements: result.data.totalItems,
            totalPages: result.data.totalPages,
            currentPage: result.data.currentPage
        };

    } catch (error) {
        return this.handleError(error);
    }
}
 
    async getCarById(id) {
        try {
            const response = await fetch(`${this.baseURL}/cars/${id}`, {
                method: 'GET',
                headers: this.headers
            });
            
            return this.handleResponse(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    async createCar(carData) {
        try {
            const response = await fetch(`${this.baseURL}/cars`, {
                method: 'POST',
                headers: this.headers,
                body: JSON.stringify(carData)
            });
            
            return this.handleResponse(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    async updateCar(id, carData) {
        try {
            const response = await fetch(`${this.baseURL}/cars/${id}`, {
                method: 'PUT',
                headers: this.headers,
                body: JSON.stringify(carData)
            });
            
            return this.handleResponse(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    async deleteCar(id) {
        try {
            const response = await fetch(`${this.baseURL}/cars/${id}`, {
                method: 'DELETE',
                headers: this.headers
            });
            
            if (response.status === 204) {
                return { success: true };
            }
            
            return this.handleResponse(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    // ===== SERVICE ENDPOINTS =====
async getServices(page = 0, size = 10, sortBy = 'serviceDate', sortDir = 'desc', status = '', fromDate = '', toDate = '') {
    try {
        let url = `${this.baseURL}/services?page=${page}&size=${size}&sortBy=${sortBy}&sortDir=${sortDir}`;
        
        if (status) url += `&status=${encodeURIComponent(status)}`;
        if (fromDate) url += `&fromDate=${encodeURIComponent(fromDate)}`;
        if (toDate) url += `&toDate=${encodeURIComponent(toDate)}`;
        
        console.log('API Request URL:', url);
        
        const response = await fetch(url, {
            method: 'GET',
            headers: this.headers
        });
        
        const result = await this.handleResponse(response);
        console.log('API Response:', result);
        
        // IMPORTANT: Return consistent structure with getCustomers()
        return {
            content: result.data.services,  // Changed from services to content
            totalElements: result.data.totalItems,
            totalPages: result.data.totalPages,
            currentPage: result.data.currentPage,
            number: result.data.currentPage  // Add this for consistency
        };
        
    } catch (error) {
        console.error('Error in getServices:', error);
        return this.handleError(error);
    }
}

    async getServiceById(id) {
        try {
            const response = await fetch(`${this.baseURL}/services/${id}`, {
                method: 'GET',
                headers: this.headers
            });
            
            return this.handleResponse(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    async createService(serviceData) {
        try {
            const response = await fetch(`${this.baseURL}/services`, {
                method: 'POST',
                headers: this.headers,
                body: JSON.stringify(serviceData)
            });
            
            return this.handleResponse(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    async updateService(id, serviceData) {
        try {
            const response = await fetch(`${this.baseURL}/services/${id}`, {
                method: 'PUT',
                headers: this.headers,
                body: JSON.stringify(serviceData)
            });
            
            return this.handleResponse(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    async deleteService(id) {
        try {
            const response = await fetch(`${this.baseURL}/services/${id}`, {
                method: 'DELETE',
                headers: this.headers
            });
            
            if (response.status === 204) {
                return { success: true };
            }
            
            return this.handleResponse(response);
        } catch (error) {
            return this.handleError(error);
        }
    }

    // ===== DASHBOARD ENDPOINTS =====

    async getDashboardStats() {
        try {
            // Note: These endpoints need to be implemented in the backend
            // For now, we'll calculate from existing data
            
            const [customers, services] = await Promise.all([
                this.getCustomers(0, 1000), // Get all customers for counting
                this.getServices(0, 1000)   // Get all services for counting
            ]);
            
            const totalCustomers = customers.totalElements || 0;
            const allServices = services.content || [];
            
            const completedServices = allServices.filter(s => s.serviceStatus === 'COMPLETED').length;
            const pendingServices = allServices.filter(s => s.serviceStatus === 'PENDING').length;
            const totalCarsServiced = [...new Set(allServices.map(s => s.carId))].length;
            
            return {
                totalCustomers,
                completedServices,
                pendingServices,
                totalCarsServiced
            };
        } catch (error) {
            console.error('Error fetching dashboard stats:', error);
            return {
                totalCustomers: 0,
                completedServices: 0,
                pendingServices: 0,
                totalCarsServiced: 0
            };
        }
    }

    async getRecentServices(limit = 5) {
        try {
            const response = await this.getServices(0, limit);
            return response.content || [];
        } catch (error) {
            console.error('Error fetching recent services:', error);
            return [];
        }
    }

    async getServiceStatusDistribution() {
        try {
            const response = await this.getServices(0, 1000);
            const services = response.content || [];
            
            const distribution = {
                PENDING: 0,
                IN_PROGRESS: 0,
                COMPLETED: 0
            };
            
            services.forEach(service => {
                if (distribution.hasOwnProperty(service.serviceStatus)) {
                    distribution[service.serviceStatus]++;
                }
            });
            
            return distribution;
        } catch (error) {
            console.error('Error getting service distribution:', error);
            return { PENDING: 0, IN_PROGRESS: 0, COMPLETED: 0 };
        }
    }
}

// Create a global instance
const apiService = new ApiService();
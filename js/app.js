// Main Application Module
// Coordinates between API service, UI components, and form validators

class CarServiceApp {
    constructor() {
        this.currentCustomerPage = 0;
        this.currentCarPage = 0;
        this.currentServicePage = 0;
        this.customerSearchTerm = '';
        this.serviceFilters = {
            status: '',
            fromDate: '',
            toDate: ''
        };
        
        this.init();
    }

    async init() {
        // Initialize event listeners
        this.initEventListeners();
        
        // Load initial data
        await this.loadInitialData();
        
        // Show dashboard by default
        uiComponents.showSection('dashboard');
        
        console.log('Car Service Management System initialized');
    }

    initEventListeners() {
        // ===== NAVIGATION =====
        document.querySelectorAll('.sidebar-nav .nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const section = link.getAttribute('data-section');
                uiComponents.showSection(section);
            });
        });

        // Sidebar toggle
        document.getElementById('sidebarToggle').addEventListener('click', () => {
            document.getElementById('sidebar').classList.toggle('collapsed');
        });

        // Refresh button
        document.getElementById('refreshBtn').addEventListener('click', () => {
            this.refreshCurrentSection();
        });

        // ===== CUSTOMER MANAGEMENT =====
        document.getElementById('addCustomerBtn').addEventListener('click', () => {
            this.openCustomerModal();
        });

        document.getElementById('customerSearch').addEventListener('input', (e) => {
            this.customerSearchTerm = e.target.value;
            this.debouncedSearchCustomers();
        });

        document.getElementById('clearCustomerSearch').addEventListener('click', () => {
            document.getElementById('customerSearch').value = '';
            this.customerSearchTerm = '';
            this.loadCustomersData();
        });

        // Customer form submission
        document.getElementById('customerForm').addEventListener('validatedSubmit', async (e) => {
            await this.handleCustomerSubmit();
        });

        // ===== CAR MANAGEMENT =====
        document.getElementById('addCarBtn').addEventListener('click', () => {
            this.openCarModal();
        });

        // Car form submission
        document.getElementById('carForm').addEventListener('validatedSubmit', async (e) => {
            await this.handleCarSubmit();
        });

        // ===== SERVICE MANAGEMENT =====
        document.getElementById('addServiceBtn').addEventListener('click', () => {
            this.openServiceModal();
        });

        // Service filters
        document.getElementById('serviceStatusFilter').addEventListener('change', (e) => {
            this.serviceFilters.status = e.target.value;
            this.loadServicesData();
        });

        document.getElementById('serviceDateFrom').addEventListener('change', (e) => {
            this.serviceFilters.fromDate = e.target.value;
            this.loadServicesData();
        });

        document.getElementById('serviceDateTo').addEventListener('change', (e) => {
            this.serviceFilters.toDate = e.target.value;
            this.loadServicesData();
        });

        // Service form submission
        document.getElementById('serviceForm').addEventListener('validatedSubmit', async (e) => {
            await this.handleServiceSubmit();
        });

        // ===== DELETE CONFIRMATION =====
        document.getElementById('confirmDeleteBtn').addEventListener('click', async () => {
            await this.handleDelete();
        });

        // ===== PAGINATION EVENT DELEGATION =====
        document.addEventListener('click', (e) => {
            // Customer pagination
            if (e.target.closest('#customersPagination .page-link')) {
                e.preventDefault();
                const page = parseInt(e.target.closest('.page-link').dataset.page);
                this.currentCustomerPage = page;
                this.loadCustomersData(page, this.customerSearchTerm);
            }
            
            // Car pagination
            if (e.target.closest('#carsPagination .page-link')) {
                e.preventDefault();
                const page = parseInt(e.target.closest('.page-link').dataset.page);
                this.currentCarPage = page;
                this.loadCarsData(page);
            }
            
            // Service pagination
            if (e.target.closest('#servicesPagination .page-link')) {
                e.preventDefault();
                const page = parseInt(e.target.closest('.page-link').dataset.page);
                this.currentServicePage = page;
                this.loadServicesData(page);
            }
            
            // Edit/Delete buttons
            if (e.target.closest('.edit-customer')) {
                const customerId = e.target.closest('.edit-customer').dataset.id;
                this.editCustomer(customerId);
            }
            
            if (e.target.closest('.delete-customer')) {
                const customerId = e.target.closest('.delete-customer').dataset.id;
                const customerName = e.target.closest('tr').querySelector('td:nth-child(2) strong').textContent;
                uiComponents.showDeleteConfirmation('customer', customerId, customerName);
            }
            
            if (e.target.closest('.edit-car')) {
                const carId = e.target.closest('.edit-car').dataset.id;
                this.editCar(carId);
            }
            
            if (e.target.closest('.delete-car')) {
                const carId = e.target.closest('.delete-car').dataset.id;
                const carNumber = e.target.closest('tr').querySelector('.car-number').textContent;
                uiComponents.showDeleteConfirmation('car', carId, carNumber);
            }
            
            if (e.target.closest('.edit-service')) {
                const serviceId = e.target.closest('.edit-service').dataset.id;
                this.editService(serviceId);
            }
            
            if (e.target.closest('.delete-service')) {
                const serviceId = e.target.closest('.delete-service').dataset.id;
                uiComponents.showDeleteConfirmation('service', serviceId, '');
            }
        });
    }

    // ===== UTILITY FUNCTIONS =====

    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    debouncedSearchCustomers = this.debounce(() => {
        this.loadCustomersData(0, this.customerSearchTerm);
    }, 500);

    async loadInitialData() {
        // Load customers for dropdowns
        await this.loadCustomersForDropdown();
        // Load cars for dropdowns
        await this.loadCarsForDropdown();
    }

    async loadCustomersForDropdown() {
        try {
            const response = await apiService.getCustomers(0, 1000);
            const customers = response.content || [];
            const select = document.getElementById('customerIdSelect');
            
            if (!select) return;
            
            // Clear existing options except first
            select.innerHTML = '<option value="">Select Customer</option>';
            
            customers.forEach(customer => {
                const option = document.createElement('option');
                option.value = customer.customerId;
                option.textContent = `${customer.customerName} (${customer.phoneNumber})`;
                select.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading customers for dropdown:', error);
        }
    }

    async loadCarsForDropdown() {
        try {
            const response = await apiService.getCars(0, 1000);
            const cars = response.content || [];
            const select = document.getElementById('carIdSelect');
            
            if (!select) return;
            
            // Clear existing options except first
            select.innerHTML = '<option value="">Select Car</option>';
            
            cars.forEach(car => {
                const option = document.createElement('option');
                option.value = car.carId;
                option.textContent = `${car.carNumber} - ${car.carBrand} ${car.carModel}`;
                select.appendChild(option);
            });
        } catch (error) {
            console.error('Error loading cars for dropdown:', error);
        }
    }

    refreshCurrentSection() {
        uiComponents.loadSectionData(uiComponents.currentSection);
    }

    // ===== CUSTOMER MANAGEMENT =====

    openCustomerModal(customer = null) {
        if (customer) {
            formValidator.populateCustomerForm(customer);
        } else {
            document.getElementById('customerModalTitle').textContent = 'Add New Customer';
            formValidator.resetForm('customerForm');
        }
        
        const modal = new bootstrap.Modal(document.getElementById('customerModal'));
        modal.show();
    }

    async editCustomer(customerId) {
        try {
            await apiService.showLoader();
            const customer = await apiService.getCustomerById(customerId);
            this.openCustomerModal(customer);
        } catch (error) {
            console.error('Error loading customer:', error);
            uiComponents.showAlert('Failed to load customer details', 'danger');
        } finally {
            await apiService.hideLoader();
        }
    }

    async handleCustomerSubmit() {
        const saveBtn = document.getElementById('saveCustomerBtn');
        const spinner = saveBtn.querySelector('.spinner-border');
        
        try {
            saveBtn.disabled = true;
            spinner.style.display = 'inline-block';
            
            const customerData = formValidator.getCustomerFormData();
            
            let result;
            if (customerData.customerId) {
                result = await apiService.updateCustomer(customerData.customerId, customerData);
                uiComponents.showAlert('Customer updated successfully!', 'success');
            } else {
                result = await apiService.createCustomer(customerData);
                uiComponents.showAlert('Customer created successfully!', 'success');
            }
            
            // Close modal
            bootstrap.Modal.getInstance(document.getElementById('customerModal')).hide();
            
            // Refresh data
            await this.loadCustomersData();
            await this.loadCustomersForDropdown(); // Update dropdown
            await this.loadDashboardData(); // Update dashboard stats
            
        } catch (error) {
            console.error('Error saving customer:', error);
            uiComponents.showAlert(`Failed to save customer: ${error.message}`, 'danger');
        } finally {
            saveBtn.disabled = false;
            spinner.style.display = 'none';
        }
    }

    // ===== CAR MANAGEMENT =====

    openCarModal(car = null) {
        if (car) {
            formValidator.populateCarForm(car);
        } else {
            document.getElementById('carModalTitle').textContent = 'Add New Car';
            formValidator.resetForm('carForm');
        }
        
        const modal = new bootstrap.Modal(document.getElementById('carModal'));
        modal.show();
    }

    async editCar(carId) {
        try {
            await apiService.showLoader();
            const car = await apiService.getCarById(carId);
            this.openCarModal(car);
        } catch (error) {
            console.error('Error loading car:', error);
            uiComponents.showAlert('Failed to load car details', 'danger');
        } finally {
            await apiService.hideLoader();
        }
    }

    async handleCarSubmit() {
        const saveBtn = document.getElementById('saveCarBtn');
        const spinner = saveBtn.querySelector('.spinner-border');
        
        try {
            saveBtn.disabled = true;
            spinner.style.display = 'inline-block';
            
            const carData = formValidator.getCarFormData();
            
            let result;
            if (carData.carId) {
                result = await apiService.updateCar(carData.carId, carData);
                uiComponents.showAlert('Car updated successfully!', 'success');
            } else {
                result = await apiService.createCar(carData);
                uiComponents.showAlert('Car created successfully!', 'success');
            }
            
            // Close modal
            bootstrap.Modal.getInstance(document.getElementById('carModal')).hide();
            
            // Refresh data
            await this.loadCarsData();
            await this.loadCarsForDropdown(); // Update dropdown
            await this.loadDashboardData(); // Update dashboard stats
            
        } catch (error) {
            console.error('Error saving car:', error);
            uiComponents.showAlert(`Failed to save car: ${error.message}`, 'danger');
        } finally {
            saveBtn.disabled = false;
            spinner.style.display = 'none';
        }
    }

    // ===== SERVICE MANAGEMENT =====

    openServiceModal(service = null) {
        if (service) {
            formValidator.populateServiceForm(service);
        } else {
            document.getElementById('serviceModalTitle').textContent = 'Add New Service';
            formValidator.resetForm('serviceForm');
        }
        
        const modal = new bootstrap.Modal(document.getElementById('serviceModal'));
        modal.show();
    }

    async editService(serviceId) {
        try {
            await apiService.showLoader();
            const service = await apiService.getServiceById(serviceId);
            this.openServiceModal(service);
        } catch (error) {
            console.error('Error loading service:', error);
            uiComponents.showAlert('Failed to load service details', 'danger');
        } finally {
            await apiService.hideLoader();
        }
    }

    async handleServiceSubmit() {
        const saveBtn = document.getElementById('saveServiceBtn');
        const spinner = saveBtn.querySelector('.spinner-border');
        
        try {
            saveBtn.disabled = true;
            spinner.style.display = 'inline-block';
            
            const serviceData = formValidator.getServiceFormData();
            
            let result;
            if (serviceData.serviceId) {
                result = await apiService.updateService(serviceData.serviceId, serviceData);
                uiComponents.showAlert('Service updated successfully!', 'success');
            } else {
                result = await apiService.createService(serviceData);
                uiComponents.showAlert('Service created successfully!', 'success');
            }
            
            // Close modal
            bootstrap.Modal.getInstance(document.getElementById('serviceModal')).hide();
            
            // Refresh data
            await this.loadServicesData();
            await this.loadDashboardData(); // Update dashboard stats
            
        } catch (error) {
            console.error('Error saving service:', error);
            uiComponents.showAlert(`Failed to save service: ${error.message}`, 'danger');
        } finally {
            saveBtn.disabled = false;
            spinner.style.display = 'none';
        }
    }

    // ===== DELETE OPERATIONS =====

    async handleDelete() {
        const deleteBtn = document.getElementById('confirmDeleteBtn');
        const spinner = deleteBtn.querySelector('.spinner-border');
        const { type, id } = uiComponents.currentDeleteAction;
        
        try {
            deleteBtn.disabled = true;
            spinner.style.display = 'inline-block';
            
            let result;
            switch (type) {
                case 'customer':
                    result = await apiService.deleteCustomer(id);
                    uiComponents.showAlert('Customer deleted successfully!', 'success');
                    break;
                case 'car':
                    result = await apiService.deleteCar(id);
                    uiComponents.showAlert('Car deleted successfully!', 'success');
                    break;
                case 'service':
                    result = await apiService.deleteService(id);
                    uiComponents.showAlert('Service deleted successfully!', 'success');
                    break;
            }
            
            // Close modal
            bootstrap.Modal.getInstance(document.getElementById('deleteConfirmModal')).hide();
            
            // Refresh data
            await this.refreshCurrentSection();
            await this.loadInitialData(); // Refresh dropdowns
            
        } catch (error) {
            console.error('Error deleting item:', error);
            uiComponents.showAlert(`Failed to delete: ${error.message}`, 'danger');
        } finally {
            deleteBtn.disabled = false;
            spinner.style.display = 'none';
            uiComponents.currentDeleteAction = null;
        }
    }

    // ===== DATA LOADING WRAPPERS =====

    async loadDashboardData() {
        await uiComponents.loadDashboardData();
    }

    async loadCustomersData(page = 0, search = '') {
        this.currentCustomerPage = page;
        await uiComponents.loadCustomersData(page, search);
    }

    async loadCarsData(page = 0) {
        this.currentCarPage = page;
        await uiComponents.loadCarsData(page);
    }

    async loadServicesData(page = 0) {
        this.currentServicePage = page;
        await uiComponents.loadServicesData(
            page, 
            this.serviceFilters.status,
            this.serviceFilters.fromDate,
            this.serviceFilters.toDate
        );
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const app = new CarServiceApp();
    window.carServiceApp = app; // Make available globally for debugging
});

// Handle offline/online status
window.addEventListener('online', () => {
    uiComponents.showAlert('Back online. Refreshing data...', 'success');
    if (window.carServiceApp) {
        window.carServiceApp.refreshCurrentSection();
    }
});

window.addEventListener('offline', () => {
    uiComponents.showAlert('You are offline. Some features may be unavailable.', 'warning');
});
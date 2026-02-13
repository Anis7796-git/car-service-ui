// UI Components Module
// Handles UI rendering, alerts, modals, and other UI interactions

class UIComponents {
    constructor() {
        this.currentDeleteAction = null;
        this.currentSection = 'dashboard';
        this.initComponents();
    }

    initComponents() {
        // Initialize tooltips
        this.initTooltips();
        
        // Initialize date inputs with today's date
        this.initDateInputs();
        
        // Set up modal hidden events
        this.setupModalCleanup();
    }

    initTooltips() {
        const tooltipTriggerList = [].slice.call(
            document.querySelectorAll('[data-bs-toggle="tooltip"]')
        );
        tooltipTriggerList.map(tooltipTriggerEl => {
            return new bootstrap.Tooltip(tooltipTriggerEl);
        });
    }

    initDateInputs() {
        const today = new Date().toISOString().split('T')[0];
        const dateInputs = document.querySelectorAll('input[type="date"]');
        dateInputs.forEach(input => {
            if (!input.value) {
                input.value = today;
            }
            input.max = today; // Don't allow future dates for service records
        });
    }

    setupModalCleanup() {
        const modals = ['customerModal', 'carModal', 'serviceModal', 'deleteConfirmModal'];
        modals.forEach(modalId => {
            const modal = document.getElementById(modalId);
            if (modal) {
                modal.addEventListener('hidden.bs.modal', () => {
                    formValidator.resetForm(modal.querySelector('form')?.id);
                });
            }
        });
    }

    // ===== ALERT SYSTEM =====

    showAlert(message, type = 'info', duration = 5000) {
        const alertContainer = document.getElementById('alertContainer');
        const alertId = 'alert-' + Date.now();
        
        const alertHTML = `
            <div id="${alertId}" class="alert alert-${type} alert-dismissible fade show alert-slide" role="alert">
                <div class="d-flex align-items-center">
                    <i class="bi ${this.getAlertIcon(type)} me-2"></i>
                    <div>${message}</div>
                </div>
                <button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>
            </div>
        `;
        
        alertContainer.insertAdjacentHTML('beforeend', alertHTML);
        
        // Auto-remove after duration
        setTimeout(() => {
            this.removeAlert(alertId);
        }, duration);
        
        return alertId;
    }

    getAlertIcon(type) {
        const icons = {
            'success': 'bi-check-circle-fill',
            'danger': 'bi-exclamation-triangle-fill',
            'warning': 'bi-exclamation-circle-fill',
            'info': 'bi-info-circle-fill'
        };
        return icons[type] || 'bi-info-circle-fill';
    }

    removeAlert(alertId) {
        const alert = document.getElementById(alertId);
        if (alert) {
            alert.classList.remove('alert-slide');
            alert.classList.add('alert-hide');
            setTimeout(() => alert.remove(), 300);
        }
    }

    // ===== TABLE RENDERING =====

    renderCustomersTable(customers, currentPage = 0, totalPages = 0, totalElements = 0) {
        const tbody = document.getElementById('customersTableBody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        if (!customers || customers.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted py-4">
                        No customers found. Click "Add Customer" to create one.
                    </td>
                </tr>
            `;
            return;
        }
        
        customers.forEach(customer => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${customer.customerId}</td>
                <td>
                    <strong>${customer.customerName}</strong>
                </td>
                <td>
                    <a href="tel:${customer.phoneNumber}" class="text-decoration-none">
                        <i class="bi bi-telephone me-1"></i>
                        ${customer.phoneNumber}
                    </a>
                </td>
                <td>
                    ${customer.email ? `
                        <a href="mailto:${customer.email}" class="text-decoration-none">
                            <i class="bi bi-envelope me-1"></i>
                            ${customer.email}
                        </a>
                    ` : '<span class="text-muted">N/A</span>'}
                </td>
                <td>
                    ${customer.address ? `
                        <span class="text-truncate" style="max-width: 200px;" 
                              data-bs-toggle="tooltip" title="${customer.address}">
                            ${customer.address}
                        </span>
                    ` : '<span class="text-muted">N/A</span>'}
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-outline-primary edit-customer" 
                                data-id="${customer.customerId}"
                                data-bs-toggle="tooltip" title="Edit">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger delete-customer" 
                                data-id="${customer.customerId}"
                                data-bs-toggle="tooltip" title="Delete">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
        });
        
        this.renderPagination('customersPagination', currentPage, totalPages);
        this.initTooltips();
    }

    renderCarsTable(cars, currentPage = 0, totalPages = 0) {
        const tbody = document.getElementById('carsTableBody');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        if (!cars || cars.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted py-4">
                        No cars found. Click "Add Car" to create one.
                    </td>
                </tr>
            `;
            return;
        }
        
        cars.forEach(car => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${car.carId}</td>
                <td>
                    <span class="badge bg-light text-dark car-number">
                        ${car.carNumber}
                    </span>
                </td>
                <td>${car.carModel}</td>
                <td>${car.carBrand}</td>
                <td>
                    <span class="customer-name" data-customer-id="${car.customerId}">
                        Loading...
                    </span>
                </td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-outline-primary edit-car" 
                                data-id="${car.carId}"
                                data-bs-toggle="tooltip" title="Edit">
                            <i class="bi bi-pencil"></i>
                        </button>
                        <button class="btn btn-sm btn-outline-danger delete-car" 
                                data-id="${car.carId}"
                                data-bs-toggle="tooltip" title="Delete">
                            <i class="bi bi-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            tbody.appendChild(row);
            
            // Load customer name async
            this.loadCustomerName(car.customerId);
        });
        
        this.renderPagination('carsPagination', currentPage, totalPages);
        this.initTooltips();
    }

    renderServicesTable(services, currentPage = 0, totalPages = 0) {
    const tbody = document.getElementById('servicesTableBody');
    if (!tbody) {
        console.error('Table body element not found!');
        return;
    }
    
    console.log("Rendering services table with data:", services);
    
    tbody.innerHTML = '';
    
    if (!services || services.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" class="text-center text-muted py-4">
                    No services found. Click "Add Service" to create one.
                </td>
            </tr>
        `;
        return;
    }
    
    // Create rows for each service
    services.forEach(service => {
        const row = document.createElement('tr');
        
        // Debug: log each service to see what data it has
        console.log("Service data:", service);
        
        // Create a unique ID for the car number cell
        const carCellId = `car-number-${service.carNumber}`;
        console.log("Car cell ID:", carCellId);
        row.innerHTML = `
            <td>${service.serviceId || 'N/A'}</td>
            <td id="${carCellId}">
                <span class="text-muted">${service.carNumber || 'Loading...'}</span>
            </td>
            <td>${service.serviceType || 'General Service'}</td>
            <td>${service.serviceDate ? new Date(service.serviceDate).toLocaleDateString() : 'N/A'}</td>
            <td>
                <span class="badge bg-light text-dark cost-badge">
                    ₹${service.serviceCost ? service.serviceCost.toFixed(2) : '0.00'}
                </span>
            </td>
            <td>
                <span class="badge ${this.getStatusBadgeClass(service.serviceStatus)}">
                    ${service.serviceStatus ? service.serviceStatus.replace('_', ' ') : 'PENDING'}
                </span>
            </td>
            <td>
                <div class="action-buttons">
                    <button class="btn btn-sm btn-outline-primary edit-service" 
                            data-id="${service.serviceId}"
                            data-bs-toggle="tooltip" title="Edit">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger delete-service" 
                            data-id="${service.serviceId}"
                            data-bs-toggle="tooltip" title="Delete">
                        <i class="bi bi-trash"></i>
                    </button>
                </div>
            </td>
        `;
        tbody.appendChild(row);
        
        // Try to get car number
        this.loadCarNumberForService(service.serviceId, service.carId);
    });
    
    // Render pagination if needed
    if (totalPages > 1) {
        this.renderPagination('servicesPagination', currentPage, totalPages);
    }
    
    this.initTooltips();
}

// Add this helper method
async loadCarNumberForService(serviceId, carId) {
    try {
        const car = await apiService.getCarById(carId);
        const carCell = document.getElementById(`car-number-${serviceId}`);
        
        if (carCell && car && car.carNumber) {
            carCell.innerHTML = `
                <span class="badge bg-light text-dark">
                    ${car.carNumber}
                </span>
            `;
        } else {
            const carCell = document.getElementById(`car-number-${serviceId}`);
            if (carCell) {
                carCell.innerHTML = `
                    <span class="text-muted">
                        Car ID: ${carId}
                    </span>
                `;
            }
        }
    } catch (error) {
        console.error(`Error loading car ${carId}:`, error);
        const carCell = document.getElementById(`car-number-${serviceId}`);
        if (carCell) {
            carCell.innerHTML = `
                <span class="text-muted">
                    Car ID: ${carId}
                </span>
            `;
        }
    }
}

// Add this if not already in your class
getStatusBadgeClass(status) {
    if (!status) return 'bg-secondary';
    
    switch(status.toUpperCase()) {
        case 'COMPLETED': return 'bg-success';
        case 'IN_PROGRESS': return 'bg-warning';
        case 'PENDING': return 'bg-secondary';
        default: return 'bg-secondary';
    }
}
renderRecentServicesTable(services) {
    const tbody = document.querySelector('#recentServicesTable tbody');
    if (!tbody) return;
    
    tbody.innerHTML = '';
    
    if (!services || services.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5" class="text-center text-muted py-4">
                    No recent services found.
                </td>
            </tr>
        `;
        return;
    }
    
    services.slice(0, 5).forEach(service => {
        const row = document.createElement('tr');
        
        // Check if service already has carNumber
        const carNumber = service.carNumber || service.car?.carNumber;
        
        row.innerHTML = `
            <td>
                <span class="car-number" data-car-id="${service.carId}">
                    ${carNumber || 'Loading...'}
                </span>
            </td>
            <td>${service.serviceType}</td>
            <td>
                <span class="badge ${this.getStatusBadgeClass(service.serviceStatus)}">
                    ${service.serviceStatus.replace('_', ' ')}
                </span>
            </td>
            <td>${new Date(service.serviceDate).toLocaleDateString()}</td>
            <td>₹${service.serviceCost?.toFixed(2) || '0.00'}</td>
        `;
        tbody.appendChild(row);
        
        // Only load car number if not already available
        if (!carNumber && service.carId) {
            this.loadCarNumber(service.carId);
        }
    });
}

    // ===== PAGINATION =====

    renderPagination(containerId, currentPage, totalPages) {
        const container = document.getElementById(containerId);
        if (!container || totalPages <= 1) {
            container.innerHTML = '';
            return;
        }
        
        let paginationHTML = '';
        const maxVisiblePages = 5;
        
        // Previous button
        paginationHTML += `
            <li class="page-item ${currentPage === 0 ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage - 1}">
                    <i class="bi bi-chevron-left"></i>
                </a>
            </li>
        `;
        
        // Page numbers
        let startPage = Math.max(0, currentPage - Math.floor(maxVisiblePages / 2));
        let endPage = Math.min(totalPages - 1, startPage + maxVisiblePages - 1);
        
        if (endPage - startPage + 1 < maxVisiblePages) {
            startPage = Math.max(0, endPage - maxVisiblePages + 1);
        }
        
        for (let i = startPage; i <= endPage; i++) {
            paginationHTML += `
                <li class="page-item ${i === currentPage ? 'active' : ''}">
                    <a class="page-link" href="#" data-page="${i}">${i + 1}</a>
                </li>
            `;
        }
        
        // Next button
        paginationHTML += `
            <li class="page-item ${currentPage === totalPages - 1 ? 'disabled' : ''}">
                <a class="page-link" href="#" data-page="${currentPage + 1}">
                    <i class="bi bi-chevron-right"></i>
                </a>
            </li>
        `;
        
        container.innerHTML = paginationHTML;
    }

    // ===== ASYNC DATA LOADING =====

    async loadCustomerName(customerId) {
        try {
            const elements = document.querySelectorAll(`[data-customer-id="${customerId}"]`);
            if (elements.length === 0) return;
            
            // Check if we already have this customer cached
            const cachedName = this.getCachedCustomerName(customerId);
            if (cachedName) {
                elements.forEach(el => {
                    el.textContent = cachedName;
                    el.title = cachedName;
                });
                return;
            }
            
            const customer = await apiService.getCustomerById(customerId);
            const customerName = customer.customerName;
            
            // Cache the customer name
            this.cacheCustomerName(customerId, customerName);
            
            elements.forEach(el => {
                el.textContent = customerName;
                el.title = customerName;
            });
        } catch (error) {
            console.error('Error loading customer name:', error);
            elements.forEach(el => {
                el.textContent = 'Unknown';
                el.classList.add('text-muted');
            });
        }
    }

    async loadCarNumber(carId) {
        try {
            const elements = document.querySelectorAll(`[data-car-id="${carId}"]`);
            if (elements.length === 0) return;
            
            // Check if we already have this car cached
            const cachedNumber = this.getCachedCarNumber(carId);
            if (cachedNumber) {
                elements.forEach(el => {
                    el.textContent = cachedNumber;
                    el.title = cachedNumber;
                });
                return;
            }
            
            const car = await apiService.getCarById(carId);
            const carNumber = car.carNumber;
            
            // Cache the car number
            this.cacheCarNumber(carId, carNumber);
            
            elements.forEach(el => {
                el.textContent = carNumber;
                el.title = carNumber;
            });
        } catch (error) {
            console.error('Error loading car number:', error);
            elements.forEach(el => {
                el.textContent = 'Unknown';
                el.classList.add('text-muted');
            });
        }
    }

    // ===== CACHING =====

    cacheCustomerName(customerId, name) {
        if (!this.customerCache) this.customerCache = new Map();
        this.customerCache.set(customerId, name);
    }

    getCachedCustomerName(customerId) {
        return this.customerCache?.get(customerId) || null;
    }

    cacheCarNumber(carId, number) {
        if (!this.carCache) this.carCache = new Map();
        this.carCache.set(carId, number);
    }

    getCachedCarNumber(carId) {
        return this.carCache?.get(carId) || null;
    }

    // ===== DASHBOARD CHART =====

    renderServiceStatusChart(distribution) {
        const canvas = document.getElementById('serviceStatusChart');
        const loading = document.getElementById('chartLoading');
        
        if (!canvas) return;
        
        if (loading) {
            loading.style.display = 'none';
        }
        
        const ctx = canvas.getContext('2d');
        
        // Destroy existing chart if it exists
        if (this.serviceChart) {
            this.serviceChart.destroy();
        }
        
        const data = {
            labels: ['Pending', 'In Progress', 'Completed'],
            datasets: [{
                data: [
                    distribution.PENDING || 0,
                    distribution.IN_PROGRESS || 0,
                    distribution.COMPLETED || 0
                ],
                backgroundColor: [
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(37, 99, 235, 0.8)',
                    'rgba(16, 185, 129, 0.8)'
                ],
                borderColor: [
                    'rgb(245, 158, 11)',
                    'rgb(37, 99, 235)',
                    'rgb(16, 185, 129)'
                ],
                borderWidth: 1,
                hoverOffset: 4
            }]
        };
        
        this.serviceChart = new Chart(ctx, {
            type: 'doughnut',
            data: data,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            usePointStyle: true,
                            pointStyle: 'circle'
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = Math.round((value / total) * 100);
                                return `${label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                },
                cutout: '60%'
            }
        });
    }

    // ===== MODAL CONTROLS =====

    showDeleteConfirmation(type, id, name) {
        const messages = {
            'customer': `Are you sure you want to delete customer "${name}"? This will also delete all associated cars and service records.`,
            'car': `Are you sure you want to delete car "${name}"? This will also delete all associated service records.`,
            'service': `Are you sure you want to delete this service record?`
        };
        
        document.getElementById('deleteConfirmMessage').textContent = messages[type];
        this.currentDeleteAction = { type, id, name };
        
        const modal = new bootstrap.Modal(document.getElementById('deleteConfirmModal'));
        modal.show();
    }

    // ===== SECTION NAVIGATION =====

    showSection(sectionId) {
        // Update current section
        this.currentSection = sectionId;
        
        // Update page title
        const titles = {
            'dashboard': 'Dashboard',
            'customers': 'Customer Management',
            'cars': 'Car Management',
            'services': 'Service Records'
        };
        document.getElementById('pageTitle').textContent = titles[sectionId] || 'Dashboard';
        
        // Update active navigation
        document.querySelectorAll('.sidebar-nav .nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('data-section') === sectionId) {
                link.classList.add('active');
            }
        });
        
        // Show active section
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
            if (section.id === sectionId) {
                section.classList.add('active');
            }
        });
        
        // Load section data
        this.loadSectionData(sectionId);
    }

    async loadSectionData(sectionId) {
        switch(sectionId) {
            case 'dashboard':
                await this.loadDashboardData();
                break;
            case 'customers':
                await this.loadCustomersData();
                break;
            case 'cars':
                await this.loadCarsData();
                break;
            case 'services':
                await this.loadServicesData();
                break;
        }
    }

    async loadDashboardData() {
        try {
            await apiService.showLoader();
            
            const [stats, recentServices, distribution] = await Promise.all([
                apiService.getDashboardStats(),
                apiService.getRecentServices(),
                apiService.getServiceStatusDistribution()
            ]);
            
            // Update stats cards
            document.getElementById('totalCarsServiced').textContent = stats.totalCarsServiced;
            document.getElementById('pendingServices').textContent = stats.pendingServices;
            document.getElementById('completedServices').textContent = stats.completedServices;
            document.getElementById('totalCustomers').textContent = stats.totalCustomers;
            
            // Update recent services table
            this.renderRecentServicesTable(recentServices);
            
            // Render chart
            this.renderServiceStatusChart(distribution);
            
        } catch (error) {
            console.error('Error loading dashboard data:', error);
            this.showAlert('Failed to load dashboard data', 'danger');
        } finally {
            await apiService.hideLoader();
        }
    }

    async loadCustomersData(page = 0, search = '') {
        try {
            await apiService.showLoader();
            
            const response = await apiService.getCustomers(page, 10, search);
            this.renderCustomersTable(
                response.content,
                response.number,
                response.totalPages,
                response.totalElements
            );
            
        } catch (error) {
            console.error('Error loading customers:', error);
            this.showAlert('Failed to load customers', 'danger');
        } finally {
            await apiService.hideLoader();
        }
    }

    async loadCarsData(page = 0) {
        try {
            await apiService.showLoader();
            
            const response = await apiService.getCars(page, 10);
            this.renderCarsTable(
                response.content,
                response.number,
                response.totalPages
            );
            
        } catch (error) {
            console.error('Error loading cars:', error);
            this.showAlert('Failed to load cars', 'danger');
        } finally {
            await apiService.hideLoader();
        }
    }

    async loadServicesData(page = 0, status = '', fromDate = '', toDate = '') {
    try {
        await apiService.showLoader();
        
        // Call getServices with ALL required parameters
        const response = await apiService.getServices(
            page,           // page
            10,             // size
            'serviceDate',  // sortBy (required)
            'desc',         // sortDir (required)
            status,         // status
            fromDate,       // fromDate
            toDate          // toDate
        );
        
        console.log("Services API Response:", response);
        console.log("Services content:", response.content);
        
        if (response.content && response.content.length > 0) {
            console.log("First service:", response.content[0]);
            console.log("First service car number:", response.content[0].carNumber);
        }
        
        // Pass data to render method
        this.renderServicesTable(
            response.content || [],       // services array
            response.currentPage || 0,    // current page
            response.totalPages || 0      // total pages
        );
        
    } catch (error) {
        console.error('Error loading services:', error);
        this.showAlert('Failed to load services', 'danger');
    } finally {
        await apiService.hideLoader();
    }
}
}

// Create a global instance
const uiComponents = new UIComponents();








// Add this to test the flow
async function testServicesFlow() {
    console.log("=== Testing Services Flow ===");
    
    // 1. Test API call
    console.log("1. Testing API call...");
    const apiResponse = await apiService.getServices(0, 10, 'serviceDate', 'desc');
    console.log("API Response:", apiResponse);
    console.log("Content:", apiResponse.content);
    
    // 2. Check if table exists
    console.log("2. Checking table...");
    const tbody = document.getElementById('servicesTableBody');
    console.log("Table body found:", !!tbody);
    
    // 3. Test rendering
    console.log("3. Testing rendering...");
    uiComponents.renderServicesTable(apiResponse.content, 0, 1);
    
    // 4. Check rendered rows
    console.log("4. Checking rendered rows...");
    const rows = document.querySelectorAll('#servicesTableBody tr');
    console.log("Number of rows:", rows.length);
    
    if (rows.length > 0) {
        console.log("First row HTML:", rows[0].innerHTML);
    }
}

// Run this in console
testServicesFlow();
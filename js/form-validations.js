// Form Validation Module
// Handles client-side form validation

class FormValidator {
    constructor() {
        this.initEventListeners();
    }

    initEventListeners() {
        // Customer form validation
        const customerForm = document.getElementById('customerForm');
        if (customerForm) {
            customerForm.addEventListener('submit', (e) => this.validateCustomerForm(e));
        }

        // Car form validation
        const carForm = document.getElementById('carForm');
        if (carForm) {
            carForm.addEventListener('submit', (e) => this.validateCarForm(e));
        }

        // Service form validation
        const serviceForm = document.getElementById('serviceForm');
        if (serviceForm) {
            serviceForm.addEventListener('submit', (e) => this.validateServiceForm(e));
        }

        // Real-time validation for customer form
        this.addRealTimeValidation('customerName', this.validateName.bind(this));
        this.addRealTimeValidation('phoneNumber', this.validatePhone.bind(this));
       this.addRealTimeValidation('email', this.validateEmail.bind(this));

        this.addRealTimeValidation('carNumber', this.validateCarNumber.bind(this));
        this.addRealTimeValidation('serviceCost', this.validateCost);
    }

    addRealTimeValidation(fieldId, validator) {
        const field = document.getElementById(fieldId);
        if (field) {
            field.addEventListener('blur', () => {
                validator(field);
            });
            field.addEventListener('input', () => {
                if (field.classList.contains('is-invalid')) {
                    validator(field);
                }
            });
        }
    }

    // ===== VALIDATION FUNCTIONS =====

    validateName(field) {
        const value = field.value.trim();
        const isValid = value.length >= 2 && value.length <= 100;
        
        this.setValidationState(field, isValid, 
            'Name must be between 2 and 100 characters');
        
        return isValid;
    }

    validatePhone(field) {
        const value = field.value.trim();
        const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
        const isValid = phoneRegex.test(value) && value.length >= 10;
        
        this.setValidationState(field, isValid,
            'Please enter a valid phone number (minimum 10 digits)');
        
        return isValid;
    }

    validateEmail(field) {
        const value = field.value.trim();
        if (!value) {
            this.clearValidationState(field);
            return true; // Email is optional
        }
        
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        const isValid = emailRegex.test(value);
        
        this.setValidationState(field, isValid,
            'Please enter a valid email address');
        
        return isValid;
    }

    validateCarNumber(field) {
        const value = field.value.trim().toUpperCase();
        const isValid = value.length >= 3 && value.length <= 15;
        
        this.setValidationState(field, isValid,
            'Car number must be between 3 and 15 characters');
        
        return isValid;
    }

    validateCost(field) {
        const value = parseFloat(field.value);
        const isValid = !isNaN(value) && value >= 0;
        
        this.setValidationState(field, isValid,
            'Please enter a valid cost (non-negative number)');
        
        return isValid;
    }

    // ===== FORM VALIDATION =====

    validateCustomerForm(e) {
        e.preventDefault();
        
        const form = e.target;
        const nameField = document.getElementById('customerName');
        const phoneField = document.getElementById('phoneNumber');
        const emailField = document.getElementById('email');
        
        const isNameValid = this.validateName(nameField);
        const isPhoneValid = this.validatePhone(phoneField);
        const isEmailValid = this.validateEmail(emailField);
        
        if (isNameValid && isPhoneValid && isEmailValid) {
            this.submitForm(form);
        } else {
            this.showFormError('Please fix the errors in the form');
        }
        
        return false;
    }

    validateCarForm(e) {
        e.preventDefault();
        
        const form = e.target;
        const carNumberField = document.getElementById('carNumber');
        const carBrandField = document.getElementById('carBrand');
        const carModelField = document.getElementById('carModel');
        const customerField = document.getElementById('customerIdSelect');
        
        const isCarNumberValid = this.validateCarNumber(carNumberField);
        const isBrandValid = this.validateRequired(carBrandField, 'Brand is required');
        const isModelValid = this.validateRequired(carModelField, 'Model is required');
        const isCustomerValid = this.validateRequired(customerField, 'Please select a customer');
        
        if (isCarNumberValid && isBrandValid && isModelValid && isCustomerValid) {
            this.submitForm(form);
        } else {
            this.showFormError('Please fill in all required fields');
        }
        
        return false;
    }

    validateServiceForm(e) {
        e.preventDefault();
        
        const form = e.target;
        const carField = document.getElementById('carIdSelect');
        const typeField = document.getElementById('serviceType');
        const dateField = document.getElementById('serviceDate');
        const costField = document.getElementById('serviceCost');
        const statusField = document.getElementById('serviceStatus');
        
        const isCarValid = this.validateRequired(carField, 'Please select a car');
        const isTypeValid = this.validateRequired(typeField, 'Please select service type');
        const isDateValid = this.validateDate(dateField);
        const isCostValid = this.validateCost(costField);
        const isStatusValid = this.validateRequired(statusField, 'Please select status');
        
        if (isCarValid && isTypeValid && isDateValid && isCostValid && isStatusValid) {
            this.submitForm(form);
        } else {
            this.showFormError('Please fill in all required fields correctly');
        }
        
        return false;
    }

    // ===== HELPER FUNCTIONS =====

    validateRequired(field, errorMessage) {
        const value = field.value.trim();
        const isValid = value !== '';
        
        this.setValidationState(field, isValid, errorMessage);
        return isValid;
    }

    validateDate(field) {
        const value = field.value;
        const isValid = value !== '';
        
        this.setValidationState(field, isValid, 'Please select a date');
        return isValid;
    }

    setValidationState(field, isValid, errorMessage) {
        if (isValid) {
            field.classList.remove('is-invalid');
            field.classList.add('is-valid');
        } else {
            field.classList.remove('is-valid');
            field.classList.add('is-invalid');
            const feedback = field.nextElementSibling;
            if (feedback && feedback.classList.contains('invalid-feedback')) {
                feedback.textContent = errorMessage;
            }
        }
    }

    clearValidationState(field) {
        field.classList.remove('is-valid', 'is-invalid');
    }

    showFormError(message) {
        // Scroll to first invalid field
        const firstInvalid = document.querySelector('.is-invalid');
        if (firstInvalid) {
            firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
            firstInvalid.focus();
        }
        
        // Show alert
        uiComponents.showAlert(message, 'danger');
    }

    submitForm(form) {
        // This method will be overridden by the main app
        // The actual submission is handled in app.js
        form.dispatchEvent(new Event('validatedSubmit', { bubbles: true }));
    }

    // ===== FORM DATA EXTRACTION =====

    getCustomerFormData() {
        return {
            customerId: document.getElementById('customerId').value || null,
            customerName: document.getElementById('customerName').value.trim(),
            phoneNumber: document.getElementById('phoneNumber').value.trim(),
            email: document.getElementById('email').value.trim() || null,
            address: document.getElementById('address').value.trim() || null
        };
    }

    getCarFormData() {
        return {
            carId: document.getElementById('carId').value || null,
            carNumber: document.getElementById('carNumber').value.trim().toUpperCase(),
            carModel: document.getElementById('carModel').value.trim(),
            carBrand: document.getElementById('carBrand').value.trim(),
            customerId: parseInt(document.getElementById('customerIdSelect').value)
        };
    }

    getServiceFormData() {
        return {
            serviceId: document.getElementById('serviceId').value || null,
            carId: parseInt(document.getElementById('carIdSelect').value),
            serviceType: document.getElementById('serviceType').value,
            serviceDate: document.getElementById('serviceDate').value,
            serviceCost: parseFloat(document.getElementById('serviceCost').value),
            serviceStatus: document.getElementById('serviceStatus').value
        };
    }

    // ===== FORM RESET =====

    resetForm(formId) {
        const form = document.getElementById(formId);
        if (form) {
            form.reset();
            form.querySelectorAll('.is-valid, .is-invalid').forEach(field => {
                field.classList.remove('is-valid', 'is-invalid');
            });
        }
    }

    // ===== PRE-FILL FORM FOR EDIT =====

    populateCustomerForm(customer) {
        document.getElementById('customerId').value = customer.customerId || '';
        document.getElementById('customerName').value = customer.customerName || '';
        document.getElementById('phoneNumber').value = customer.phoneNumber || '';
        document.getElementById('email').value = customer.email || '';
        document.getElementById('address').value = customer.address || '';
        
        document.getElementById('customerModalTitle').textContent = 'Edit Customer';
    }

    populateCarForm(car) {
        document.getElementById('carId').value = car.carId || '';
        document.getElementById('carNumber').value = car.carNumber || '';
        document.getElementById('carBrand').value = car.carBrand || '';
        document.getElementById('carModel').value = car.carModel || '';
        document.getElementById('customerIdSelect').value = car.customerId || '';
        
        document.getElementById('carModalTitle').textContent = 'Edit Car';
    }

    populateServiceForm(service) {
        document.getElementById('serviceId').value = service.serviceId || '';
        document.getElementById('carIdSelect').value = service.carId || '';
        document.getElementById('serviceType').value = service.serviceType || '';
        document.getElementById('serviceDate').value = service.serviceDate || '';
        document.getElementById('serviceCost').value = service.serviceCost || '';
        document.getElementById('serviceStatus').value = service.serviceStatus || 'PENDING';
        
        document.getElementById('serviceModalTitle').textContent = 'Edit Service';
    }
}

// Create a global instance
const formValidator = new FormValidator();
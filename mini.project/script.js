// Student Analytics System - Shared JavaScript Functions

// Configuration
const CONFIG = {
    APP_NAME: 'Student Analytics System',
    VERSION: '1.0.0',
    API_BASE_URL: 'http://localhost:3000/api', // Change this to your backend URL
    SESSION_TIMEOUT: 8 * 60 * 60 * 1000, // 8 hours in milliseconds
    DEMO_MODE: true // Set to false in production
};

// Utility Functions
const Utils = {
    // Format date
    formatDate: function(date) {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    },

    // Format time
    formatTime: function(date) {
        return new Date(date).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    },

    // Calculate GPA from grades
    calculateGPA: function(grades) {
        const gradePoints = {
            'A+': 4.0, 'A': 4.0, 'A-': 3.7,
            'B+': 3.3, 'B': 3.0, 'B-': 2.7,
            'C+': 2.3, 'C': 2.0, 'C-': 1.7,
            'D+': 1.3, 'D': 1.0, 'D-': 0.7,
            'F': 0.0
        };

        let totalPoints = 0;
        let totalCredits = 0;

        grades.forEach(course => {
            const points = gradePoints[course.grade] || 0;
            totalPoints += points * course.credits;
            totalCredits += course.credits;
        });

        return totalCredits > 0 ? (totalPoints / totalCredits).toFixed(2) : '0.00';
    },

    // Get grade color
    getGradeColor: function(grade) {
        const colors = {
            'A': '#2ecc71', 'A-': '#2ecc71', 'A+': '#2ecc71',
            'B': '#3498db', 'B+': '#3498db', 'B-': '#3498db',
            'C': '#f39c12', 'C+': '#f39c12', 'C-': '#f39c12',
            'D': '#e74c3c', 'D+': '#e74c3c', 'D-': '#e74c3c',
            'F': '#c0392b'
        };
        return colors[grade] || '#95a5a6';
    },

    // Debounce function for search inputs
    debounce: function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Validate email
    isValidEmail: function(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    // Validate student ID format
    isValidStudentId: function(id) {
        const re = /^[A-Za-z]\d{7}$/;
        return re.test(id);
    },

    // Generate random color
    getRandomColor: function() {
        const colors = ['#4361ee', '#3a0ca3', '#4cc9f0', '#f72585', '#7209b7', '#3a86ff'];
        return colors[Math.floor(Math.random() * colors.length)];
    },

    // Show notification
    showNotification: function(message, type = 'info', duration = 3000) {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            <span>${message}</span>
        `;
        
        document.body.appendChild(notification);
        
        // Add styles if not already added
        if (!document.getElementById('notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    padding: 15px 20px;
                    border-radius: 8px;
                    color: white;
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    z-index: 10000;
                    animation: slideIn 0.3s ease, fadeOut 0.3s ease ${duration}ms forwards;
                }
                .notification-success { background: #2ecc71; }
                .notification-error { background: #e74c3c; }
                .notification-info { background: #3498db; }
                .notification-warning { background: #f39c12; }
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes fadeOut {
                    to { opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => {
            notification.remove();
        }, duration + 300);
    },

    // Show loading overlay
    showLoading: function(message = 'Loading...') {
        let overlay = document.getElementById('loadingOverlay');
        if (!overlay) {
            overlay = document.createElement('div');
            overlay.id = 'loadingOverlay';
            overlay.className = 'loading-overlay';
            overlay.innerHTML = `
                <div class="loading-spinner">
                    <i class="fas fa-spinner fa-spin"></i>
                    <p>${message}</p>
                </div>
            `;
            document.body.appendChild(overlay);
        } else {
            overlay.querySelector('p').textContent = message;
        }
        overlay.style.display = 'flex';
    },

    // Hide loading overlay
    hideLoading: function() {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            overlay.style.display = 'none';
        }
    },

    // Handle API errors
    handleApiError: function(error) {
        console.error('API Error:', error);
        this.showNotification(
            error.message || 'Something went wrong. Please try again.',
            'error'
        );
    }
};

// Session Management
const Session = {
    // Initialize session
    init: function() {
        this.updateActivity();
        this.setupActivityListener();
    },

    // Update last activity time
    updateActivity: function() {
        localStorage.setItem('lastActivity', new Date().getTime());
    },

    // Setup activity listeners
    setupActivityListener: function() {
        ['mousemove', 'keypress', 'click', 'scroll'].forEach(event => {
            document.addEventListener(event, () => this.updateActivity());
        });
    },

    // Check if session is valid
    isValid: function() {
        const lastActivity = localStorage.getItem('lastActivity');
        if (!lastActivity) return false;

        const now = new Date().getTime();
        const elapsed = now - parseInt(lastActivity);

        return elapsed < CONFIG.SESSION_TIMEOUT;
    },

    // Get user data
    getUser: function() {
        const userData = localStorage.getItem('userData');
        return userData ? JSON.parse(userData) : null;
    },

    // Set user data
    setUser: function(userData) {
        localStorage.setItem('userData', JSON.stringify(userData));
        this.updateActivity();
    },

    // Clear session
    clear: function() {
        localStorage.removeItem('userData');
        localStorage.removeItem('lastActivity');
        localStorage.removeItem('isLoggedIn');
    }
};

// Data Storage (Fallback for demo mode)
const DataStorage = {
    // Get data from localStorage or fallback to demo data
    get: function(key) {
        if (CONFIG.DEMO_MODE) {
            return this.getDemoData(key);
        }
        
        const data = localStorage.getItem(key);
        return data ? JSON.parse(data) : null;
    },

    // Save data to localStorage
    save: function(key, data) {
        localStorage.setItem(key, JSON.stringify(data));
    },

    // Demo data for testing
    getDemoData: function(key) {
        const demoData = {
            'studentData': {
                id: "S2023001",
                name: "John Doe",
                email: "john.doe@university.edu",
                department: "Computer Science",
                semester: "Spring 2024",
                year: 3,
                gpa: 3.75,
                attendance_rate: 94.2,
                class_rank: 12,
                total_students: 250,
                progress_rate: 87
            },
            
            'coursesData': [
                {
                    code: "CS301",
                    name: "Data Structures",
                    instructor: "Dr. Alan Smith",
                    credits: 3,
                    grade: "B+",
                    attendance: 92,
                    status: "needs-work",
                    next_assignment: "Final Exam - May 15",
                    assignments: [
                        { name: "Quiz 1", score: 85, max_score: 100, date: "2024-02-15" },
                        { name: "Midterm", score: 78, max_score: 100, date: "2024-03-10" },
                        { name: "Project", score: 92, max_score: 100, date: "2024-04-05" }
                    ]
                },
                {
                    code: "CS305",
                    name: "Algorithms",
                    instructor: "Prof. Sarah Johnson",
                    credits: 3,
                    grade: "A-",
                    attendance: 98,
                    status: "on-track",
                    next_assignment: "Final Exam - May 20",
                    assignments: [
                        { name: "Assignment 1", score: 95, max_score: 100, date: "2024-02-20" },
                        { name: "Midterm", score: 92, max_score: 100, date: "2024-03-12" },
                        { name: "Algorithm Project", score: 96, max_score: 100, date: "2024-04-10" }
                    ]
                }
            ],
            
            'gpaHistory': [
                { semester: "Fall 2022", gpa: 3.4 },
                { semester: "Spring 2023", gpa: 3.6 },
                { semester: "Fall 2023", gpa: 3.6 },
                { semester: "Spring 2024", gpa: 3.75 }
            ],
            
            'notifications': [
                {
                    id: 1,
                    title: "Assignment Due",
                    message: "Data Structures Project due in 3 days",
                    date: "2024-03-28",
                    type: "assignment",
                    read: false
                },
                {
                    id: 2,
                    title: "Grade Posted",
                    message: "Algorithms midterm grade has been posted",
                    date: "2024-03-25",
                    type: "grade",
                    read: true
                }
            ]
        };
        
        return demoData[key] || null;
    }
};

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Initialize session
    Session.init();
    
    // Check if user is logged in and session is valid
    if (localStorage.getItem('isLoggedIn') === 'true') {
        if (!Session.isValid()) {
            // Session expired
            Session.clear();
            if (window.location.pathname.includes('dashboard')) {
                window.location.href = 'index.html';
            }
        }
    }
    
    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Ctrl + L for logout
        if (e.ctrlKey && e.key === 'l') {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                logout();
            }
        }
        
        // Ctrl + / for search focus
        if (e.ctrlKey && e.key === '/') {
            e.preventDefault();
            const searchInput = document.querySelector('.search-bar input');
            if (searchInput) {
                searchInput.focus();
            }
        }
    });
});

// Login Page Functions
function initLoginPage() {
    // Password toggle visibility
    const togglePassword = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('password');
    
    if (togglePassword && passwordInput) {
        togglePassword.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
        });
    }
    
    // Forgot password modal
    const forgotLink = document.getElementById('forgotPassword');
    const forgotModal = document.getElementById('forgotModal');
    const closeModal = document.querySelector('.close-modal');
    const sendResetBtn = document.getElementById('sendResetBtn');
    
    if (forgotLink && forgotModal) {
        forgotLink.addEventListener('click', function(e) {
            e.preventDefault();
            forgotModal.style.display = 'flex';
        });
        
        closeModal.addEventListener('click', function() {
            forgotModal.style.display = 'none';
        });
        
        window.addEventListener('click', function(e) {
            if (e.target === forgotModal) {
                forgotModal.style.display = 'none';
            }
        });
    }
    
    if (sendResetBtn) {
        sendResetBtn.addEventListener('click', function() {
            const email = document.getElementById('resetEmail').value;
            if (Utils.isValidEmail(email)) {
                Utils.showNotification('Password reset link sent to your email', 'success');
                forgotModal.style.display = 'none';
            } else {
                Utils.showNotification('Please enter a valid email address', 'error');
            }
        });
    }
    
    // Social login buttons
    const socialButtons = document.querySelectorAll('.social-btn');
    socialButtons.forEach(button => {
        button.addEventListener('click', function() {
            Utils.showNotification('Social login would be implemented here', 'info');
        });
    });
    
    // Register link
    const registerLink = document.getElementById('registerLink');
    if (registerLink) {
        registerLink.addEventListener('click', function(e) {
            e.preventDefault();
            Utils.showNotification('Registration page would open here', 'info');
        });
    }
}

// Dashboard Functions
function initDashboard() {
    // User menu toggle
    const userMenuBtn = document.querySelector('.user-menu-btn');
    const userMenu = document.querySelector('.user-menu-dropdown');
    
    if (userMenuBtn && userMenu) {
        userMenuBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            userMenu.classList.toggle('show');
        });
        
        // Close menu when clicking outside
        document.addEventListener('click', function() {
            userMenu.classList.remove('show');
        });
        
        userMenu.addEventListener('click', function(e) {
            e.stopPropagation();
        });
    }
    
    // Notification bell
    const notificationBtn = document.querySelector('.notification-btn');
    if (notificationBtn) {
        notificationBtn.addEventListener('click', function() {
            Utils.showNotification('Notifications would open here', 'info');
        });
    }
    
    // Search functionality
    const searchInput = document.querySelector('.search-bar input');
    if (searchInput) {
        const debouncedSearch = Utils.debounce(function(e) {
            const searchTerm = e.target.value;
            if (searchTerm.length > 2) {
                Utils.showNotification(`Searching for: ${searchTerm}`, 'info');
                // In real app, this would trigger an API call
            }
        }, 500);
        
        searchInput.addEventListener('input', debouncedSearch);
    }
    
    // View all buttons
    const viewAllButtons = document.querySelectorAll('.view-all-btn');
    viewAllButtons.forEach(button => {
        button.addEventListener('click', function() {
            Utils.showNotification('Would navigate to detailed view', 'info');
        });
    });
    
    // Sidebar navigation
    const navLinks = document.querySelectorAll('.sidebar-nav a');
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            if (this.getAttribute('href') === '#') {
                e.preventDefault();
                const section = this.textContent.trim();
                Utils.showNotification(`Navigating to ${section} section`, 'info');
            }
        });
    });
}

// Logout function
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        Utils.showLoading('Logging out...');
        
        setTimeout(() => {
            // Clear session
            Session.clear();
            
            // Redirect to login page
            window.location.href = 'index.html';
            
            Utils.hideLoading();
        }, 1000);
    }
}

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        Utils,
        Session,
        DataStorage,
        CONFIG,
        initLoginPage,
        initDashboard,
        logout
    };
}
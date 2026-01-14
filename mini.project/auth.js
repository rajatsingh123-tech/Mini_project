// Student Analytics System - Authentication Module

class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.usersKey = 'student_analytics_users';
        this.init();
    }
    
    // Initialize authentication system
    init() {
        this.loadUsers();
        this.checkAuthState();
    }
    
    // Load users from localStorage or create default users
    loadUsers() {
        let users = localStorage.getItem(this.usersKey);
        
        if (!users) {
            // Create default users
            const defaultUsers = {
                users: [
                    {
                        id: "S2023001",
                        email: "student@example.edu",
                        password: "demo123",
                        name: "John Doe",
                        department: "Computer Science",
                        year: 3,
                        role: "student",
                        avatar: "JD",
                        createdAt: new Date().toISOString()
                    },
                    {
                        id: "S2023002",
                        email: "jane.smith@example.edu",
                        password: "demo567",
                        name: "Jane Smith",
                        department: "Mathematics",
                        year: 2,
                        role: "student",
                        avatar: "JS",
                        createdAt: new Date().toISOString()
                    },
                    {
                        id: "admin001",
                        email: "admin@example.edu",
                        password: "admin123",
                        name: "Admin User",
                        department: "Administration",
                        role: "admin",
                        avatar: "AU",
                        createdAt: new Date().toISOString()
                    },
                    {
                        id: "S2023003",
                        email: "test@test.com",
                        password: "test123",
                        name: "Test Student",
                        department: "Testing",
                        year: 1,
                        role: "student",
                        avatar: "TS",
                        createdAt: new Date().toISOString()
                    }
                ]
            };
            
            localStorage.setItem(this.usersKey, JSON.stringify(defaultUsers));
            users = JSON.stringify(defaultUsers);
        }
        
        return JSON.parse(users);
    }
    
    // Save users to localStorage
    saveUsers(users) {
        localStorage.setItem(this.usersKey, JSON.stringify(users));
    }
    
    // Check authentication state
    checkAuthState() {
        const userData = localStorage.getItem('userData');
        const isLoggedIn = localStorage.getItem('isLoggedIn');
        
        if (userData && isLoggedIn === 'true') {
            this.currentUser = JSON.parse(userData);
        }
    }
    
    // Login method
    async login(identifier, password) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                try {
                    const usersData = this.loadUsers();
                    const users = usersData.users;
                    
                    // Find user by ID or email
                    const user = users.find(u => 
                        (u.id === identifier || u.email === identifier) && 
                        u.password === password
                    );
                    
                    if (user) {
                        // Remove password from user object
                        const { password, ...userWithoutPassword } = user;
                        
                        // Set current user
                        this.currentUser = userWithoutPassword;
                        
                        // Store in localStorage
                        localStorage.setItem('userData', JSON.stringify(userWithoutPassword));
                        localStorage.setItem('isLoggedIn', 'true');
                        localStorage.setItem('lastActivity', new Date().getTime());
                        
                        // Store login timestamp
                        localStorage.setItem('loginTime', new Date().toISOString());
                        
                        // Store user preferences
                        const rememberMe = document.getElementById('rememberMe')?.checked;
                        if (rememberMe) {
                            localStorage.setItem('rememberMe', 'true');
                        }
                        
                        resolve({
                            success: true,
                            user: userWithoutPassword,
                            message: "Login successful"
                        });
                    } else {
                        reject({
                            success: false,
                            message: "Invalid credentials"
                        });
                    }
                } catch (error) {
                    reject({
                        success: false,
                        message: "System error. Please try again."
                    });
                }
            }, 1000); // Simulate network delay
        });
    }
    
    // Logout method
    logout() {
        this.currentUser = null;
        
        // Clear all auth-related data
        localStorage.removeItem('userData');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('lastActivity');
        localStorage.removeItem('loginTime');
        
        // Keep rememberMe setting
        const rememberMe = localStorage.getItem('rememberMe');
        localStorage.clear();
        
        if (rememberMe) {
            localStorage.setItem('rememberMe', 'true');
        }
        
        return {
            success: true,
            message: "Logged out successfully"
        };
    }
    
    // Register new user
    async register(userData) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                try {
                    const usersData = this.loadUsers();
                    const users = usersData.users;
                    
                    // Validate required fields
                    const requiredFields = ['id', 'email', 'password', 'name', 'department'];
                    const missingFields = requiredFields.filter(field => !userData[field]);
                    
                    if (missingFields.length > 0) {
                        reject({
                            success: false,
                            message: `Missing required fields: ${missingFields.join(', ')}`
                        });
                        return;
                    }
                    
                    // Validate email format
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(userData.email)) {
                        reject({
                            success: false,
                            message: "Invalid email format"
                        });
                        return;
                    }
                    
                    // Validate student ID format
                    const idRegex = /^[A-Za-z]\d{7}$/;
                    if (!idRegex.test(userData.id)) {
                        reject({
                            success: false,
                            message: "Invalid student ID format (e.g., S2023001)"
                        });
                        return;
                    }
                    
                    // Check if user already exists
                    const existingUser = users.find(u => 
                        u.id === userData.id || u.email === userData.email
                    );
                    
                    if (existingUser) {
                        reject({
                            success: false,
                            message: existingUser.id === userData.id ? 
                                "Student ID already exists" : "Email already registered"
                        });
                        return;
                    }
                    
                    // Validate password strength
                    if (userData.password.length < 6) {
                        reject({
                            success: false,
                            message: "Password must be at least 6 characters"
                        });
                        return;
                    }
                    
                    // Create new user object
                    const newUser = {
                        ...userData,
                        role: "student",
                        avatar: userData.name.split(' ').map(n => n[0]).join(''),
                        createdAt: new Date().toISOString(),
                        year: parseInt(userData.year) || 1
                    };
                    
                    // Add to users array
                    users.push(newUser);
                    usersData.users = users;
                    
                    // Save updated users
                    this.saveUsers(usersData);
                    
                    // Remove password from response
                    const { password, ...userWithoutPassword } = newUser;
                    
                    resolve({
                        success: true,
                        user: userWithoutPassword,
                        message: "Registration successful"
                    });
                    
                } catch (error) {
                    reject({
                        success: false,
                        message: "Registration failed. Please try again."
                    });
                }
            }, 1500);
        });
    }
    
    // Forgot password
    async forgotPassword(email) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                try {
                    const usersData = this.loadUsers();
                    const users = usersData.users;
                    
                    const user = users.find(u => u.email === email);
                    
                    if (user) {
                        // In a real app, you would send an email here
                        // For demo, we'll just return success
                        resolve({
                            success: true,
                            message: "Password reset instructions sent to your email"
                        });
                    } else {
                        reject({
                            success: false,
                            message: "Email not found in our system"
                        });
                    }
                } catch (error) {
                    reject({
                        success: false,
                        message: "System error. Please try again."
                    });
                }
            }, 1000);
        });
    }
    
    // Reset password
    async resetPassword(email, newPassword) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                try {
                    const usersData = this.loadUsers();
                    const users = usersData.users;
                    
                    const userIndex = users.findIndex(u => u.email === email);
                    
                    if (userIndex !== -1) {
                        // Update password
                        users[userIndex].password = newPassword;
                        usersData.users = users;
                        
                        // Save updated users
                        this.saveUsers(usersData);
                        
                        resolve({
                            success: true,
                            message: "Password reset successful"
                        });
                    } else {
                        reject({
                            success: false,
                            message: "User not found"
                        });
                    }
                } catch (error) {
                    reject({
                        success: false,
                        message: "Password reset failed"
                    });
                }
            }, 1000);
        });
    }
    
    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }
    
    // Check if user is authenticated
    isAuthenticated() {
        const isLoggedIn = localStorage.getItem('isLoggedIn');
        const userData = localStorage.getItem('userData');
        
        if (isLoggedIn !== 'true' || !userData) {
            return false;
        }
        
        // Check session timeout
        const lastActivity = localStorage.getItem('lastActivity');
        if (!lastActivity) return false;
        
        const now = new Date().getTime();
        const elapsed = now - parseInt(lastActivity);
        const sessionTimeout = 8 * 60 * 60 * 1000; // 8 hours
        
        if (elapsed > sessionTimeout) {
            this.logout();
            return false;
        }
        
        return true;
    }
    
    // Update user profile
    async updateProfile(userId, updates) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                try {
                    const usersData = this.loadUsers();
                    const users = usersData.users;
                    
                    const userIndex = users.findIndex(u => u.id === userId);
                    
                    if (userIndex === -1) {
                        reject({
                            success: false,
                            message: "User not found"
                        });
                        return;
                    }
                    
                    // Don't allow updating ID or role
                    const { id, role, ...safeUpdates } = updates;
                    
                    // Update user
                    users[userIndex] = {
                        ...users[userIndex],
                        ...safeUpdates
                    };
                    
                    // Save updated users
                    usersData.users = users;
                    this.saveUsers(usersData);
                    
                    // Update current user if it's the same user
                    if (this.currentUser && this.currentUser.id === userId) {
                        this.currentUser = { ...this.currentUser, ...safeUpdates };
                        localStorage.setItem('userData', JSON.stringify(this.currentUser));
                    }
                    
                    resolve({
                        success: true,
                        user: users[userIndex],
                        message: "Profile updated successfully"
                    });
                    
                } catch (error) {
                    reject({
                        success: false,
                        message: "Profile update failed"
                    });
                }
            }, 1000);
        });
    }
    
    // Change password
    async changePassword(userId, currentPassword, newPassword) {
        return new Promise((resolve, reject) => {
            setTimeout(() => {
                try {
                    const usersData = this.loadUsers();
                    const users = usersData.users;
                    
                    const userIndex = users.findIndex(u => u.id === userId);
                    
                    if (userIndex === -1) {
                        reject({
                            success: false,
                            message: "User not found"
                        });
                        return;
                    }
                    
                    // Verify current password
                    if (users[userIndex].password !== currentPassword) {
                        reject({
                            success: false,
                            message: "Current password is incorrect"
                        });
                        return;
                    }
                    
                    // Update password
                    users[userIndex].password = newPassword;
                    usersData.users = users;
                    
                    // Save updated users
                    this.saveUsers(usersData);
                    
                    resolve({
                        success: true,
                        message: "Password changed successfully"
                    });
                    
                } catch (error) {
                    reject({
                        success: false,
                        message: "Password change failed"
                    });
                }
            }, 1000);
        });
    }
    
    // Get all users (admin only)
    getAllUsers() {
        const usersData = this.loadUsers();
        return usersData.users.map(user => {
            const { password, ...userWithoutPassword } = user;
            return userWithoutPassword;
        });
    }
    
    // Get user by ID
    getUserById(userId) {
        const usersData = this.loadUsers();
        const user = usersData.users.find(u => u.id === userId);
        
        if (user) {
            const { password, ...userWithoutPassword } = user;
            return userWithoutPassword;
        }
        
        return null;
    }
}

// Create global auth instance
const auth = new AuthSystem();

// Export for use in other files
if (typeof module !== 'undefined' && module.exports) {
    module.exports = AuthSystem;
}
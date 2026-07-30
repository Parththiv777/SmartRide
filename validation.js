/* SmartRide Form Validation Module */

document.addEventListener("DOMContentLoaded", () => {
    initAuthForms();
    initContactForm();
});

function initAuthForms() {
    const registerForm = document.getElementById("registerForm");
    if (registerForm) {
        registerForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const name = document.getElementById("regName")?.value.trim();
            const email = document.getElementById("regEmail")?.value.trim();
            const phone = document.getElementById("regPhone")?.value.trim();
            const password = document.getElementById("regPassword")?.value;
            const confirmPassword = document.getElementById("regConfirmPassword")?.value;

            if (!name || !email || !phone || !password || !confirmPassword) {
                showToast("Please fill in all required fields", "danger");
                return;
            }

            if (password !== confirmPassword) {
                showToast("Passwords do not match", "danger");
                return;
            }

            if (password.length < 6) {
                showToast("Password must be at least 6 characters long", "warning");
                return;
            }

            // Save user to storage & set active session
            const users = JSON.parse(localStorage.getItem("smartride_users")) || [];
            if (users.find(u => u.email === email)) {
                showToast("User with this email already exists", "warning");
                return;
            }

            const newUser = { name, email, phone, role: "user" };
            users.push(newUser);
            localStorage.setItem("smartride_users", JSON.stringify(users));
            localStorage.setItem("smartride_active_user", JSON.stringify(newUser));

            showToast("Registration Successful! Logging in...", "success");
            setTimeout(() => {
                window.location.href = "index.html";
            }, 1200);
        });
    }

    const loginForm = document.getElementById("loginForm");
    if (loginForm) {
        loginForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const email = document.getElementById("loginEmail")?.value.trim();
            const password = document.getElementById("loginPassword")?.value;

            if (!email || !password) {
                showToast("Please enter email and password", "danger");
                return;
            }

            // Check if admin demo credentials
            if (email === "admin@smartride.com" && password === "admin123") {
                const adminUser = { name: "System Admin", email: "admin@smartride.com", role: "admin" };
                localStorage.setItem("smartride_active_user", JSON.stringify(adminUser));
                showToast("Admin Login Successful!", "success");
                setTimeout(() => window.location.href = "admin.html", 1000);
                return;
            }

            const users = JSON.parse(localStorage.getItem("smartride_users")) || [];
            const user = users.find(u => u.email === email);

            if (user) {
                localStorage.setItem("smartride_active_user", JSON.stringify(user));
                showToast(`Welcome back, ${user.name}!`, "success");
                setTimeout(() => window.location.href = "index.html", 1000);
            } else {
                // Default user fallback
                const defaultUser = { name: email.split("@")[0], email: email, role: "user" };
                localStorage.setItem("smartride_active_user", JSON.stringify(defaultUser));
                showToast(`Login Successful!`, "success");
                setTimeout(() => window.location.href = "index.html", 1000);
            }
        });
    }
}

function loginAsAdminDemo() {
    const adminUser = { name: "System Admin", email: "admin@smartride.com", role: "admin" };
    localStorage.setItem("smartride_active_user", JSON.stringify(adminUser));
    showToast("Logged in as Admin", "info");
    setTimeout(() => window.location.href = "admin.html", 1000);
}

function loginAsUserDemo() {
    const defaultUser = { name: "John Doe", email: "user@smartride.com", phone: "9876543210", role: "user" };
    localStorage.setItem("smartride_active_user", JSON.stringify(defaultUser));
    showToast("Logged in as User Demo", "info");
    setTimeout(() => window.location.href = "index.html", 1000);
}

function initContactForm() {
    const contactForm = document.getElementById("contactForm");
    if (contactForm) {
        contactForm.addEventListener("submit", (e) => {
            e.preventDefault();
            showToast("Thank you! Your message has been sent. We will get back to you shortly.", "success");
            contactForm.reset();
        });
    }
}

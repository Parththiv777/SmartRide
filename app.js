/* SmartRide Core App Utilities */

document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    renderNavbar();
    initBackToTop();
    initCounters();
    initSearchSuggestions();
});

/* Theme Switcher */
function initTheme() {
    const savedTheme = localStorage.getItem("smartride_theme") || "light";
    setTheme(savedTheme);

    const themeToggleBtns = document.querySelectorAll(".theme-toggle-btn");
    themeToggleBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            const currentTheme = document.documentElement.getAttribute("data-bs-theme");
            const newTheme = currentTheme === "dark" ? "light" : "dark";
            setTheme(newTheme);
        });
    });
}

function setTheme(theme) {
    document.documentElement.setAttribute("data-bs-theme", theme);
    localStorage.setItem("smartride_theme", theme);
    const icons = document.querySelectorAll(".theme-toggle-btn i");
    icons.forEach(icon => {
        if (theme === "dark") {
            icon.className = "bi bi-sun-fill text-warning";
        } else {
            icon.className = "bi bi-moon-stars-fill text-primary";
        }
    });
}

/* Navbar Dynamic Auth Render */
function renderNavbar() {
    const currentUser = JSON.parse(localStorage.getItem("smartride_active_user"));
    const authArea = document.getElementById("navAuthArea");
    if (!authArea) return;

    if (currentUser) {
        authArea.innerHTML = `
            <div class="dropdown">
                <button class="btn btn-outline-primary dropdown-toggle d-flex align-items-center gap-2 fw-semibold rounded-pill px-3" type="button" data-bs-toggle="dropdown">
                    <i class="bi bi-person-circle fs-5"></i>
                    <span>${currentUser.name}</span>
                </button>
                <ul class="dropdown-menu dropdown-menu-end glass-card border-0 shadow-lg mt-2">
                    <li><a class="dropdown-item fw-medium py-2" href="mybookings.html"><i class="bi bi-ticket-perforated me-2 text-primary"></i> My Bookings</a></li>
                    ${currentUser.role === 'admin' ? `<li><a class="dropdown-item fw-medium py-2 text-warning" href="admin.html"><i class="bi bi-speedometer2 me-2"></i> Admin Panel</a></li>` : ''}
                    <li><hr class="dropdown-divider"></li>
                    <li><button class="dropdown-item fw-medium py-2 text-danger" onclick="logoutUser()"><i class="bi bi-box-arrow-right me-2"></i> Logout</button></li>
                </ul>
            </div>
        `;
    } else {
        authArea.innerHTML = `
            <a href="login.html" class="btn btn-outline-primary fw-semibold rounded-pill px-4 me-2">Login</a>
            <a href="register.html" class="btn btn-primary-custom rounded-pill px-4">Register</a>
        `;
    }
}

function logoutUser() {
    localStorage.removeItem("smartride_active_user");
    showToast("Logged out successfully", "info");
    setTimeout(() => {
        window.location.href = "index.html";
    }, 1000);
}

/* Toast Notification Utility */
function showToast(message, type = "success") {
    let container = document.getElementById("toastContainer");
    if (!container) {
        container = document.createElement("div");
        container.id = "toastContainer";
        document.body.appendChild(container);
    }

    const bgClass = type === "success" ? "bg-success" : 
                    type === "danger" ? "bg-danger" : 
                    type === "warning" ? "bg-warning text-dark" : "bg-primary";

    const iconClass = type === "success" ? "bi-check-circle-fill" :
                      type === "danger" ? "bi-x-circle-fill" :
                      type === "warning" ? "bi-exclamation-triangle-fill" : "bi-info-circle-fill";

    const toastId = "toast-" + Date.now();
    const toastHtml = `
        <div id="${toastId}" class="toast align-items-center text-white ${bgClass} border-0 shadow-lg mb-2 show animate-fade-in" role="alert" aria-live="assertive" aria-atomic="true">
            <div class="d-flex">
                <div class="toast-body d-flex align-items-center gap-2 fw-semibold fs-6">
                    <i class="bi ${iconClass} fs-5"></i>
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
            </div>
        </div>
    `;

    container.insertAdjacentHTML("beforeend", toastHtml);
    setTimeout(() => {
        const el = document.getElementById(toastId);
        if (el) el.remove();
    }, 4000);
}

/* Back to Top Button */
function initBackToTop() {
    const btn = document.getElementById("backToTopBtn");
    if (!btn) return;

    window.addEventListener("scroll", () => {
        if (window.scrollY > 300) {
            btn.classList.add("show");
        } else {
            btn.classList.remove("show");
        }
    });

    btn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

/* Animated Counters */
function initCounters() {
    const counters = document.querySelectorAll(".counter-value");
    if (counters.length === 0) return;

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const target = entry.target;
                const endVal = parseInt(target.getAttribute("data-target"));
                let startVal = 0;
                const duration = 1500;
                const step = Math.ceil(endVal / (duration / 20));

                const timer = setInterval(() => {
                    startVal += step;
                    if (startVal >= endVal) {
                        target.innerText = endVal.toLocaleString() + "+";
                        clearInterval(timer);
                    } else {
                        target.innerText = startVal.toLocaleString();
                    }
                }, 20);

                obs.unobserve(target);
            }
        });
    }, { threshold: 0.5 });

    counters.forEach(c => observer.observe(c));
}

/* City Search Auto-suggestions */
function initSearchSuggestions() {
    const fromInput = document.getElementById("searchFrom");
    const toInput = document.getElementById("searchTo");
    if (!fromInput || !toInput) return;

    const cities = INITIAL_CITIES;

    const createDatalist = (id) => {
        let dl = document.getElementById(id);
        if (!dl) {
            dl = document.createElement("datalist");
            dl.id = id;
            cities.forEach(c => {
                const opt = document.createElement("option");
                opt.value = c;
                dl.appendChild(opt);
            });
            document.body.appendChild(dl);
        }
        return id;
    };

    fromInput.setAttribute("list", createDatalist("citiesListFrom"));
    toInput.setAttribute("list", createDatalist("citiesListTo"));
}

/* Swap From and To cities */
function swapCities() {
    const fromInput = document.getElementById("searchFrom");
    const toInput = document.getElementById("searchTo");
    if (fromInput && toInput) {
        const temp = fromInput.value;
        fromInput.value = toInput.value;
        toInput.value = temp;
    }
}

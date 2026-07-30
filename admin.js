/* SmartRide Admin Dashboard Logic */

document.addEventListener("DOMContentLoaded", () => {
    if (window.location.pathname.includes("admin.html")) {
        initAdminDashboard();
    }
});

let adminBuses = [];
let adminBookings = [];
let adminUsers = [];

function initAdminDashboard() {
    // Auth Check
    const activeUser = JSON.parse(localStorage.getItem("smartride_active_user"));
    if (!activeUser || activeUser.role !== "admin") {
        showToast("Admin access required. Please login with admin credentials.", "danger");
        setTimeout(() => window.location.href = "login.html", 1500);
        return;
    }

    refreshAdminData();
    renderKPIs();
    renderBusesTable();
    renderBookingsTable();
    renderUsersTable();
    setupAdminTabs();
}

function refreshAdminData() {
    adminBuses = getBuses();
    adminBookings = getBookings();
    adminUsers = JSON.parse(localStorage.getItem("smartride_users")) || [];
}

function renderKPIs() {
    document.getElementById("kpiTotalBuses").innerText = adminBuses.length;
    
    // Count unique routes
    const routes = new Set(adminBuses.map(b => `${b.from}-${b.to}`));
    document.getElementById("kpiTotalRoutes").innerText = routes.size;

    document.getElementById("kpiTotalBookings").innerText = adminBookings.length;

    const totalRev = adminBookings
        .filter(b => b.bookingStatus !== "Cancelled")
        .reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    document.getElementById("kpiTotalRevenue").innerText = `₹${totalRev.toLocaleString()}`;

    document.getElementById("kpiRegisteredUsers").innerText = adminUsers.length;
}

function setupAdminTabs() {
    const navItems = document.querySelectorAll(".admin-nav-item");
    navItems.forEach(item => {
        item.addEventListener("click", (e) => {
            e.preventDefault();
            navItems.forEach(n => n.classList.remove("active"));
            item.classList.add("active");

            const targetSection = item.getAttribute("data-section");
            document.querySelectorAll(".admin-section").forEach(sec => sec.classList.add("d-none"));
            document.getElementById(`sec-${targetSection}`)?.classList.remove("d-none");
        });
    });
}

function renderBusesTable() {
    const tbody = document.getElementById("adminBusesTableBody");
    if (!tbody) return;

    tbody.innerHTML = adminBuses.map(b => `
        <tr>
            <td class="fw-bold">${b.id}</td>
            <td>
                <div class="fw-bold">${b.name}</div>
                <small class="text-muted">${b.operator}</small>
            </td>
            <td><span class="badge bg-primary-light text-primary">${b.type}</span></td>
            <td class="fw-semibold">${b.from} → ${b.to}</td>
            <td>${b.departure} - ${b.arrival}</td>
            <td class="fw-bold text-success">₹${b.price}</td>
            <td><span class="badge bg-warning text-dark"><i class="bi bi-star-fill me-1"></i>${b.rating}</span></td>
            <td>
                <button class="btn btn-sm btn-outline-primary me-1" onclick="openEditBusModal('${b.id}')"><i class="bi bi-pencil-fill"></i></button>
                <button class="btn btn-sm btn-outline-danger" onclick="deleteBusAdmin('${b.id}')"><i class="bi bi-trash-fill"></i></button>
            </td>
        </tr>
    `).join('');
}

function renderBookingsTable() {
    const tbody = document.getElementById("adminBookingsTableBody");
    if (!tbody) return;

    tbody.innerHTML = adminBookings.map(b => `
        <tr>
            <td class="fw-bold text-primary">${b.bookingId}</td>
            <td>${b.busName}</td>
            <td>${b.route}</td>
            <td>${b.travelDate}</td>
            <td>${b.passengers ? b.passengers[0]?.name : 'N/A'}</td>
            <td><span class="badge bg-info text-dark">${b.seats ? b.seats.join(", ") : 'N/A'}</span></td>
            <td class="fw-bold text-success">₹${b.totalAmount}</td>
            <td>
                <span class="badge ${b.bookingStatus === 'Confirmed' ? 'bg-success' : (b.bookingStatus === 'Completed' ? 'bg-primary' : 'bg-danger')}">
                    ${b.bookingStatus}
                </span>
            </td>
            <td>
                ${b.bookingStatus === 'Confirmed' ? `
                    <button class="btn btn-sm btn-outline-danger" onclick="cancelAdminBooking('${b.bookingId}')">Cancel</button>
                ` : '<span class="text-muted small">No action</span>'}
            </td>
        </tr>
    `).join('');
}

function renderUsersTable() {
    const tbody = document.getElementById("adminUsersTableBody");
    if (!tbody) return;

    tbody.innerHTML = adminUsers.map((u, idx) => `
        <tr>
            <td>${idx + 1}</td>
            <td class="fw-bold">${u.name}</td>
            <td>${u.email}</td>
            <td>${u.phone || 'N/A'}</td>
            <td><span class="badge ${u.role === 'admin' ? 'bg-warning text-dark' : 'bg-secondary'}">${u.role.toUpperCase()}</span></td>
        </tr>
    `).join('');
}

function saveBusModalSubmit(e) {
    e.preventDefault();
    const idInput = document.getElementById("modalBusId").value;
    const name = document.getElementById("modalBusName").value;
    const operator = document.getElementById("modalBusOperator").value;
    const type = document.getElementById("modalBusType").value;
    const number = document.getElementById("modalBusNumber").value;
    const from = document.getElementById("modalBusFrom").value;
    const to = document.getElementById("modalBusTo").value;
    const departure = document.getElementById("modalBusDeparture").value;
    const arrival = document.getElementById("modalBusArrival").value;
    const price = parseInt(document.getElementById("modalBusPrice").value);

    let buses = getBuses();

    if (idInput) {
        // Edit existing
        const idx = buses.findIndex(b => b.id === idInput);
        if (idx !== -1) {
            buses[idx] = { ...buses[idx], name, operator, type, number, from, to, departure, arrival, price };
            showToast("Bus updated successfully!", "success");
        }
    } else {
        // Create new
        const newBus = {
            id: "BUS-" + Math.floor(100 + Math.random() * 900),
            name, operator, type, number, from, to, departure, arrival, price,
            duration: "06h 00m",
            availableSeats: 30,
            totalSeats: 36,
            rating: 4.5,
            amenities: ["AC", "Charging Port", "Water Bottle"],
            boardingPoints: [`${from} Main Stand (08:00 PM)`],
            droppingPoints: [`${to} Central Terminal (06:00 AM)`]
        };
        buses.unshift(newBus);
        showToast("New bus added successfully!", "success");
    }

    saveBuses(buses);
    refreshAdminData();
    renderKPIs();
    renderBusesTable();

    const modalElem = document.getElementById("addEditBusModal");
    const modal = bootstrap.Modal.getInstance(modalElem);
    if (modal) modal.hide();
}

function openAddBusModal() {
    document.getElementById("busModalTitle").innerText = "Add New Bus";
    document.getElementById("addEditBusForm").reset();
    document.getElementById("modalBusId").value = "";
    const modal = new bootstrap.Modal(document.getElementById("addEditBusModal"));
    modal.show();
}

function openEditBusModal(busId) {
    const bus = adminBuses.find(b => b.id === busId);
    if (!bus) return;

    document.getElementById("busModalTitle").innerText = "Edit Bus Details";
    document.getElementById("modalBusId").value = bus.id;
    document.getElementById("modalBusName").value = bus.name;
    document.getElementById("modalBusOperator").value = bus.operator;
    document.getElementById("modalBusType").value = bus.type;
    document.getElementById("modalBusNumber").value = bus.number;
    document.getElementById("modalBusFrom").value = bus.from;
    document.getElementById("modalBusTo").value = bus.to;
    document.getElementById("modalBusDeparture").value = bus.departure;
    document.getElementById("modalBusArrival").value = bus.arrival;
    document.getElementById("modalBusPrice").value = bus.price;

    const modal = new bootstrap.Modal(document.getElementById("addEditBusModal"));
    modal.show();
}

function deleteBusAdmin(busId) {
    if (confirm(`Are you sure you want to delete bus ${busId}?`)) {
        let buses = getBuses().filter(b => b.id !== busId);
        saveBuses(buses);
        showToast(`Bus ${busId} deleted successfully`, "info");
        refreshAdminData();
        renderKPIs();
        renderBusesTable();
    }
}

function cancelAdminBooking(bookingId) {
    if (confirm(`Cancel booking ${bookingId} as admin?`)) {
        updateBookingStatus(bookingId, "Cancelled");
        showToast(`Booking ${bookingId} cancelled`, "info");
        refreshAdminData();
        renderKPIs();
        renderBookingsTable();
    }
}

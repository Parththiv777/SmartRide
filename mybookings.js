/* SmartRide My Bookings Logic */

document.addEventListener("DOMContentLoaded", () => {
    if (window.location.pathname.includes("mybookings.html")) {
        initMyBookingsPage();
    }
});

let userBookings = [];

function initMyBookingsPage() {
    userBookings = getBookings();
    renderBookingsList(userBookings);
    setupBookingTabs();
}

function setupBookingTabs() {
    const tabs = document.querySelectorAll(".booking-tab-btn");
    tabs.forEach(tab => {
        tab.addEventListener("click", () => {
            tabs.forEach(t => t.classList.remove("active", "btn-primary"));
            tabs.forEach(t => t.classList.add("btn-outline-primary"));

            tab.classList.remove("btn-outline-primary");
            tab.classList.add("active", "btn-primary");

            const filter = tab.getAttribute("data-filter");
            if (filter === "all") {
                renderBookingsList(userBookings);
            } else {
                const filtered = userBookings.filter(b => b.bookingStatus.toLowerCase() === filter.toLowerCase());
                renderBookingsList(filtered);
            }
        });
    });
}

function renderBookingsList(bookings) {
    const container = document.getElementById("myBookingsContainer");
    if (!container) return;

    if (!bookings || bookings.length === 0) {
        container.innerHTML = `
            <div class="text-center py-5 glass-card">
                <i class="bi bi-ticket-perforated text-muted display-1"></i>
                <h4 class="mt-3 fw-bold">No Bookings Found</h4>
                <p class="text-muted">You haven't booked any bus tickets yet. Start exploring available routes!</p>
                <a href="buses.html" class="btn btn-primary-custom rounded-pill px-4">Book Bus Ticket</a>
            </div>
        `;
        return;
    }

    container.innerHTML = bookings.map(b => {
        const isConfirmed = b.bookingStatus === "Confirmed";
        const isCompleted = b.bookingStatus === "Completed";
        const isCancelled = b.bookingStatus === "Cancelled";

        const badgeClass = isConfirmed ? "bg-success" : 
                           isCompleted ? "bg-primary" : "bg-danger";

        return `
            <div class="glass-card p-4 mb-4 animate-fade-in">
                <div class="row align-items-center">
                    <div class="col-md-8 mb-3 mb-md-0">
                        <div class="d-flex align-items-center gap-3 mb-2">
                            <span class="badge ${badgeClass} fs-6 px-3 py-2 rounded-pill"><i class="bi bi-check-circle-fill me-1"></i>${b.bookingStatus}</span>
                            <span class="fw-bold text-muted">ID: <span class="text-primary">${b.bookingId}</span></span>
                            <small class="text-muted"><i class="bi bi-clock me-1"></i>Booked on: ${b.bookedAt || '2026-07-25'}</small>
                        </div>
                        <h4 class="fw-bold mb-1">${b.busName}</h4>
                        <div class="d-flex flex-wrap align-items-center gap-3 text-muted fw-semibold mt-2">
                            <div><i class="bi bi-geo-alt-fill text-danger me-1"></i>Route: <span class="text-main">${b.route}</span></div>
                            <div><i class="bi bi-calendar-event text-primary me-1"></i>Date: <span class="text-main">${b.travelDate}</span></div>
                            <div><i class="bi bi-clock-fill text-warning me-1"></i>Time: <span class="text-main">${b.departureTime}</span></div>
                        </div>
                        <div class="mt-3">
                            <small class="text-muted d-block">Passenger(s): <strong>${b.passengers.map(p => p.name).join(", ")}</strong></small>
                            <small class="text-muted d-block">Seats: <span class="badge bg-primary-light text-primary fw-bold">${b.seats.join(", ")}</span></small>
                        </div>
                    </div>

                    <div class="col-md-4 text-md-end border-start-md">
                        <div class="mb-3">
                            <small class="text-muted d-block">Total Paid</small>
                            <h3 class="fw-bold text-success mb-0">₹${b.totalAmount}</h3>
                            <small class="text-muted">${b.paymentMethod || 'UPI'}</small>
                        </div>
                        <div class="d-flex flex-column gap-2">
                            <button class="btn btn-outline-primary rounded-pill w-100 fw-semibold" onclick="viewTicketModal('${b.bookingId}')">
                                <i class="bi bi-eye me-1"></i> View / Print Ticket
                            </button>
                            ${isConfirmed ? `
                                <button class="btn btn-outline-danger rounded-pill w-100 fw-semibold" onclick="cancelUserBooking('${b.bookingId}')">
                                    <i class="bi bi-x-circle me-1"></i> Cancel Booking
                                </button>
                            ` : ''}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

function viewTicketModal(bookingId) {
    const booking = userBookings.find(b => b.bookingId === bookingId);
    if (!booking) return;

    document.getElementById("modalTicketId").innerText = booking.bookingId;
    document.getElementById("modalTicketBusName").innerText = booking.busName;
    document.getElementById("modalTicketRoute").innerText = booking.route;
    document.getElementById("modalTicketDate").innerText = booking.travelDate;
    document.getElementById("modalTicketSeats").innerText = booking.seats.join(", ");
    document.getElementById("modalTicketPassengers").innerText = booking.passengers.map(p => `${p.name} (${p.age}, ${p.gender})`).join("; ");
    document.getElementById("modalTicketAmount").innerText = `₹${booking.totalAmount}`;
    document.getElementById("modalTicketStatus").innerText = booking.bookingStatus;

    const modal = new bootstrap.Modal(document.getElementById("ticketModal"));
    modal.show();
}

function cancelUserBooking(bookingId) {
    if (confirm(`Are you sure you want to cancel booking ${bookingId}? A 90% refund (10% cancellation charge) will be processed.`)) {
        if (updateBookingStatus(bookingId, "Cancelled")) {
            showToast(`Booking ${bookingId} has been cancelled. Refund will be credited within 24-48 hours.`, "info");
            initMyBookingsPage();
        }
    }
}

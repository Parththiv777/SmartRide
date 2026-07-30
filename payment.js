/* SmartRide Payment Gateway & E-Ticket Generator */

let finalBooking = null;
let timerInterval = null;

document.addEventListener("DOMContentLoaded", () => {
    if (window.location.pathname.includes("payment.html")) {
        initPaymentPage();
    }
});

function initPaymentPage() {
    const draftData = sessionStorage.getItem("smartride_booking_draft");
    if (!draftData) {
        showToast("No active booking session found", "warning");
        setTimeout(() => window.location.href = "buses.html", 1500);
        return;
    }

    finalBooking = JSON.parse(draftData);
    const buses = getBuses();
    const bus = buses.find(b => b.id === finalBooking.busId) || buses[0];
    finalBooking.bus = bus;

    renderPaymentSummary();
    startCountdownTimer(300); // 5 minutes
    setupPaymentOptions();
}

function renderPaymentSummary() {
    if (!finalBooking) return;

    document.getElementById("payBusName").innerText = finalBooking.bus.name;
    document.getElementById("payRoute").innerText = `${finalBooking.bus.from} → ${finalBooking.bus.to}`;
    document.getElementById("payDate").innerText = finalBooking.travelDate;
    document.getElementById("paySeats").innerText = finalBooking.seats.join(", ");
    document.getElementById("payTotalAmount").innerText = `₹${finalBooking.fareDetails.totalAmount}`;
}

function startCountdownTimer(durationSeconds) {
    let timer = durationSeconds;
    const timerElem = document.getElementById("payTimerDisplay");
    if (!timerElem) return;

    timerInterval = setInterval(() => {
        const minutes = Math.floor(timer / 60);
        const seconds = timer % 60;

        timerElem.innerText = `${minutes < 10 ? '0' : ''}${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

        if (--timer < 0) {
            clearInterval(timerInterval);
            showToast("Payment session expired. Please try again.", "danger");
            setTimeout(() => window.location.href = "buses.html", 2000);
        }
    }, 1000);
}

function setupPaymentOptions() {
    const optionBtns = document.querySelectorAll(".payment-opt-btn");
    optionBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            optionBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const method = btn.getAttribute("data-method");
            document.querySelectorAll(".payment-method-panel").forEach(p => p.classList.add("d-none"));

            const panel = document.getElementById(`panel-${method}`);
            if (panel) panel.classList.remove("d-none");
        });
    });
}

function processPayment(methodName) {
    clearInterval(timerInterval);

    // Show processing modal / overlay
    const overlay = document.getElementById("paymentProcessingOverlay");
    if (overlay) overlay.classList.remove("d-none");

    setTimeout(() => {
        if (overlay) overlay.classList.add("d-none");

        // Generate Booking ID
        const bookingId = "SR-" + Math.floor(100000 + Math.random() * 900000);

        const newBookingRecord = {
            bookingId: bookingId,
            busId: finalBooking.bus.id,
            busName: finalBooking.bus.name,
            busNumber: finalBooking.bus.number,
            route: `${finalBooking.bus.from} → ${finalBooking.bus.to}`,
            travelDate: finalBooking.travelDate,
            departureTime: finalBooking.bus.departure,
            arrivalTime: finalBooking.bus.arrival,
            boardingPoint: finalBooking.boardingPoint,
            droppingPoint: finalBooking.droppingPoint,
            seats: finalBooking.seats,
            passengers: finalBooking.passengers,
            totalAmount: finalBooking.fareDetails.totalAmount,
            paymentMethod: methodName,
            bookingStatus: "Confirmed",
            bookedAt: new Date().toLocaleString()
        };

        saveBooking(newBookingRecord);

        // Hide checkout section, show success & e-ticket section
        document.getElementById("checkoutSection")?.classList.add("d-none");
        const successSection = document.getElementById("ticketSuccessSection");
        if (successSection) {
            successSection.classList.remove("d-none");
            renderGeneratedTicket(newBookingRecord);
        }

        sessionStorage.removeItem("smartride_booking_draft");
        showToast("Payment Successful! Ticket Issued.", "success");
    }, 2500);
}

function renderGeneratedTicket(booking) {
    document.getElementById("ticketBookingId").innerText = booking.bookingId;
    document.getElementById("ticketBusName").innerText = booking.busName;
    document.getElementById("ticketBusNo").innerText = booking.busNumber;
    document.getElementById("ticketRoute").innerText = booking.route;
    document.getElementById("ticketTravelDate").innerText = booking.travelDate;
    document.getElementById("ticketTime").innerText = `${booking.departureTime} - ${booking.arrivalTime}`;
    document.getElementById("ticketSeats").innerText = booking.seats.join(", ");
    document.getElementById("ticketBoarding").innerText = booking.boardingPoint;
    document.getElementById("ticketAmount").innerText = `₹${booking.totalAmount}`;
    document.getElementById("ticketPassengerName").innerText = booking.passengers[0].name;

    // Generate Barcode SVG simulation
    const barcodeElem = document.getElementById("ticketBarcode");
    if (barcodeElem) {
        barcodeElem.innerHTML = `
            <svg width="220" height="50">
                <rect x="5" y="5" width="4" height="40" fill="#0f172a"/>
                <rect x="12" y="5" width="2" height="40" fill="#0f172a"/>
                <rect x="18" y="5" width="6" height="40" fill="#0f172a"/>
                <rect x="28" y="5" width="3" height="40" fill="#0f172a"/>
                <rect x="35" y="5" width="5" height="40" fill="#0f172a"/>
                <rect x="44" y="5" width="2" height="40" fill="#0f172a"/>
                <rect x="50" y="5" width="6" height="40" fill="#0f172a"/>
                <rect x="60" y="5" width="4" height="40" fill="#0f172a"/>
                <rect x="68" y="5" width="2" height="40" fill="#0f172a"/>
                <rect x="75" y="5" width="5" height="40" fill="#0f172a"/>
                <rect x="85" y="5" width="3" height="40" fill="#0f172a"/>
                <rect x="92" y="5" width="6" height="40" fill="#0f172a"/>
                <rect x="102" y="5" width="2" height="40" fill="#0f172a"/>
                <rect x="110" y="5" width="5" height="40" fill="#0f172a"/>
                <rect x="120" y="5" width="3" height="40" fill="#0f172a"/>
                <rect x="128" y="5" width="6" height="40" fill="#0f172a"/>
                <rect x="140" y="5" width="2" height="40" fill="#0f172a"/>
                <rect x="148" y="5" width="4" height="40" fill="#0f172a"/>
                <rect x="156" y="5" width="6" height="40" fill="#0f172a"/>
                <rect x="168" y="5" width="3" height="40" fill="#0f172a"/>
                <rect x="175" y="5" width="5" height="40" fill="#0f172a"/>
                <rect x="185" y="5" width="2" height="40" fill="#0f172a"/>
                <rect x="192" y="5" width="6" height="40" fill="#0f172a"/>
                <rect x="202" y="5" width="4" height="40" fill="#0f172a"/>
            </svg>
        `;
    }
}

function printTicket() {
    window.print();
}

function downloadTicket() {
    showToast("Downloading SmartRide E-Ticket HTML...", "info");
    const ticketHtml = document.getElementById("printableTicket")?.outerHTML;
    if (!ticketHtml) return;

    const blob = new Blob([`
        <!DOCTYPE html>
        <html>
        <head>
            <title>SmartRide E-Ticket</title>
            <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css">
            <style>body { padding: 40px; font-family: sans-serif; }</style>
        </head>
        <body>${ticketHtml}</body>
        </html>
    `], { type: "text/html" });

    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `SmartRide_Ticket_${document.getElementById("ticketBookingId")?.innerText}.html`;
    a.click();
}

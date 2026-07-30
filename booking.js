/* SmartRide Passenger Details & Booking Summary Logic */

let bookingDraft = null;
let currentBus = null;
let discountPercent = 0;
let flatDiscount = 0;

document.addEventListener("DOMContentLoaded", () => {
    if (window.location.pathname.includes("booking.html")) {
        initBookingDetailsPage();
    }
});

function initBookingDetailsPage() {
    const draftData = sessionStorage.getItem("smartride_booking_draft");
    if (!draftData) {
        showToast("No active booking session found. Redirecting to bus search.", "warning");
        setTimeout(() => {
            window.location.href = "buses.html";
        }, 1500);
        return;
    }

    bookingDraft = JSON.parse(draftData);
    const buses = getBuses();
    currentBus = buses.find(b => b.id === bookingDraft.busId) || buses[0];

    renderBookingSummaryHeader();
    renderPassengerForm();
    calculatePriceBreakdown();
}

function renderBookingSummaryHeader() {
    if (!currentBus || !bookingDraft) return;

    document.getElementById("summaryBusName").innerText = currentBus.name;
    document.getElementById("summaryRoute").innerText = `${currentBus.from} → ${currentBus.to}`;
    document.getElementById("summaryDate").innerText = bookingDraft.travelDate;
    document.getElementById("summaryBoarding").innerText = bookingDraft.boardingPoint || currentBus.boardingPoints[0];
    document.getElementById("summaryDropping").innerText = bookingDraft.droppingPoint || currentBus.droppingPoints[0];
    document.getElementById("summarySeats").innerText = bookingDraft.seats.join(", ");
}

function renderPassengerForm() {
    const container = document.getElementById("passengerFormsContainer");
    if (!container || !bookingDraft) return;

    // Pre-fill active logged in user details for first passenger if available
    const activeUser = JSON.parse(localStorage.getItem("smartride_active_user")) || {};

    let html = "";
    bookingDraft.seats.forEach((seatNum, idx) => {
        const isFirst = idx === 0;
        html += `
            <div class="glass-card p-4 mb-4 animate-fade-in">
                <div class="d-flex align-items-center justify-content-between mb-3 border-bottom pb-2">
                    <h5 class="fw-bold mb-0 text-primary">
                        <i class="bi bi-person-fill me-2"></i>Passenger ${idx + 1} 
                        <span class="badge bg-primary-light text-primary ms-2">Seat ${seatNum}</span>
                    </h5>
                </div>
                <div class="row g-3">
                    <div class="col-md-6">
                        <label class="form-label fw-semibold">Full Name <span class="text-danger">*</span></label>
                        <input type="text" class="form-control pass-name" id="passName_${idx}" value="${isFirst ? (activeUser.name || '') : ''}" placeholder="e.g. Rahul Sharma" required>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label fw-semibold">Age <span class="text-danger">*</span></label>
                        <input type="number" class="form-control pass-age" id="passAge_${idx}" min="1" max="100" value="${isFirst ? '28' : '25'}" required>
                    </div>
                    <div class="col-md-3">
                        <label class="form-label fw-semibold">Gender <span class="text-danger">*</span></label>
                        <select class="form-select pass-gender" id="passGender_${idx}">
                            <option value="Male">Male</option>
                            <option value="Female">Female</option>
                            <option value="Other">Other</option>
                        </select>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label fw-semibold">Mobile Number <span class="text-danger">*</span></label>
                        <input type="tel" class="form-control pass-phone" id="passPhone_${idx}" value="${isFirst ? (activeUser.phone || '9876543210') : '9876543210'}" placeholder="10-digit mobile number" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label fw-semibold">Email Address <span class="text-danger">*</span></label>
                        <input type="email" class="form-control pass-email" id="passEmail_${idx}" value="${isFirst ? (activeUser.email || 'user@smartride.com') : 'user@smartride.com'}" placeholder="e.g. rahul@example.com" required>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label fw-semibold">ID Proof Type</label>
                        <select class="form-select pass-idtype" id="passIdType_${idx}">
                            <option value="Aadhaar Card">Aadhaar Card</option>
                            <option value="PAN Card">PAN Card</option>
                            <option value="Driving License">Driving License</option>
                            <option value="Passport">Passport</option>
                        </select>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label fw-semibold">ID Number</label>
                        <input type="text" class="form-control pass-idnum" id="passIdNum_${idx}" placeholder="e.g. XXXX-XXXX-1234">
                    </div>
                </div>
            </div>
        `;
    });

    container.innerHTML = html;
}

function applyPromoCode() {
    const input = document.getElementById("promoCodeInput")?.value.trim().toUpperCase();
    const msgContainer = document.getElementById("promoMessage");
    if (!input) return;

    if (input === "SMART20") {
        discountPercent = 0.20;
        flatDiscount = 0;
        if (msgContainer) {
            msgContainer.className = "text-success fw-semibold small mt-2";
            msgContainer.innerText = "🎉 Promo Code 'SMART20' applied! 20% discount applied.";
        }
    } else if (input === "FIRSTBUS") {
        flatDiscount = 100;
        discountPercent = 0;
        if (msgContainer) {
            msgContainer.className = "text-success fw-semibold small mt-2";
            msgContainer.innerText = "🎉 Promo Code 'FIRSTBUS' applied! ₹100 flat discount applied.";
        }
    } else {
        discountPercent = 0;
        flatDiscount = 0;
        if (msgContainer) {
            msgContainer.className = "text-danger fw-semibold small mt-2";
            msgContainer.innerText = "❌ Invalid promo code. Try 'SMART20' or 'FIRSTBUS'.";
        }
    }

    calculatePriceBreakdown();
}

function calculatePriceBreakdown() {
    if (!bookingDraft || !currentBus) return;

    const seatCount = bookingDraft.seats.length;
    const baseFare = seatCount * currentBus.price;
    const gst = Math.round(baseFare * 0.05); // 5% GST
    const serviceFee = 40;

    let discount = 0;
    if (discountPercent > 0) {
        discount = Math.round(baseFare * discountPercent);
    } else if (flatDiscount > 0) {
        discount = flatDiscount;
    }

    const totalAmount = Math.max(0, baseFare + gst + serviceFee - discount);

    document.getElementById("summaryBaseFare").innerText = `₹${baseFare}`;
    document.getElementById("summaryGST").innerText = `₹${gst}`;
    document.getElementById("summaryServiceFee").innerText = `₹${serviceFee}`;
    document.getElementById("summaryDiscount").innerText = `- ₹${discount}`;
    document.getElementById("summaryTotalAmount").innerText = `₹${totalAmount}`;

    bookingDraft.fareDetails = {
        baseFare,
        gst,
        serviceFee,
        discount,
        totalAmount
    };
}

function proceedToPayment() {
    // Collect passenger form values
    const passengers = [];
    let isValid = true;

    bookingDraft.seats.forEach((seatNum, idx) => {
        const name = document.getElementById(`passName_${idx}`)?.value.trim();
        const age = document.getElementById(`passAge_${idx}`)?.value.trim();
        const gender = document.getElementById(`passGender_${idx}`)?.value;
        const phone = document.getElementById(`passPhone_${idx}`)?.value.trim();
        const email = document.getElementById(`passEmail_${idx}`)?.value.trim();
        const idType = document.getElementById(`passIdType_${idx}`)?.value;
        const idNum = document.getElementById(`passIdNum_${idx}`)?.value.trim();

        if (!name || !age || !phone || !email) {
            isValid = false;
        }

        passengers.push({
            seat: seatNum,
            name,
            age,
            gender,
            phone,
            email,
            idType,
            idNum
        });
    });

    if (!isValid) {
        showToast("Please fill in all required passenger fields", "danger");
        return;
    }

    bookingDraft.passengers = passengers;
    sessionStorage.setItem("smartride_booking_draft", JSON.stringify(bookingDraft));
    window.location.href = "payment.html";
}

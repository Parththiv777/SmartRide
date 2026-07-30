/* SmartRide Interactive Seat Selection Logic */

let currentBus = null;
let selectedSeats = [];
let travelDate = "";

document.addEventListener("DOMContentLoaded", () => {
    if (window.location.pathname.includes("seats.html")) {
        initSeatSelectionPage();
    }
});

function initSeatSelectionPage() {
    const urlParams = new URLSearchParams(window.location.search);
    const busId = urlParams.get("busId") || "BUS-101";
    travelDate = urlParams.get("date") || new Date().toISOString().split("T")[0];

    const buses = getBuses();
    currentBus = buses.find(b => b.id === busId) || buses[0];

    renderBusInfoBar();
    renderBoardingDroppingPoints();
    renderSeatMap();
}

function renderBusInfoBar() {
    if (!currentBus) return;

    document.getElementById("seatBusName").innerText = currentBus.name;
    document.getElementById("seatBusRoute").innerText = `${currentBus.from} → ${currentBus.to}`;
    document.getElementById("seatBusTiming").innerText = `${currentBus.departure} - ${currentBus.arrival} (${currentBus.duration})`;
    document.getElementById("seatBusType").innerText = `${currentBus.type} (${currentBus.number})`;
    document.getElementById("seatTravelDate").innerText = travelDate;
    document.getElementById("seatPricePerTicket").innerText = `₹${currentBus.price}`;
}

function renderBoardingDroppingPoints() {
    const bSelect = document.getElementById("boardingPointSelect");
    const dSelect = document.getElementById("droppingPointSelect");

    if (bSelect && currentBus.boardingPoints) {
        bSelect.innerHTML = currentBus.boardingPoints.map(bp => `<option value="${bp}">${bp}</option>`).join('');
    }
    if (dSelect && currentBus.droppingPoints) {
        dSelect.innerHTML = currentBus.droppingPoints.map(dp => `<option value="${dp}">${dp}</option>`).join('');
    }
}

function renderSeatMap() {
    const containerLower = document.getElementById("seatLayoutLower");
    if (!containerLower) return;

    // Simulate booked & ladies seats deterministically
    const bookedSeats = ["L02", "L08", "L15", "U03", "U09"];
    const ladiesSeats = ["L03", "L07", "U04"];

    // 20 seats Lower Deck, 16 seats Upper Deck (if Sleeper/AC)
    let lowerHtml = '<div class="steering-wheel"><i class="bi bi-disc"></i> Driver</div>';
    
    // Lower Deck Rows
    for (let r = 1; r <= 5; r++) {
        lowerHtml += `<div class="seat-row">`;
        
        // Left 2 seats
        for (let c = 1; c <= 2; c++) {
            const seatNum = `L${(r - 1) * 4 + c < 10 ? '0' : ''}${(r - 1) * 4 + c}`;
            const isBooked = bookedSeats.includes(seatNum);
            const isLadies = ladiesSeats.includes(seatNum);
            const statusClass = isBooked ? 'booked' : (isLadies ? 'ladies' : 'available');

            lowerHtml += `
                <div class="seat ${statusClass}" data-seat="${seatNum}" onclick="toggleSeat('${seatNum}', ${isBooked})">
                    <span class="seat-num">${seatNum}</span>
                </div>
            `;
        }

        // Aisle space
        lowerHtml += `<div class="seat-aisle"></div>`;

        // Right 2 seats
        for (let c = 3; c <= 4; c++) {
            const seatNum = `L${(r - 1) * 4 + c < 10 ? '0' : ''}${(r - 1) * 4 + c}`;
            const isBooked = bookedSeats.includes(seatNum);
            const isLadies = ladiesSeats.includes(seatNum);
            const statusClass = isBooked ? 'booked' : (isLadies ? 'ladies' : 'available');

            lowerHtml += `
                <div class="seat ${statusClass}" data-seat="${seatNum}" onclick="toggleSeat('${seatNum}', ${isBooked})">
                    <span class="seat-num">${seatNum}</span>
                </div>
            `;
        }

        lowerHtml += `</div>`;
    }

    containerLower.innerHTML = lowerHtml;

    // Upper Deck (if applicable)
    const containerUpper = document.getElementById("seatLayoutUpper");
    if (containerUpper) {
        let upperHtml = '<div class="text-center text-muted fw-bold mb-3 small"><i class="bi bi-layers me-1"></i> UPPER DECK</div>';
        for (let r = 1; r <= 4; r++) {
            upperHtml += `<div class="seat-row">`;
            for (let c = 1; c <= 2; c++) {
                const seatNum = `U${(r - 1) * 4 + c < 10 ? '0' : ''}${(r - 1) * 4 + c}`;
                const isBooked = bookedSeats.includes(seatNum);
                const statusClass = isBooked ? 'booked' : 'available';

                upperHtml += `
                    <div class="seat sleeper-berth ${statusClass}" data-seat="${seatNum}" onclick="toggleSeat('${seatNum}', ${isBooked})">
                        <span class="seat-num">${seatNum}</span>
                    </div>
                `;
            }
            upperHtml += `<div class="seat-aisle"></div>`;
            for (let c = 3; c <= 4; c++) {
                const seatNum = `U${(r - 1) * 4 + c < 10 ? '0' : ''}${(r - 1) * 4 + c}`;
                const isBooked = bookedSeats.includes(seatNum);
                const statusClass = isBooked ? 'booked' : 'available';

                upperHtml += `
                    <div class="seat sleeper-berth ${statusClass}" data-seat="${seatNum}" onclick="toggleSeat('${seatNum}', ${isBooked})">
                        <span class="seat-num">${seatNum}</span>
                    </div>
                `;
            }
            upperHtml += `</div>`;
        }
        containerUpper.innerHTML = upperHtml;
    }
}

function toggleSeat(seatNum, isBooked) {
    if (isBooked) {
        showToast("This seat is already booked", "warning");
        return;
    }

    const idx = selectedSeats.indexOf(seatNum);
    if (idx !== -1) {
        selectedSeats.splice(idx, 1);
    } else {
        if (selectedSeats.length >= 6) {
            showToast("Maximum 6 seats allowed per booking", "warning");
            return;
        }
        selectedSeats.push(seatNum);
    }

    updateSeatUI();
}

function updateSeatUI() {
    document.querySelectorAll(".seat").forEach(el => {
        const sNum = el.getAttribute("data-seat");
        if (selectedSeats.includes(sNum)) {
            el.classList.add("selected");
        } else {
            el.classList.remove("selected");
        }
    });

    const countElem = document.getElementById("selectedSeatCount");
    const listElem = document.getElementById("selectedSeatsList");
    const totalElem = document.getElementById("selectedSeatsTotal");

    if (countElem) countElem.innerText = selectedSeats.length;
    if (listElem) listElem.innerText = selectedSeats.length > 0 ? selectedSeats.join(", ") : "None";

    const baseAmount = selectedSeats.length * currentBus.price;
    const taxAmount = Math.round(baseAmount * 0.05); // 5% GST
    const grandTotal = baseAmount + taxAmount;

    if (totalElem) totalElem.innerText = `₹${grandTotal}`;

    const btn = document.getElementById("btnProceedToBooking");
    if (btn) {
        btn.disabled = selectedSeats.length === 0;
    }
}

function proceedToPassengerDetails() {
    if (selectedSeats.length === 0) {
        showToast("Please select at least one seat to continue", "warning");
        return;
    }

    const boardingPoint = document.getElementById("boardingPointSelect")?.value || "";
    const droppingPoint = document.getElementById("droppingPointSelect")?.value || "";

    const bookingDraft = {
        busId: currentBus.id,
        travelDate: travelDate,
        seats: selectedSeats,
        boardingPoint: boardingPoint,
        droppingPoint: droppingPoint,
        basePrice: currentBus.price,
        totalSeats: selectedSeats.length
    };

    sessionStorage.setItem("smartride_booking_draft", JSON.stringify(bookingDraft));
    window.location.href = "booking.html";
}

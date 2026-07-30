/* SmartRide Search & Bus Filter Logic */

document.addEventListener("DOMContentLoaded", () => {
    if (window.location.pathname.includes("buses.html")) {
        initBusSearchPage();
    }
});

let allBuses = [];
let filteredBuses = [];

function initBusSearchPage() {
    allBuses = getBuses();
    
    // Parse URL params
    const urlParams = new URLSearchParams(window.location.search);
    const from = urlParams.get("from") || "";
    const to = urlParams.get("to") || "";
    const date = urlParams.get("date") || new Date().toISOString().split("T")[0];
    const passengers = urlParams.get("passengers") || "1";

    // Populate search bar inputs
    const fromElem = document.getElementById("searchFrom");
    const toElem = document.getElementById("searchTo");
    const dateElem = document.getElementById("searchDate");
    const passElem = document.getElementById("searchPassengers");

    if (fromElem) fromElem.value = from;
    if (toElem) toElem.value = to;
    if (dateElem) dateElem.value = date;
    if (passElem) passElem.value = passengers;

    // Display travel title header
    const headerTitle = document.getElementById("routeHeaderTitle");
    if (headerTitle) {
        headerTitle.innerHTML = from && to ? 
            `${from} <i class="bi bi-arrow-right text-primary px-2"></i> ${to}` : 
            "All Available Bus Routes";
    }

    const headerSub = document.getElementById("routeHeaderSub");
    if (headerSub) {
        headerSub.innerText = `${date} • ${passengers} Passenger(s)`;
    }

    // Attach Filter & Sort listeners
    setupFilterListeners();
    applyFilters();
}

function setupFilterListeners() {
    const filterInputs = document.querySelectorAll(".bus-filter-input");
    filterInputs.forEach(input => {
        input.addEventListener("change", applyFilters);
    });

    const priceSlider = document.getElementById("priceRangeSlider");
    const priceDisplay = document.getElementById("priceRangeDisplay");
    if (priceSlider && priceDisplay) {
        priceSlider.addEventListener("input", (e) => {
            priceDisplay.innerText = "₹" + e.target.value;
            applyFilters();
        });
    }

    const sortSelect = document.getElementById("sortBusesSelect");
    if (sortSelect) {
        sortSelect.addEventListener("change", applyFilters);
    }
}

function applyFilters() {
    const urlParams = new URLSearchParams(window.location.search);
    const from = (document.getElementById("searchFrom")?.value || urlParams.get("from") || "").toLowerCase().trim();
    const to = (document.getElementById("searchTo")?.value || urlParams.get("to") || "").toLowerCase().trim();

    let result = allBuses.filter(bus => {
        if (from && !bus.from.toLowerCase().includes(from)) return false;
        if (to && !bus.to.toLowerCase().includes(to)) return false;
        return true;
    });

    // Checkbox filters
    const typeAC = document.getElementById("filterAC")?.checked;
    const typeNonAC = document.getElementById("filterNonAC")?.checked;
    const typeSleeper = document.getElementById("filterSleeper")?.checked;
    const typeSeater = document.getElementById("filterSeater")?.checked;

    if (typeAC || typeNonAC || typeSleeper || typeSeater) {
        result = result.filter(bus => {
            const isAC = bus.type.includes("AC");
            const isNonAC = bus.type.includes("Non-AC");
            const isSleeper = bus.type.includes("Sleeper");
            const isSeater = bus.type.includes("Seater") || bus.type.includes("Semi");

            let matchesType = false;
            if (typeAC && isAC && !isNonAC) matchesType = true;
            if (typeNonAC && isNonAC) matchesType = true;
            if (typeSleeper && isSleeper) matchesType = true;
            if (typeSeater && isSeater) matchesType = true;

            return matchesType;
        });
    }

    // Departure time slot filters
    const slotMorning = document.getElementById("filterMorning")?.checked; // 06:00 - 12:00
    const slotAfternoon = document.getElementById("filterAfternoon")?.checked; // 12:00 - 18:00
    const slotNight = document.getElementById("filterNight")?.checked; // 18:00 - 06:00

    if (slotMorning || slotAfternoon || slotNight) {
        result = result.filter(bus => {
            const hour = parseInt(bus.departure.split(":")[0]);
            let match = false;
            if (slotMorning && hour >= 6 && hour < 12) match = true;
            if (slotAfternoon && hour >= 12 && hour < 18) match = true;
            if (slotNight && (hour >= 18 || hour < 6)) match = true;
            return match;
        });
    }

    // Price range slider
    const priceSlider = document.getElementById("priceRangeSlider");
    if (priceSlider) {
        const maxP = parseInt(priceSlider.value);
        result = result.filter(bus => bus.price <= maxP);
    }

    // Sort order
    const sortVal = document.getElementById("sortBusesSelect")?.value || "price-asc";
    result.sort((a, b) => {
        if (sortVal === "price-asc") return a.price - b.price;
        if (sortVal === "price-desc") return b.price - a.price;
        if (sortVal === "rating-desc") return b.rating - a.rating;
        if (sortVal === "departure-asc") return a.departure.localeCompare(b.departure);
        return 0;
    });

    filteredBuses = result;
    renderBusCards(filteredBuses);
}

function renderBusCards(buses) {
    const container = document.getElementById("busListContainer");
    const countBadge = document.getElementById("busCountBadge");
    if (!container) return;

    if (countBadge) countBadge.innerText = `${buses.length} Buses Found`;

    if (buses.length === 0) {
        container.innerHTML = `
            <div class="text-center py-5 glass-card">
                <i class="bi bi-bus-front text-muted display-1"></i>
                <h4 class="mt-3 fw-bold">No Buses Available</h4>
                <p class="text-muted">We couldn't find any buses matching your exact filters. Try adjusting your search or clearing filters.</p>
                <button class="btn btn-outline-primary rounded-pill px-4" onclick="resetFilters()">Reset All Filters</button>
            </div>
        `;
        return;
    }

    const dateVal = document.getElementById("searchDate")?.value || new Date().toISOString().split("T")[0];

    container.innerHTML = buses.map(bus => `
        <div class="bus-card mb-4 animate-fade-in">
            <div class="row align-items-center">
                <div class="col-md-4 mb-3 mb-md-0">
                    <div class="d-flex align-items-center gap-2 mb-1">
                        <h5 class="fw-bold mb-0 text-primary">${bus.name}</h5>
                    </div>
                    <div class="d-flex align-items-center gap-2 mb-2">
                        <span class="bus-badge-ac"><i class="bi bi-snow me-1"></i>${bus.type}</span>
                        <span class="bus-rating"><i class="bi bi-star-fill me-1"></i>${bus.rating}</span>
                        <small class="text-muted fw-semibold">(${bus.number})</small>
                    </div>
                    <div class="d-flex flex-wrap gap-1 mt-2">
                        ${bus.amenities.slice(0, 4).map(am => `
                            <span class="badge bg-body border text-muted fw-normal"><i class="bi bi-check2 text-success me-1"></i>${am}</span>
                        `).join('')}
                    </div>
                </div>

                <div class="col-md-5 mb-3 mb-md-0">
                    <div class="d-flex align-items-center justify-content-between text-center px-2">
                        <div>
                            <h4 class="fw-bold mb-0">${bus.departure}</h4>
                            <small class="text-muted fw-semibold">${bus.from}</small>
                        </div>
                        <div class="px-3">
                            <span class="badge bg-primary-light text-primary rounded-pill px-3 py-1 fw-bold">${bus.duration}</span>
                            <div class="border-top my-2" style="border-style: dashed !important; width: 80px;"></div>
                            <small class="text-muted d-block">Direct</small>
                        </div>
                        <div>
                            <h4 class="fw-bold mb-0">${bus.arrival}</h4>
                            <small class="text-muted fw-semibold">${bus.to}</small>
                        </div>
                    </div>
                </div>

                <div class="col-md-3 text-md-end border-start-md">
                    <div class="mb-2">
                        <small class="text-muted d-block">Starts from</small>
                        <h3 class="fw-bold text-success mb-0">₹${bus.price}</h3>
                    </div>
                    <small class="text-muted d-block mb-3"><i class="bi bi-person-fill text-primary"></i> <strong>${bus.availableSeats}</strong> Seats Available</small>
                    <a href="seats.html?busId=${bus.id}&date=${dateVal}" class="btn btn-primary-custom w-100 rounded-pill">
                        Select Seats <i class="bi bi-arrow-right ms-1"></i>
                    </a>
                </div>
            </div>
        </div>
    `).join('');
}

function resetFilters() {
    document.querySelectorAll(".bus-filter-input").forEach(input => {
        if (input.type === "checkbox") input.checked = false;
    });
    const priceSlider = document.getElementById("priceRangeSlider");
    if (priceSlider) priceSlider.value = 2000;
    applyFilters();
}

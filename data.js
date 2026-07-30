/* SmartRide Data Management & Seed Storage */

const INITIAL_CITIES = [
    "Mumbai", "Goa", "Delhi", "Manali", "Bangalore", 
    "Hyderabad", "Chennai", "Pune", "Ahmedabad", "Jaipur", "Kolkata"
];

const INITIAL_BUSES = [
    {
        id: "BUS-101",
        name: "IntrCity SmartBus Volvo 9600",
        operator: "IntrCity SmartBus",
        type: "AC Sleeper",
        number: "MH-12-SB-9988",
        from: "Mumbai",
        to: "Goa",
        departure: "20:30",
        arrival: "07:30",
        duration: "11h 00m",
        availableSeats: 18,
        totalSeats: 36,
        price: 1250,
        rating: 4.8,
        amenities: ["AC", "Free Wi-Fi", "Charging Port", "Blanket", "Water Bottle", "Emergency Button"],
        boardingPoints: ["Borivali East (08:30 PM)", "Andheri Flyover (09:00 PM)", "Vashi Toll Naka (09:45 PM)", "Kalamboli Bus Stop (10:15 PM)"],
        dropping Points: ["Mapusa Bus Stand (06:30 AM)", "Panjim KTC Bus Stand (07:00 AM)", "Margao Bus Terminal (07:30 AM)"]
    },
    {
        id: "BUS-102",
        name: "Royal Travels Multi-Axle Scania",
        operator: "Royal Travels",
        type: "AC Semi Sleeper",
        number: "KA-01-RT-4512",
        from: "Bangalore",
        to: "Hyderabad",
        departure: "22:00",
        arrival: "06:30",
        duration: "08h 30m",
        availableSeats: 24,
        totalSeats: 40,
        price: 890,
        rating: 4.6,
        amenities: ["AC", "Reading Light", "Charging Port", "Water Bottle"],
        boardingPoints: ["Majestic (10:00 PM)", "Hebbal Flyover (10:30 PM)", "Yelahanka Bypass (10:45 PM)"],
        droppingPoints: ["Shamshabad (05:45 AM)", "Ameerpet (06:15 AM)", "Secunderabad (06:30 AM)"]
    },
    {
        id: "BUS-103",
        name: "Zingbus Premium Luxury Volvo",
        operator: "Zingbus",
        type: "AC Sleeper",
        number: "DL-01-ZB-1102",
        from: "Delhi",
        to: "Manali",
        departure: "18:00",
        arrival: "08:00",
        duration: "14h 00m",
        availableSeats: 12,
        totalSeats: 32,
        price: 1550,
        rating: 4.9,
        amenities: ["AC", "Free Wi-Fi", "Live Tracking", "CCTV", "Blanket", "Snacks"],
        boardingPoints: ["Kashmere Gate ISBT (06:00 PM)", "Majnu Ka Tilla (06:30 PM)", "Rohini Sector 18 (07:00 PM)"],
        droppingPoints: ["Aut Tunnel (06:30 AM)", "Kullu Bus Stand (07:15 AM)", "Manali Private Bus Stand (08:00 AM)"]
    },
    {
        id: "BUS-104",
        name: "Greenline VRL Travels",
        operator: "VRL Travels",
        type: "Non-AC Seater",
        number: "MH-04-VL-8821",
        from: "Pune",
        to: "Mumbai",
        departure: "07:00",
        arrival: "10:30",
        duration: "03h 30m",
        availableSeats: 28,
        totalSeats: 45,
        price: 350,
        rating: 4.3,
        amenities: ["Reading Light", "Reclining Seats", "Luggage Storage"],
        boardingPoints: ["Swargate (07:00 AM)", "Shivajinagar (07:20 AM)", "Wakad Bypass (07:50 AM)"],
        droppingPoints: ["Vashi (09:45 AM)", "Chembur (10:10 AM)", "Dadar West (10:30 AM)"]
    },
    {
        id: "BUS-105",
        name: "Orange Tours & Travels B11R",
        operator: "Orange Travels",
        type: "AC Sleeper",
        number: "TN-09-OT-3390",
        from: "Chennai",
        to: "Bangalore",
        departure: "23:15",
        arrival: "05:45",
        duration: "06h 30m",
        availableSeats: 15,
        totalSeats: 36,
        price: 980,
        rating: 4.7,
        amenities: ["AC", "Charging Port", "Blanket", "Water Bottle", "Movie System"],
        boardingPoints: ["Koyambedu (11:15 PM)", "Poonamallee (11:45 PM)", "Sriperumbudur (12:15 AM)"],
        droppingPoints: ["Electronic City (05:00 AM)", "Silk Board (05:20 AM)", "Madiwala (05:45 AM)"]
    },
    {
        id: "BUS-106",
        name: "Express Line Non-AC Sleeper",
        operator: "Express Line",
        type: "Non-AC Sleeper",
        number: "RJ-14-EX-7711",
        from: "Jaipur",
        to: "Delhi",
        departure: "14:30",
        arrival: "19:30",
        duration: "05h 00m",
        availableSeats: 20,
        totalSeats: 36,
        price: 520,
        rating: 4.2,
        amenities: ["Reading Light", "Water Bottle", "Luggage Space"],
        boardingPoints: ["Sindhi Camp (02:30 PM)", "200 Feet Bypass (03:00 PM)"],
        droppingPoints: ["Dhaula Kuan (07:00 PM)", "Kashmere Gate (07:30 PM)"]
    }
];

const INITIAL_BOOKINGS = [
    {
        bookingId: "SR-984210",
        busId: "BUS-101",
        busName: "IntrCity SmartBus Volvo 9600",
        busNumber: "MH-12-SB-9988",
        route: "Mumbai → Goa",
        travelDate: "2026-08-05",
        departureTime: "20:30",
        seats: ["L04", "L05"],
        passengers: [
            { name: "Rahul Sharma", age: 28, gender: "Male", phone: "9876543210" },
            { name: "Priya Sharma", age: 26, gender: "Female", phone: "9876543211" }
        ],
        totalAmount: 2750, // includes tax
        paymentMethod: "UPI (Google Pay)",
        bookingStatus: "Confirmed",
        bookedAt: "2026-07-25 14:32"
    },
    {
        bookingId: "SR-752109",
        busId: "BUS-103",
        busName: "Zingbus Premium Luxury Volvo",
        busNumber: "DL-01-ZB-1102",
        route: "Delhi → Manali",
        travelDate: "2026-07-20",
        departureTime: "18:00",
        seats: ["U02"],
        passengers: [
            { name: "Alex Mercer", age: 30, gender: "Male", phone: "9123456789" }
        ],
        totalAmount: 1705,
        paymentMethod: "Credit Card",
        bookingStatus: "Completed",
        bookedAt: "2026-07-15 10:15"
    }
];

const INITIAL_USERS = [
    { name: "John Doe", email: "user@smartride.com", phone: "9876543210", role: "user" },
    { name: "System Admin", email: "admin@smartride.com", phone: "9998887770", role: "admin" }
];

// Initialize Storage
function initSmartRideStorage() {
    if (!localStorage.getItem("smartride_buses")) {
        localStorage.setItem("smartride_buses", JSON.stringify(INITIAL_BUSES));
    }
    if (!localStorage.getItem("smartride_bookings")) {
        localStorage.setItem("smartride_bookings", JSON.stringify(INITIAL_BOOKINGS));
    }
    if (!localStorage.getItem("smartride_users")) {
        localStorage.setItem("smartride_users", JSON.stringify(INITIAL_USERS));
    }
    if (!localStorage.getItem("smartride_theme")) {
        localStorage.setItem("smartride_theme", "light");
    }
}

// Getters & Setters
function getBuses() {
    return JSON.parse(localStorage.getItem("smartride_buses")) || INITIAL_BUSES;
}

function saveBuses(buses) {
    localStorage.setItem("smartride_buses", JSON.stringify(buses));
}

function getBookings() {
    return JSON.parse(localStorage.getItem("smartride_bookings")) || INITIAL_BOOKINGS;
}

function saveBooking(booking) {
    const bookings = getBookings();
    bookings.unshift(booking);
    localStorage.setItem("smartride_bookings", JSON.stringify(bookings));
}

function updateBookingStatus(bookingId, newStatus) {
    const bookings = getBookings();
    const idx = bookings.findIndex(b => b.bookingId === bookingId);
    if (idx !== -1) {
        bookings[idx].bookingStatus = newStatus;
        localStorage.setItem("smartride_bookings", JSON.stringify(bookings));
        return true;
    }
    return false;
}

// Run storage init on script load
initSmartRideStorage();

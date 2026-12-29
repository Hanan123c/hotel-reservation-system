
// Load saved hotel information
const rooms = JSON.parse(
    localStorage.getItem("hotelRooms")
) || [];

const guests = JSON.parse(
    localStorage.getItem("hotelGuests")
) || [];

const reservations = JSON.parse(
    localStorage.getItem("hotelReservations")
) || [];

// Calculate total rooms
const totalRooms = rooms.length;

// Count rooms under maintenance
const maintenanceRooms = rooms.filter(function(room) {
    return room.status === "Maintenance";
}).length;

// Find all unique room numbers with Pending or Confirmed reservations
const reservedRoomNumbers = new Set(
    reservations
        .filter(function(reservation) {
            return (
                reservation.status === "Confirmed" ||
                reservation.status === "Pending"
            );
        })
        .map(function(reservation) {
            return String(reservation.roomNumber);
        })
);

// Count available rooms
const availableRooms = rooms.filter(function(room) {
    return (
        room.status === "Available" &&
        !reservedRoomNumbers.has(String(room.number))
    );
}).length;

// Calculate reservation statistics
const totalReservations = reservations.length;

const confirmedReservations = reservations.filter(function(reservation) {
    return reservation.status === "Confirmed";
}).length;

const pendingReservations = reservations.filter(function(reservation) {
    return reservation.status === "Pending";
}).length;

// Display statistics on the dashboard
document.getElementById("totalRooms").textContent = totalRooms;

document.getElementById("availableRooms").textContent = availableRooms;

document.getElementById("totalGuests").textContent = guests.length;

document.getElementById("totalReservations").textContent = totalReservations;

document.getElementById("confirmedReservations").textContent =
    confirmedReservations;

document.getElementById("pendingReservations").textContent =
    pendingReservations;

document.getElementById("maintenanceRooms").textContent = maintenanceRooms;

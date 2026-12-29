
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

// Calculate hotel statistics
const totalRooms = rooms.length;
const totalGuests = guests.length;
const totalReservations = reservations.length;

// Count reservation statuses
const confirmedReservations = reservations.filter(function(reservation) {
    return reservation.status === "Confirmed";
}).length;

const pendingReservations = reservations.filter(function(reservation) {
    return reservation.status === "Pending";
}).length;

const cancelledReservations = reservations.filter(function(reservation) {
    return reservation.status === "Cancelled";
}).length;

// Calculate revenue from Confirmed reservations only
const totalRevenue = reservations
    .filter(function(reservation) {
        return reservation.status === "Confirmed";
    })
    .reduce(function(total, reservation) {
        return total + Number(reservation.totalCost || 0);
    }, 0);

// Display statistics
document.getElementById("reportTotalRooms").textContent = totalRooms;

document.getElementById("reportTotalGuests").textContent = totalGuests;

document.getElementById("reportTotalReservations").textContent =
    totalReservations;

document.getElementById("reportConfirmed").textContent =
    confirmedReservations;

document.getElementById("reportPending").textContent =
    pendingReservations;

document.getElementById("reportCancelled").textContent =
    cancelledReservations;

document.getElementById("reportRevenue").textContent =
    totalRevenue.toLocaleString() + " Birr";

// Display reservation records
const reportTableBody = document.getElementById("reportTableBody");

reportTableBody.innerHTML = "";

if (reservations.length === 0) {
    reportTableBody.innerHTML = `
        <tr>
            <td colspan="7">No reservations found.</td>
        </tr>
    `;
} else {
    reservations.forEach(function(reservation) {
        const row = document.createElement("tr");

        const values = [
            reservation.id,
            reservation.guestName,
            reservation.roomNumber,
            reservation.checkIn,
            reservation.checkOut,
            Number(reservation.totalCost).toLocaleString() + " Birr",
            reservation.status
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        reportTableBody.appendChild(row);
    });
}

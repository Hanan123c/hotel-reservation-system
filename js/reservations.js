
// Get HTML elements
const reservationForm = document.getElementById("reservationForm");
const reservationTableBody = document.getElementById("reservationTableBody");
const reservationMessage = document.getElementById("reservationMessage");
const reservationSearch = document.getElementById("reservationSearch");

// Track the reservation being edited
let editingReservationId = null;

// Load saved reservations
let reservations = JSON.parse(
    localStorage.getItem("hotelReservations")
) || [];

// Save reservations
function saveReservations() {
    localStorage.setItem(
        "hotelReservations",
        JSON.stringify(reservations)
    );
}

// Load rooms from Room Management
function loadRooms(selectedRoomNumber = "") {
    const roomSelect = document.getElementById("roomNumber");

    const rooms = JSON.parse(
        localStorage.getItem("hotelRooms")
    ) || [];

    roomSelect.innerHTML = `
        <option value="">Select a Room</option>
    `;

    rooms.forEach(function(room) {
        if (
            room.status === "Available" ||
            String(room.number) === String(selectedRoomNumber)
        ) {
            const option = document.createElement("option");

            option.value = room.number;

            option.textContent =
                "Room " + room.number + " - " +
                Number(room.price).toLocaleString() + " Birr";

            option.dataset.price = room.price;

            roomSelect.appendChild(option);
        }
    });

    roomSelect.value = selectedRoomNumber;
}

// Display reservations
function displayReservations(list = reservations) {
    reservationTableBody.innerHTML = "";

    if (list.length === 0) {
        reservationTableBody.innerHTML = `
            <tr>
                <td colspan="9">No reservations found.</td>
            </tr>
        `;
        return;
    }

    list.forEach(function(reservation) {
        const row = document.createElement("tr");

        const values = [
            reservation.id,
            reservation.guestName,
            reservation.guestPhone,
            reservation.roomNumber,
            reservation.checkIn,
            reservation.checkOut,
            reservation.totalCost + " Birr"
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Reservation status dropdown
        const statusCell = document.createElement("td");
        const statusSelect = document.createElement("select");

        statusSelect.innerHTML = `
            <option value="Pending">Pending</option>
            <option value="Confirmed">Confirmed</option>
        `;

        statusSelect.value = reservation.status;

        statusSelect.classList.add(
            reservation.status === "Confirmed"
                ? "status-confirmed"
                : "status-pending"
        );

        statusSelect.addEventListener("change", function() {
            const newStatus = statusSelect.value;

            // Check room availability before confirming
            const conflict = reservations.some(function(item) {
                return (
                    item.id !== reservation.id &&
                    item.roomNumber === reservation.roomNumber &&
                    item.status === "Confirmed" &&
                    newStatus === "Confirmed" &&
                    reservation.checkIn < item.checkOut &&
                    reservation.checkOut > item.checkIn
                );
            });

            if (conflict) {
                reservationMessage.textContent =
                    "This room is already confirmed for those dates.";

                reservationMessage.style.color = "red";

                displayReservations();
                return;
            }

            reservation.status = newStatus;

            saveReservations();
            displayReservations();

            reservationMessage.textContent =
                "Reservation status updated successfully!";

            reservationMessage.style.color = "green";
        });

        statusCell.appendChild(statusSelect);
        row.appendChild(statusCell);

        // Action buttons
        const actionCell = document.createElement("td");

        // Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.type = "button";

        editButton.addEventListener("click", function() {
            editReservation(reservation.id);
        });

        actionCell.appendChild(editButton);

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            const confirmed = confirm(
                "Are you sure you want to delete this reservation?"
            );

            if (confirmed) {
                reservations = reservations.filter(function(item) {
                    return item.id !== reservation.id;
                });

                saveReservations();
                applyReservationSearch();

                reservationMessage.textContent =
                    "Reservation deleted successfully!";

                reservationMessage.style.color = "green";
            }
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        reservationTableBody.appendChild(row);
    });
}

// Edit an existing reservation
function editReservation(reservationId) {
    const reservation = reservations.find(function(item) {
        return item.id === reservationId;
    });

    if (!reservation) {
        return;
    }

    editingReservationId = reservation.id;

    document.getElementById("guestName").value =
        reservation.guestName;

    document.getElementById("guestPhone").value =
        reservation.guestPhone;

    loadRooms(reservation.roomNumber);

    document.getElementById("checkIn").value =
        reservation.checkIn;

    document.getElementById("checkOut").value =
        reservation.checkOut;

    document.getElementById("reservationStatus").value =
        reservation.status;

    reservationMessage.textContent =
        "Editing reservation " + reservation.id;

    reservationMessage.style.color = "#c49a45";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Search reservations
function applyReservationSearch() {
    const searchValue = reservationSearch.value
        .toLowerCase()
        .trim();

    const filteredReservations = reservations.filter(function(reservation) {
        return (
            reservation.id.toLowerCase().includes(searchValue) ||
            reservation.guestName.toLowerCase().includes(searchValue) ||
            reservation.guestPhone.includes(searchValue) ||
            String(reservation.roomNumber).toLowerCase().includes(searchValue)
        );
    });

    displayReservations(filteredReservations);
}

// Create or update a reservation
reservationForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const guestName = document.getElementById("guestName").value.trim();
    const guestPhone = document.getElementById("guestPhone").value.trim();

    const roomSelect = document.getElementById("roomNumber");
    const roomNumber = roomSelect.value;

    const checkIn = document.getElementById("checkIn").value;
    const checkOut = document.getElementById("checkOut").value;

    const status = document.getElementById("reservationStatus").value;

    // Get current room information
    const savedRooms = JSON.parse(
        localStorage.getItem("hotelRooms")
    ) || [];

    const selectedRoom = savedRooms.find(function(room) {
        return String(room.number) === String(roomNumber);
    });

    if (
        !guestName ||
        !guestPhone ||
        !roomNumber ||
        !checkIn ||
        !checkOut ||
        !selectedRoom
    ) {
        reservationMessage.textContent =
            "Please fill in all required fields.";

        reservationMessage.style.color = "red";
        return;
    }

    // Check room status
    if (selectedRoom.status !== "Available") {
        reservationMessage.textContent =
            "This room is not available for reservation.";

        reservationMessage.style.color = "red";
        return;
    }

    const roomPrice = Number(selectedRoom.price);

    if (!Number.isFinite(roomPrice) || roomPrice <= 0) {
        reservationMessage.textContent =
            "Invalid room price.";

        reservationMessage.style.color = "red";
        return;
    }

    // Check dates
    if (checkOut <= checkIn) {
        reservationMessage.textContent =
            "Check-out date must be after check-in date.";

        reservationMessage.style.color = "red";
        return;
    }

    // Check overlapping confirmed reservations
    const conflict = reservations.some(function(reservation) {
        return (
            reservation.id !== editingReservationId &&
            String(reservation.roomNumber) === String(roomNumber) &&
            reservation.status === "Confirmed" &&
            status === "Confirmed" &&
            checkIn < reservation.checkOut &&
            checkOut > reservation.checkIn
        );
    });

    if (conflict) {
        reservationMessage.textContent =
            "This room is already reserved for those dates.";

        reservationMessage.style.color = "red";
        return;
    }

    // Calculate total cost
    const startDate = new Date(checkIn + "T00:00:00");
    const endDate = new Date(checkOut + "T00:00:00");

    const nights = Math.round(
        (endDate - startDate) / (1000 * 60 * 60 * 24)
    );

    const totalCost = nights * roomPrice;

    if (editingReservationId !== null) {
        // Update existing reservation
        const index = reservations.findIndex(function(item) {
            return item.id === editingReservationId;
        });

        if (index === -1) {
            reservationMessage.textContent =
                "Reservation could not be found.";

            reservationMessage.style.color = "red";
            return;
        }

        reservations[index].guestName = guestName;
        reservations[index].guestPhone = guestPhone;
        reservations[index].roomNumber = roomNumber;
        reservations[index].checkIn = checkIn;
        reservations[index].checkOut = checkOut;
        reservations[index].totalCost = totalCost;
        reservations[index].status = status;

        reservationMessage.textContent =
            "Reservation updated successfully!";

        editingReservationId = null;

    } else {
        // Create new reservation
        const reservation = {
            id: "RES-" + Date.now(),
            guestName: guestName,
            guestPhone: guestPhone,
            roomNumber: roomNumber,
            checkIn: checkIn,
            checkOut: checkOut,
            totalCost: totalCost,
            status: status
        };

        reservations.push(reservation);

        reservationMessage.textContent =
            "Reservation created successfully! Total: " +
            totalCost + " Birr";
    }

    // Save and refresh
    saveReservations();

    reservationForm.reset();
    reservationSearch.value = "";

    loadRooms();
    displayReservations();

    reservationMessage.style.color = "green";
});

// Listen for search
reservationSearch.addEventListener("input", function() {
    applyReservationSearch();
});

// Load rooms from Room Management
loadRooms();

// Display saved reservations
displayReservations();

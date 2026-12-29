
// Get HTML elements
const roomForm = document.getElementById("roomForm");
const roomTableBody = document.getElementById("roomTableBody");
const roomMessage = document.getElementById("roomMessage");
const roomSearch = document.getElementById("roomSearch");

// Track the room being edited
let editingRoomNumber = null;

// Load saved rooms
let rooms = JSON.parse(
    localStorage.getItem("hotelRooms")
) || [];

// Save rooms
function saveRooms() {
    localStorage.setItem(
        "hotelRooms",
        JSON.stringify(rooms)
    );
}

// Display rooms
function displayRooms(list = rooms) {
    roomTableBody.innerHTML = "";

    if (list.length === 0) {
        roomTableBody.innerHTML = `
            <tr>
                <td colspan="5">No rooms found.</td>
            </tr>
        `;
        return;
    }

    list.forEach(function(room) {
        const row = document.createElement("tr");

        const values = [
            room.number,
            room.type,
            room.price + " Birr"
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Room status
        const statusCell = document.createElement("td");
        const statusSelect = document.createElement("select");

        statusSelect.innerHTML = `
            <option value="Available">Available</option>
            <option value="Maintenance">Maintenance</option>
        `;

        statusSelect.value = room.status;

        statusSelect.addEventListener("change", function() {
            room.status = statusSelect.value;

            saveRooms();
            displayRooms();

            roomMessage.textContent =
                "Room status updated successfully!";

            roomMessage.style.color = "green";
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
            editRoom(room.number);
        });

        actionCell.appendChild(editButton);

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            const confirmed = confirm(
                "Are you sure you want to delete this room?"
            );

            if (confirmed) {
                const hasReservation = JSON.parse(
                    localStorage.getItem("hotelReservations")
                ) || [];

                const roomIsBooked = hasReservation.some(function(item) {
                    return item.roomNumber === room.number;
                });

                if (roomIsBooked) {
                    roomMessage.textContent =
                        "This room has reservation records and cannot be deleted.";

                    roomMessage.style.color = "red";
                    return;
                }

                rooms = rooms.filter(function(item) {
                    return item.number !== room.number;
                });

                saveRooms();
                applyRoomSearch();

                roomMessage.textContent =
                    "Room deleted successfully!";

                roomMessage.style.color = "green";
            }
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        roomTableBody.appendChild(row);
    });
}

// Edit room
function editRoom(roomNumber) {
    const room = rooms.find(function(item) {
        return item.number === roomNumber;
    });

    if (!room) {
        return;
    }

    editingRoomNumber = room.number;

    document.getElementById("roomNumber").value = room.number;
    document.getElementById("roomType").value = room.type;
    document.getElementById("roomPrice").value = room.price;
    document.getElementById("roomStatus").value = room.status;

    roomMessage.textContent =
        "Editing room " + room.number;

    roomMessage.style.color = "#c49a45";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Search rooms
function applyRoomSearch() {
    const searchValue = roomSearch.value.toLowerCase().trim();

    const filteredRooms = rooms.filter(function(room) {
        return (
            room.number.toLowerCase().includes(searchValue) ||
            room.type.toLowerCase().includes(searchValue)
        );
    });

    displayRooms(filteredRooms);
}

// Create or update room
roomForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const number = document.getElementById("roomNumber").value.trim();
    const type = document.getElementById("roomType").value;
    const price = Number(document.getElementById("roomPrice").value);
    const status = document.getElementById("roomStatus").value;

    if (!number || !type || price <= 0 || !Number.isFinite(price)) {
        roomMessage.textContent =
            "Please enter valid room information.";

        roomMessage.style.color = "red";
        return;
    }

    // Check duplicate room numbers
    const duplicate = rooms.some(function(room) {
        return (
            room.number.toLowerCase() === number.toLowerCase() &&
            room.number !== editingRoomNumber
        );
    });

    if (duplicate) {
        roomMessage.textContent =
            "This room number already exists.";

        roomMessage.style.color = "red";
        return;
    }

    if (editingRoomNumber !== null) {
        // Update existing room
        const index = rooms.findIndex(function(item) {
            return item.number === editingRoomNumber;
        });

        if (index === -1) {
            roomMessage.textContent = "Room could not be found.";
            roomMessage.style.color = "red";
            return;
        }

        const oldNumber = editingRoomNumber;

        // Update existing reservation room references
        const reservations = JSON.parse(
            localStorage.getItem("hotelReservations")
        ) || [];

        reservations.forEach(function(reservation) {
            if (reservation.roomNumber === oldNumber) {
                reservation.roomNumber = number;
            }
        });

        localStorage.setItem(
            "hotelReservations",
            JSON.stringify(reservations)
        );

        rooms[index] = {
            number: number,
            type: type,
            price: price,
            status: status
        };

        editingRoomNumber = null;

        roomMessage.textContent =
            "Room updated successfully!";

    } else {
        // Add new room
        const room = {
            number: number,
            type: type,
            price: price,
            status: status
        };

        rooms.push(room);

        roomMessage.textContent =
            "Room added successfully!";
    }

    saveRooms();

    roomForm.reset();
    roomSearch.value = "";

    displayRooms();

    roomMessage.style.color = "green";
});

// Search listener
roomSearch.addEventListener("input", function() {
    applyRoomSearch();
});

// Display saved rooms
displayRooms();

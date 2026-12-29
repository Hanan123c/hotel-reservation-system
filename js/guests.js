
// Get HTML elements
const guestForm = document.getElementById("guestForm");
const guestTableBody = document.getElementById("guestTableBody");
const guestMessage = document.getElementById("guestMessage");
const guestSearch = document.getElementById("guestSearch");

// Track the guest being edited
let editingGuestId = null;

// Load saved guests
let guests = JSON.parse(
    localStorage.getItem("hotelGuests")
) || [];

// Save guests
function saveGuests() {
    localStorage.setItem(
        "hotelGuests",
        JSON.stringify(guests)
    );
}

// Display guests
function displayGuests(list = guests) {
    guestTableBody.innerHTML = "";

    if (list.length === 0) {
        guestTableBody.innerHTML = `
            <tr>
                <td colspan="6">No guests found.</td>
            </tr>
        `;
        return;
    }

    list.forEach(function(guest) {
        const row = document.createElement("tr");

        const values = [
            guest.id,
            guest.name,
            guest.phone,
            guest.email || "N/A",
            guest.address || "N/A"
        ];

        values.forEach(function(value) {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Action buttons
        const actionCell = document.createElement("td");

        // Edit button
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.type = "button";

        editButton.addEventListener("click", function() {
            editGuest(guest.id);
        });

        actionCell.appendChild(editButton);

        // Delete button
        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            const confirmed = confirm(
                "Are you sure you want to delete this guest?"
            );

            if (confirmed) {
                guests = guests.filter(function(item) {
                    return item.id !== guest.id;
                });

                saveGuests();
                applyGuestSearch();

                guestMessage.textContent =
                    "Guest deleted successfully!";

                guestMessage.style.color = "green";
            }
        });

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);
        guestTableBody.appendChild(row);
    });
}

// Edit guest
function editGuest(guestId) {
    const guest = guests.find(function(item) {
        return item.id === guestId;
    });

    if (!guest) {
        return;
    }

    editingGuestId = guest.id;

    document.getElementById("guestName").value = guest.name;
    document.getElementById("guestPhone").value = guest.phone;
    document.getElementById("guestEmail").value = guest.email || "";
    document.getElementById("guestAddress").value = guest.address || "";

    guestMessage.textContent =
        "Editing guest " + guest.id;

    guestMessage.style.color = "#c49a45";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Search guests
function applyGuestSearch() {
    const searchValue = guestSearch.value.toLowerCase().trim();

    const filteredGuests = guests.filter(function(guest) {
        return (
            guest.name.toLowerCase().includes(searchValue) ||
            guest.phone.includes(searchValue)
        );
    });

    displayGuests(filteredGuests);
}

// Create or update guest
guestForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const name = document.getElementById("guestName").value.trim();
    const phone = document.getElementById("guestPhone").value.trim();
    const email = document.getElementById("guestEmail").value.trim();
    const address = document.getElementById("guestAddress").value.trim();

    if (!name || !phone) {
        guestMessage.textContent =
            "Please enter the guest name and phone number.";

        guestMessage.style.color = "red";
        return;
    }

    // Check for duplicate phone numbers
    const duplicate = guests.some(function(guest) {
        return (
            guest.phone === phone &&
            guest.id !== editingGuestId
        );
    });

    if (duplicate) {
        guestMessage.textContent =
            "This phone number is already registered.";

        guestMessage.style.color = "red";
        return;
    }

    if (editingGuestId !== null) {
        // Update existing guest
        const index = guests.findIndex(function(item) {
            return item.id === editingGuestId;
        });

        if (index === -1) {
            guestMessage.textContent = "Guest could not be found.";
            guestMessage.style.color = "red";
            return;
        }

        guests[index].name = name;
        guests[index].phone = phone;
        guests[index].email = email;
        guests[index].address = address;

        guestMessage.textContent =
            "Guest updated successfully!";

        editingGuestId = null;

    } else {
        // Create new guest
        const guest = {
            id: "GST-" + Date.now(),
            name: name,
            phone: phone,
            email: email,
            address: address
        };

        guests.push(guest);

        guestMessage.textContent =
            "Guest registered successfully!";
    }

    saveGuests();

    guestForm.reset();
    guestSearch.value = "";

    displayGuests();

    guestMessage.style.color = "green";
});

// Listen for search
guestSearch.addEventListener("input", function() {
    applyGuestSearch();
});

// Display saved guests
displayGuests();

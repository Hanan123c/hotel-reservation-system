
// Get profile form elements
const profileForm = document.getElementById("profileForm");
const profileUsername = document.getElementById("profileUsername");
const currentPassword = document.getElementById("currentPassword");
const newPassword = document.getElementById("newPassword");
const confirmPassword = document.getElementById("confirmPassword");
const profileMessage = document.getElementById("profileMessage");

// Load saved staff credentials
let staffCredentials = JSON.parse(
    localStorage.getItem("hotelStaffCredentials")
) || {
    username: "admin",
    password: "12345"
};

// Display current username
profileUsername.value = staffCredentials.username;

// Save profile changes
profileForm.addEventListener("submit", function(event) {
    event.preventDefault();

    // Check current password
    if (currentPassword.value !== staffCredentials.password) {
        profileMessage.textContent = "Current password is incorrect.";
        profileMessage.style.color = "red";
        return;
    }

    // Check whether new passwords match
    if (
        newPassword.value !== "" ||
        confirmPassword.value !== ""
    ) {
        if (newPassword.value !== confirmPassword.value) {
            profileMessage.textContent = "New passwords do not match.";
            profileMessage.style.color = "red";
            return;
        }
    }

    // Update credentials
    staffCredentials.username = profileUsername.value.trim();

    if (newPassword.value !== "") {
        staffCredentials.password = newPassword.value;
    }

    // Save updated credentials
    localStorage.setItem(
        "hotelStaffCredentials",
        JSON.stringify(staffCredentials)
    );

    profileMessage.textContent = "Profile updated successfully!";
    profileMessage.style.color = "green";

    // Clear password fields
    currentPassword.value = "";
    newPassword.value = "";
    confirmPassword.value = "";
});

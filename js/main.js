
// Get login form elements
const loginForm = document.getElementById("loginForm");
const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const loginMessage = document.getElementById("loginMessage");

// Handle staff login
loginForm.addEventListener("submit", function(event) {
    event.preventDefault();

    // Load saved staff credentials
    const staffCredentials = JSON.parse(
        localStorage.getItem("hotelStaffCredentials")
    ) || {
        username: "admin",
        password: "12345"
    };

    // Check username and password
    if (
        usernameInput.value.trim() === staffCredentials.username &&
        passwordInput.value === staffCredentials.password
    ) {
        loginMessage.textContent = "Login successful!";
        loginMessage.style.color = "green";

        // Go to dashboard
        setTimeout(function() {
            window.location.href = "dashboard.html";
        }, 1000);

    } else {
        loginMessage.textContent = "Incorrect username or password.";
        loginMessage.style.color = "red";
    }
});

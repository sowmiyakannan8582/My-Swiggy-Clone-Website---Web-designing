// ===== Login, Logout and password show/hide =====

// Moves an account saved by the old signup code into the new "users" list
var oldEmail = localStorage.getItem("email");
if (oldEmail && localStorage.getItem("password")) {
    var savedUsers = readData("users", []);
    if (!savedUsers.some(function (u) { return u.email === oldEmail.toLowerCase(); })) {
        savedUsers.push({
            name: localStorage.getItem("name") || "",
            email: oldEmail.toLowerCase(),
            phone: localStorage.getItem("phone") || "",
            password: localStorage.getItem("password")
        });
        saveData("users", savedUsers);
    }
    ["name", "email", "phone", "password"].forEach(function (key) {
        localStorage.removeItem(key);
    });
}

// "loggedInUser" stores the email of the logged-in customer
var loginLink = document.querySelector('.navbar a[href="./login.html"]');
if (loginLink && localStorage.getItem("loggedInUser")) {
    loginLink.textContent = "Logout";
    loginLink.addEventListener("click", function (e) {
        e.preventDefault();
        localStorage.removeItem("loggedInUser");
        alert("You have logged out.");
        window.location.href = "index.html";
    });
}

document.querySelectorAll(".toggle-pw").forEach(function (button) {
    button.addEventListener("click", function () {
        var input = button.parentElement.querySelector("input");
        input.type = input.type === "password" ? "text" : "password";
    });
});

var loginForm = document.getElementById("loginForm");
if (loginForm) {
    var remembered = localStorage.getItem("rememberedEmail");
    if (remembered) {
        document.getElementById("email").value = remembered;
        document.getElementById("remember").checked = true;
    }

    loginForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var email = getValue("email").toLowerCase();
        var password = document.getElementById("password").value;

        var checks = [
            setError("email", isEmail(email) ? "" : "Enter a valid email address"),
            setError("password", password ? "" : "Enter your password")
        ];
        if (checks.indexOf(false) !== -1) return;

        var user = readData("users", []).find(function (u) {
            return u.email === email && u.password === password;
        });
        if (!user) {
            setError("password", "Incorrect email or password");
            return;
        }

        localStorage.setItem("loggedInUser", user.email);
        if (document.getElementById("remember").checked) localStorage.setItem("rememberedEmail", email);
        else localStorage.removeItem("rememberedEmail");

        alert("Login successful! Welcome " + user.name);
        window.location.href = "index.html";
    });
}

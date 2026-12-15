// ===== Sign up =====
var registerForm = document.getElementById("registerForm");

if (registerForm) {
    registerForm.addEventListener("submit", function (e) {
        e.preventDefault();

        var name = getValue("name");
        var email = getValue("email").toLowerCase();
        var phone = getValue("phone");
        var password = document.getElementById("password").value;
        var confirmPassword = document.getElementById("confirm").value;

        var users = readData("users", []);
        var taken = users.some(function (u) { return u.email === email; });

        var checks = [
            setError("name", name.length >= 2 ? "" : "Enter your full name"),
            setError("email", !isEmail(email) ? "Enter a valid email address" : taken ? "This email is already registered" : ""),
            setError("phone", isMobile(phone) ? "" : "Enter a valid 10-digit mobile number"),
            setError("password", password.length >= 6 ? "" : "Password needs at least 6 characters"),
            setError("confirm", confirmPassword && confirmPassword === password ? "" : "Passwords do not match")
        ];
        if (checks.indexOf(false) !== -1) return;

        users.push({ name: name, email: email, phone: phone, password: password });
        saveData("users", users);

        alert("Registration successful! Please log in.");
        window.location.href = "login.html";
    });
}

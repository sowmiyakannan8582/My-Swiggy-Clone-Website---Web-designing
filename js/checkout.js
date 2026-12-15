// ===== Checkout and order confirmation =====
var checkoutForm = document.getElementById("checkoutForm");

// Shows or clears the red message under an input
function setError(inputId, message) {
    var input = document.getElementById(inputId);
    input.classList.toggle("is-invalid", message !== "");
    input.closest(".field").querySelector(".invalid-feedback").textContent = message;
    return message === "";
}

function isEmail(text) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text);
}

function isMobile(text) {
    return /^[6-9]\d{9}$/.test(text);
}

function getValue(id) {
    return document.getElementById(id).value.trim();
}

function itemRows(cart) {
    var output = "";
    for (var id in cart) {
        output += '<div class="sum-row"><span>' + safeText(cart[id].name) + " (₹" + cart[id].price + ") x " + cart[id].qty +
                  "</span><span>₹" + cart[id].price * cart[id].qty + "</span></div>";
    }
    return output;
}

function drawCheckout() {
    var cart = getCart();
    var totals = cartTotals(cart);

    document.getElementById("coItems").innerHTML = totals.qty ? itemRows(cart) :
        '<p>Your cart is empty. <a href="index.html#menu">Add food</a></p>';
    document.getElementById("coTotals").innerHTML =
        '<div class="sum-row"><span>Total items</span><span>' + totals.qty + '</span></div>' +
        '<div class="sum-row total"><span>Total Amount</span><span>₹' + totals.price + '</span></div>';
    checkoutForm.querySelector("#confirmBtn").disabled = totals.qty === 0;
}

function placeOrder() {
    var cart = getCart();
    if (cartTotals(cart).qty === 0) {
        drawCheckout();
        return;
    }

    var name = getValue("cName");
    var phone = getValue("cPhone");
    var email = getValue("cEmail");
    var address = getValue("cAddr");
    var city = getValue("cCity");
    var pincode = getValue("cPin");

    var checks = [
        setError("cName", name.length >= 2 ? "" : "Enter your name"),
        setError("cPhone", isMobile(phone) ? "" : "Enter a valid 10-digit mobile number"),
        setError("cEmail", isEmail(email) ? "" : "Enter a valid email address"),
        setError("cAddr", address.length >= 5 ? "" : "Enter your delivery address"),
        setError("cCity", city.length >= 2 ? "" : "Enter your city"),
        setError("cPin", /^[1-9]\d{5}$/.test(pincode) ? "" : "Enter a valid 6-digit pincode")
    ];
    if (checks.indexOf(false) !== -1) return;

    var order = {
        id: "QB" + Date.now() + Math.floor(Math.random() * 900 + 100),
        date: new Date().toLocaleString("en-IN"),
        items: cart,
        total: cartTotals(cart).price,
        status: "Order Placed",
        payment: document.querySelector('input[name="pay"]:checked').value === "cod" ? "Cash on Delivery" : "Online (Demo, paid)",
        customer: { name: name, phone: phone, email: email, address: address, city: city, pincode: pincode }
    };

    var orders = readData("myOrders", []);
    orders.push(order);
    saveData("myOrders", orders);
    localStorage.removeItem("quickbite_cart");

    document.getElementById("checkoutArea").innerHTML =
        '<div class="summary text-center">' +
            '<div class="check"><i class="fa-solid fa-check"></i></div>' +
            "<h3>Order Placed Successfully!</h3>" +
            "<p>Order ID: <strong>" + order.id + "</strong></p>" +
            '<div class="qb-narrow text-start">' + itemRows(order.items) +
                '<hr><div class="sum-row total"><span>Total Amount</span><span>₹' + order.total + "</span></div>" +
                '<div class="sum-row"><span>Payment</span><span>' + order.payment + "</span></div>" +
            "</div>" +
            '<a class="btn qb-action mt-3" href="orders.html">My Orders</a> ' +
            '<a class="btn btn-link mt-3" href="index.html">Back to Home</a>' +
        "</div>";
    window.scrollTo(0, 0);
}

if (checkoutForm) {
    // Fill in the logged-in customer's details
    var customer = readData("users", []).find(function (u) {
        return u.email === localStorage.getItem("loggedInUser");
    });
    if (customer) {
        document.getElementById("cName").value = customer.name;
        document.getElementById("cEmail").value = customer.email;
        document.getElementById("cPhone").value = customer.phone;
    }

    document.querySelectorAll('input[name="pay"]').forEach(function (radio) {
        radio.addEventListener("change", function () {
            document.getElementById("demoPay").classList.toggle("d-none", radio.value !== "online");
        });
    });

    checkoutForm.addEventListener("submit", function (e) {
        e.preventDefault();
        placeOrder();
    });

    window.addEventListener("pageshow", function () {
        if (document.getElementById("coItems")) drawCheckout();
    });
}

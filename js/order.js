// ===== My Orders =====
function showOrders() {
    var orders = readData("myOrders", []);
    var output = "";

    if (orders.length === 0) {
        output = "<div class='empty'>" +
                 "<h3>No Orders Yet!</h3>" +
                 "<p>You haven't placed any orders.</p>" +
                 "<a href='index.html#menu'>Order Now</a>" +
                 "</div>";
    }

    // Newest order first
    for (var i = orders.length - 1; i >= 0; i--) {
        var order = orders[i];
        var customer = order.customer;
        var names = [];
        for (var id in order.items) {
            names.push(order.items[id].name + " x " + order.items[id].qty);
        }

        output +=
            "<div class='summary order-card'>" +
                "<h5>Order ID: " + safeText(order.id) + "</h5>" +
                "<div class='sum-row'><span>Date</span><span>" + safeText(order.date) + "</span></div>" +
                "<div class='sum-row'><span>Items</span><span>" + safeText(names.join(", ")) + "</span></div>" +
                "<div class='sum-row total'><span>Total Amount</span><span>₹" + order.total + "</span></div>" +
                "<div class='sum-row'><span>Status</span><span class='text-success'>" + safeText(order.status) + "</span></div>" +
                "<button type='button' class='btn btn-sm qb-action mt-2' aria-expanded='false'>View Details</button>" +
                "<div class='order-details d-none'><hr>" +
                    itemRows(order.items) +
                    "<hr><p class='mb-1'><strong>Customer:</strong> " + safeText(customer.name) + "</p>" +
                    "<p class='mb-1'><strong>Mobile:</strong> " + safeText(customer.phone) + "</p>" +
                    "<p class='mb-1'><strong>Email:</strong> " + safeText(customer.email) + "</p>" +
                    "<p class='mb-1'><strong>Address:</strong> " + safeText(customer.address + ", " + customer.city + " - " + customer.pincode) + "</p>" +
                    "<p class='mb-0'><strong>Payment:</strong> " + safeText(order.payment) + "</p>" +
                "</div>" +
            "</div>";
    }

    document.getElementById("orderList").innerHTML = output;
}

var orderList = document.getElementById("orderList");
if (orderList) {
    showOrders();

    orderList.addEventListener("click", function (e) {
        var button = e.target.closest("button");
        if (!button) return;
        var hidden = button.nextElementSibling.classList.toggle("d-none");
        button.textContent = hidden ? "View Details" : "Hide Details";
        button.setAttribute("aria-expanded", String(!hidden));
    });
}

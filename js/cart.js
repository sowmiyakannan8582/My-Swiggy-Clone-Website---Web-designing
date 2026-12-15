// ===== Shared helpers (used by all pages) =====
function readData(key, fallback) {
    try {
        return JSON.parse(localStorage.getItem(key)) || fallback;
    } catch (error) {
        return fallback;
    }
}

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

// Makes typed text safe to show inside innerHTML
function safeText(text) {
    var div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML.replace(/"/g, "&quot;");
}

// ===== Cart data =====
function getCart() {
    return readData("quickbite_cart", {});
}

function cartTotals(cart) {
    var totals = { qty: 0, price: 0 };
    for (var id in cart) {
        totals.qty += cart[id].qty;
        totals.price += cart[id].qty * cart[id].price;
    }
    return totals;
}

function changeQty(id, step) {
    var cart = getCart();
    if (!cart[id]) return;
    cart[id].qty += step;
    if (cart[id].qty <= 0) delete cart[id];
    saveData("quickbite_cart", cart);
    drawCartViews();
}

function removeItem(id) {
    var cart = getCart();
    delete cart[id];
    saveData("quickbite_cart", cart);
    drawCartViews();
}

function addToCart(id, card) {
    var cart = getCart();
    var name = card.querySelector(".best-body h4").textContent.trim();
    cart[id] = {
        name: name,
        price: Number(card.querySelector(".oneline h5").textContent.trim()),
        image: card.querySelector("img").getAttribute("src"),
        qty: 1
    };
    saveData("quickbite_cart", cart);
    drawCartViews();
    showToast(name + " added to cart");
}

function showToast(message) {
    var toast = document.createElement("div");
    toast.className = "qb-toast";
    toast.textContent = "✓ " + message;
    document.body.appendChild(toast);
    setTimeout(function () { toast.remove(); }, 2000);
}

// ===== Home page: Add / minus / plus buttons =====
function itemId(card) {
    return card.querySelector(".best-body h4").textContent.trim().toLowerCase().replace(/\s+/g, "-");
}

function drawMenuButtons() {
    var cart = getCart();

    document.querySelectorAll(".best1").forEach(function (card) {
        var id = itemId(card);
        var addButton = card.querySelector(".oneline a");
        var qtyBox = card.querySelector(".qty-box");

        if (cart[id]) {
            if (!qtyBox) {
                qtyBox = document.createElement("div");
                qtyBox.className = "qty-box";
                card.querySelector(".oneline").appendChild(qtyBox);
            }
            qtyBox.innerHTML =
                '<button type="button" data-step="-1" aria-label="Decrease quantity">−</button>' +
                '<span>' + cart[id].qty + '</span>' +
                '<button type="button" data-step="1" aria-label="Increase quantity">+</button>';
            addButton.classList.add("d-none");
        } else {
            if (qtyBox) qtyBox.remove();
            addButton.classList.remove("d-none");
        }
    });

    var goToCart = document.getElementById("goToCart");
    if (goToCart) {
        var totals = cartTotals(cart);
        goToCart.classList.toggle("d-none", totals.qty === 0);
        document.getElementById("goToCartInfo").textContent = "(" + totals.qty + ") ₹" + totals.price;
    }
}

// ===== Cart page =====
function drawCartPage() {
    var list = document.getElementById("cartItems");
    if (!list) return;

    var cart = getCart();
    var totals = cartTotals(cart);
    var output = "";

    for (var id in cart) {
        var item = cart[id];
        output +=
            '<div class="cart-item" data-id="' + safeText(id) + '">' +
                '<img src="' + safeText(item.image) + '" alt="' + safeText(item.name) + '">' +
                '<div class="flex-grow-1">' +
                    '<h5>' + safeText(item.name) + '</h5>' +
                    '<p class="mb-2">₹' + item.price + '</p>' +
                    '<div class="qty-box">' +
                        '<button type="button" data-step="-1" aria-label="Decrease quantity">−</button>' +
                        '<span>' + item.qty + '</span>' +
                        '<button type="button" data-step="1" aria-label="Increase quantity">+</button>' +
                    '</div> ' +
                    '<button type="button" class="btn btn-sm btn-link text-danger" data-remove>Remove</button>' +
                '</div>' +
                '<h6>₹' + item.price * item.qty + '</h6>' +
            '</div>';
    }

    list.innerHTML = output;
    document.getElementById("summary").innerHTML =
        '<div class="sum-row"><span>Total items</span><span>' + totals.qty + '</span></div>' +
        '<div class="sum-row total"><span>Total price</span><span>₹' + totals.price + '</span></div>';

    document.getElementById("cartEmpty").classList.toggle("d-none", totals.qty > 0);
    document.getElementById("cartLayout").classList.toggle("d-none", totals.qty === 0);
}

function drawCartViews() {
    drawMenuButtons();
    drawCartPage();
}

// ===== Search (home page) =====
function searchFood(text) {
    var words = text.trim().toLowerCase();
    var found = 0;

    document.querySelectorAll(".best1").forEach(function (card) {
        var names = card.querySelector(".best-body h4").textContent + " " + (card.dataset.search || "");
        var match = names.toLowerCase().indexOf(words) !== -1;
        card.classList.toggle("d-none", !match);
        if (match) found++;
    });

    document.getElementById("noResults").classList.toggle("d-none", found > 0);
}

// ===== Start =====
document.querySelectorAll(".best1").forEach(function (card) {
    card.querySelector(".oneline a").addEventListener("click", function (e) {
        e.preventDefault();
        addToCart(itemId(card), card);
    });

    card.addEventListener("click", function (e) {
        var button = e.target.closest("button[data-step]");
        if (button) changeQty(itemId(card), Number(button.dataset.step));
    });
});

var cartList = document.getElementById("cartItems");
if (cartList) {
    cartList.addEventListener("click", function (e) {
        var button = e.target.closest("button");
        if (!button) return;
        var id = button.closest(".cart-item").dataset.id;
        if (button.hasAttribute("data-remove")) removeItem(id);
        else changeQty(id, Number(button.dataset.step));
    });

    document.getElementById("checkoutBtn").addEventListener("click", function () {
        if (cartTotals(getCart()).qty > 0) window.location.href = "checkout.html";
    });
}

var searchForm = document.querySelector('form[role="search"]');
if (searchForm && document.getElementById("noResults")) {
    var searchInput = searchForm.querySelector("input");

    searchInput.addEventListener("input", function () {
        searchFood(searchInput.value);
    });

    searchForm.addEventListener("submit", function (e) {
        e.preventDefault();
        searchFood(searchInput.value);
        document.getElementById("menu").scrollIntoView({ behavior: "smooth" });
    });
}

// Offers: show the 3 offer cards on the home page itself
var offersSection = document.getElementById("offers");
function showOffers() {
    if (offersSection && window.location.hash === "#offers") {
        offersSection.classList.remove("d-none");
        offersSection.scrollIntoView({ behavior: "smooth" });
    }
}

var offersLink = document.querySelector('.navbar a[href="#offers"]');
if (offersLink) {
    offersLink.addEventListener("click", function (e) {
        e.preventDefault();
        history.replaceState(null, "", "#offers");
        showOffers();
    });
    showOffers();
}

// Redraw when the page opens, on browser Back, or when another tab changes the cart
window.addEventListener("pageshow", drawCartViews);
window.addEventListener("storage", drawCartViews);


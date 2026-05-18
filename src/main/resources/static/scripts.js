// ============================================================
// GameAndMusic - scripts.js
// ============================================================

// ------------------- ACTIVE TAB -------------------
(function markActiveTab() {
    var path = window.location.pathname.split('/').pop();
    document.querySelectorAll('.menu_button').forEach(function(btn) {
        var href = btn.closest('a') ? btn.closest('a').getAttribute('href') : '';
        if (href && path && href === path) {
            btn.classList.add('active');
        }
    });
})();

// ------------------- LOGOWANIE -------------------
function login() {
    var loginInput = document.getElementById("login").value;
    var passwordInput = document.getElementById("password").value;
    var wiadomosc = document.getElementById("wiadomosc");

    fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ login: loginInput, password: passwordInput })
    })
        .then(r => r.json())
        .then(data => {
            if (data.ok) {
                localStorage.setItem("token", data.data.token);
                window.location.href = "mainpage.html";
            } else {
                wiadomosc.textContent = "Błąd logowania: " + (data.data ? data.data.message : "nieznany błąd");
            }
        })
        .catch(err => { wiadomosc.textContent = "Błąd połączenia: " + err.message; });
}

// ------------------- REJESTRACJA -------------------
function register() {
    var wiadomosc = document.getElementById("wiadomosc");
    var password = document.getElementById("password").value;
    var confirmPassword = document.getElementById("confirm-password").value;

    if (password !== confirmPassword) { wiadomosc.textContent = "Hasła nie są identyczne"; return; }

    var payload = {
        login: document.getElementById("login").value,
        password: password,
        email: document.getElementById("email").value,
        country: document.getElementById("country").value,
        city: document.getElementById("city").value,
        postalcode: document.getElementById("postal-code").value,
        street: document.getElementById("street").value,
        address: document.getElementById("address").value
    };

    fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
        .then(r => r.json())
        .then(data => {
            if (data.ok) {
                wiadomosc.textContent = "Rejestracja udana. Możesz się zalogować.";
                setTimeout(() => { window.location.href = "login.html"; }, 1500);
            } else {
                wiadomosc.textContent = "Błąd rejestracji: " + (data.data ? data.data.message : "nieznany błąd");
            }
        })
        .catch(err => { wiadomosc.textContent = "Błąd połączenia: " + err.message; });
}

// ------------------- WYLOGOWANIE -------------------
function logout() {
    fetch("/api/logout", { method: "DELETE" })
        .finally(() => {
            localStorage.removeItem("token");
            window.location.href = "index.html";
        });
}

// ------------------- PRODUKTY (strona główna) -------------------
var produkty = [];

function loadProducts() {
    fetch("/api/products")
        .then(r => r.json())
        .then(data => {
            produkty = data.productList || [];
            showProducts(produkty);
        })
        .catch(err => console.error("Błąd ładowania produktów:", err));
}

function showProducts(lista) {
    var container = document.getElementById("container");
    if (!container) return;
    var zapisane = getKoszyk();

    if (lista.length === 0) {
        container.innerHTML = '<div class="empty-state">Brak dostępnych produktów</div>';
        return;
    }

    var grid = document.createElement('div');
    grid.className = 'products-grid';

    lista.forEach(function(produkt) {
        var added = zapisane.includes(produkt.id);
        var card = document.createElement('div');
        card.className = 'game-card';
        card.dataset.productId = produkt.id;
        card.innerHTML =
            '<img src="' + produkt.image + '" alt="' + produkt.title + '" class="game-card-img" onerror="this.style.opacity=\'0\'">' +
            '<div class="game-card-body">' +
            '<div class="game-card-title">' + produkt.title + '</div>' +
            '<div class="game-card-seller">' + produkt.seller + '</div>' +
            (produkt.platform ? '<div class="game-card-platform">' + produkt.carrier + ' · ' + produkt.platform + '</div>' : '') +
            '<div class="game-card-footer">' +
            '<span class="game-card-price">' + produkt.price + ' zł</span>' +
            '<button class="add-to-cart" data-added="' + added + '" onclick="addToCart(' + produkt.id + ')">' + (added ? 'Dodano' : 'Dodaj') + '</button>' +
            '</div>' +
            '</div>';
        grid.appendChild(card);
    });

    container.innerHTML = '';
    container.appendChild(grid);
}

function filterProducts() {
    var input = document.getElementById("szukaj_input");
    if (!input) return;
    var filter = input.value.toLowerCase();
    showProducts(produkty.filter(function(p) { return p.title.toLowerCase().includes(filter); }));
}

// ------------------- KOSZYK -------------------
function getKoszyk() {
    try { return JSON.parse(localStorage.getItem("zapisaneId") || "[]"); }
    catch(e) { return []; }
}

function setKoszyk(arr) { localStorage.setItem("zapisaneId", JSON.stringify(arr)); }

function addToCart(id) {
    var card = document.querySelector('.game-card[data-product-id="' + id + '"]');
    var zapisane = getKoszyk();
    if (card) {
        var btn = card.querySelector("button");
        if (!btn) return;
        if (btn.dataset.added === "false") {
            btn.dataset.added = "true";
            btn.textContent = "Dodano";
            if (!zapisane.includes(id)) zapisane.push(id);
        } else {
            btn.dataset.added = "false";
            btn.textContent = "Dodaj";
            zapisane = zapisane.filter(function(x) { return x !== id; });
        }
        setKoszyk(zapisane);
    } else {
        setKoszyk(zapisane.filter(function(x) { return x !== id; }));
        showCart();
    }
}

function showCart() {
    var cartItems = document.getElementById("cart-items");
    if (!cartItems) return;
    var zapisane = getKoszyk();

    if (zapisane.length === 0) {
        cartItems.innerHTML = '<div class="empty-state">Koszyk jest pusty</div>';
        return;
    }

    fetch("/api/products")
        .then(r => r.json())
        .then(data => {
            var inCart = (data.productList || []).filter(function(p) { return zapisane.includes(p.id); });
            if (inCart.length === 0) {
                cartItems.innerHTML = '<div class="empty-state">Koszyk jest pusty</div>';
                return;
            }
            var list = document.createElement('div');
            list.className = 'list-view';
            inCart.forEach(function(produkt) {
                var item = document.createElement('div');
                item.className = 'list-item';
                item.innerHTML =
                    '<img src="' + produkt.image + '" alt="' + produkt.title + '" class="list-item-thumb" onerror="this.style.opacity=\'0\'">' +
                    '<div class="list-item-info">' +
                    '<div class="list-item-title">' + produkt.title + '</div>' +
                    '<div class="list-item-seller">' + produkt.seller + (produkt.platform ? ' · ' + produkt.platform : '') + '</div>' +
                    '</div>' +
                    '<span class="list-item-price neutral">' + produkt.price.toFixed(2) + ' zł</span>' +
                    '<button class="list-item-action" onclick="addToCart(' + produkt.id + ')">Usuń</button>';
                list.appendChild(item);
            });
            cartItems.innerHTML = '';
            cartItems.appendChild(list);
        });
}

function buyNow() {
    var zapisane = getKoszyk();
    var wiadomosc = document.getElementById("wiadomosc");
    if (zapisane.length === 0) { if (wiadomosc) wiadomosc.textContent = "Koszyk jest pusty"; return; }

    fetch("/api/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productList: zapisane.map(function(id) { return { id: id }; }) })
    })
        .then(r => r.json())
        .then(data => {
            if (data.productList && data.productList.length > 0) {
                setKoszyk([]);
                window.location.href = "produkty.html";
            } else {
                if (wiadomosc) wiadomosc.textContent = "Nie udało się dokonać zakupu. Czy jesteś zalogowany?";
            }
        })
        .catch(err => { if (wiadomosc) wiadomosc.textContent = "Błąd: " + err.message; });
}

// ------------------- STRONA "TWOJE PRODUKTY" -------------------
function loadMyPage() {
    loadMyProducts();
    loadTransactions();
}

function loadMyProducts() {
    var container = document.getElementById("my-products");
    if (!container) return;

    fetch("/api/myproducts")
        .then(r => r.json())
        .then(data => {
            var products = data.productList || [];
            if (products.length === 0) {
                container.innerHTML = '<div class="empty-state">Nie masz wystawionych produktów</div>';
                return;
            }

            var list = document.createElement('div');
            list.className = 'list-view';

            products.forEach(function(p) {
                var item = document.createElement('div');
                item.className = 'my-product-item';
                item.innerHTML =
                    '<img src="' + p.image + '" alt="' + p.title + '" class="list-item-thumb" onerror="this.style.opacity=\'0\'">' +
                    '<div class="my-product-info">' +
                        '<div class="my-product-title">' + p.title + '</div>' +
                        '<div class="my-product-meta">' + (p.platform ? p.carrier + ' · ' + p.platform + ' · ' : '') + 'Stan: ' + p.stock + '</div>' +
                    '</div>' +
                    '<span class="my-product-price">' + p.price.toFixed(2) + ' zł</span>' +
                    '<div class="my-product-actions">' +
                        '<button class="btn-edit" onclick="openEditModal(' + p.id + ',\'' + p.title.replace(/'/g, "\\'") + '\',' + p.price + ',' + p.stock + ')">Edytuj</button>' +
                        '<button class="btn-delete" onclick="deleteProduct(' + p.id + ')">Usuń</button>' +
                    '</div>';
                list.appendChild(item);
            });

            container.innerHTML = '';
            container.appendChild(list);
        })
        .catch(function() { container.innerHTML = '<div class="empty-state">Błąd ładowania produktów</div>'; });
}

function openEditModal(id, title, price, stock) {
    document.getElementById("edit-id").value = id;
    document.getElementById("edit-title").value = title;
    document.getElementById("edit-price").value = price;
    document.getElementById("edit-stock").value = stock;
    document.getElementById("edit-wiadomosc").textContent = "";
    document.getElementById("edit-modal").style.display = "flex";
}

function closeEditModal() {
    document.getElementById("edit-modal").style.display = "none";
}

function saveEdit() {
    var id = parseInt(document.getElementById("edit-id").value);
    var title = document.getElementById("edit-title").value;
    var price = parseFloat(document.getElementById("edit-price").value);
    var stock = parseInt(document.getElementById("edit-stock").value);
    var msg = document.getElementById("edit-wiadomosc");

    fetch("/api/products", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: id, title: title, price: price, stock: stock, carrier: 0, link: "" })
    })
        .then(r => r.json())
        .then(data => {
            if (data.ok) {
                closeEditModal();
                loadMyProducts();
            } else {
                msg.textContent = "Błąd zapisu";
            }
        })
        .catch(err => { msg.textContent = "Błąd: " + err.message; });
}

function deleteProduct(id) {
    if (!confirm("Na pewno chcesz usunąć ten produkt?")) return;

    fetch("/api/products/" + id, { method: "DELETE" })
        .then(r => r.json())
        .then(data => {
            if (data.ok) {
                loadMyProducts();
            } else {
                alert("Nie udało się usunąć produktu");
            }
        })
        .catch(function() { alert("Błąd połączenia"); });
}

// ------------------- TRANSAKCJE -------------------
function loadTransactions() {
    var listEl = document.getElementById("transactions-list");
    var balanceEl = document.getElementById("balance-amount");
    if (!listEl) return;

    fetch("/api/transactions")
        .then(r => r.json())
        .then(data => {
            var products = data.productList || [];

            // Bilans
            if (balanceEl) {
                var total = products.reduce(function(sum, p) { return sum + p.price; }, 0);
                balanceEl.textContent = (total >= 0 ? '+' : '') + total.toFixed(2) + ' zł';
                balanceEl.className = 'balance-amount ' + (total > 0 ? 'positive' : total < 0 ? 'negative' : 'zero');
            }

            if (products.length === 0) {
                listEl.innerHTML = '<div class="empty-state">Brak transakcji</div>';
                return;
            }

            var listView = document.createElement('div');
            listView.className = 'list-view';

            products.forEach(function(produkt) {
                var neg = produkt.price < 0;
                var priceClass = neg ? 'negative' : 'positive';
                var priceStr = (neg ? '' : '+') + produkt.price.toFixed(2) + ' zł';

                var item = document.createElement('div');
                item.className = 'list-item';
                item.innerHTML =
                    '<img src="' + produkt.image + '" alt="' + produkt.title + '" class="list-item-thumb" onerror="this.style.opacity=\'0\'">' +
                    '<div class="list-item-info">' +
                    '<div class="list-item-title">' + produkt.title + '</div>' +
                    '<div class="list-item-seller">' + produkt.seller + (produkt.platform ? ' · ' + produkt.platform : '') + '</div>' +
                    '</div>' +
                    '<span class="list-item-price ' + priceClass + '">' + priceStr + '</span>';
                listView.appendChild(item);
            });

            listEl.innerHTML = '';
            listEl.appendChild(listView);
        })
        .catch(function() { listEl.innerHTML = '<div class="empty-state">Błąd ładowania transakcji</div>'; });
}

// ------------------- ADRES -------------------
function loadAddress() {
    fetch("/api/profile")
        .then(r => r.json())
        .then(data => {
            if (!data) return;
            ['country','city','zipCode','street'].forEach(function(id) {
                var el = document.getElementById(id);
                if (el) el.value = data[id] || '';
            });
            var addr = document.getElementById("address");
            if (addr) addr.value = data.number || '';
        })
        .catch(function(err) { console.error("Błąd ładowania adresu:", err); });
}

function saveAddress() {
    var wiadomosc = document.getElementById("wiadomosc");
    fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            country: document.getElementById("country").value,
            city: document.getElementById("city").value,
            zipCode: document.getElementById("zipCode").value,
            street: document.getElementById("street").value,
            number: document.getElementById("address").value
        })
    })
        .then(r => r.json())
        .then(data => { wiadomosc.textContent = data.ok ? "Zapisano pomyślnie" : "Błąd zapisu — czy jesteś zalogowany?"; })
        .catch(err => { wiadomosc.textContent = "Błąd: " + err.message; });
}

// ------------------- DODAWANIE PRODUKTU -------------------
function loadCarriers() {
    var select = document.getElementById("carrier");
    if (!select) return;
    fetch("/api/carrier")
        .then(r => r.json())
        .then(data => {
            data.forEach(function(c) {
                var opt = document.createElement("option");
                opt.value = c.id;
                opt.textContent = c.name + (c.hardware ? " (" + c.hardware + ")" : "");
                select.appendChild(opt);
            });
        })
        .catch(function(err) { console.error("Błąd ładowania nośników:", err); });
}

// File upload — converts to base64 data URL for <img> preview and sends link field
function initFileUpload() {
    var fileInput = document.getElementById("image-file");
    var fileNameDisplay = document.getElementById("file-name-display");
    if (!fileInput) return;

    fileInput.addEventListener("change", function() {
        var file = fileInput.files[0];
        if (!file) return;
        if (fileNameDisplay) fileNameDisplay.textContent = file.name;

        var reader = new FileReader();
        reader.onload = function(e) {
            // Store data URL so addProduct() can send it
            fileInput.dataset.dataUrl = e.target.result;
        };
        reader.readAsDataURL(file);
    });
}

function addProduct() {
    var wiadomosc = document.getElementById("wiadomosc");
    var fileInput = document.getElementById("image-file");
    var linkInput = document.getElementById("link");

    // Use file upload if available, otherwise fall back to URL field
    var imageLink = "";
    if (fileInput && fileInput.dataset.dataUrl) {
        imageLink = fileInput.dataset.dataUrl;
    } else if (linkInput) {
        imageLink = linkInput.value;
    }

    var payload = {
        title: document.getElementById("title").value,
        price: parseFloat(document.getElementById("price").value),
        stock: parseInt(document.getElementById("stock").value),
        carrier: parseInt(document.getElementById("carrier").value),
        link: imageLink
    };

    fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
        .then(r => r.json())
        .then(data => {
            if (data.ok) {
                wiadomosc.textContent = "Produkt dodany pomyślnie";
                setTimeout(function() { window.location.href = "produkty.html"; }, 1000);
            } else {
                wiadomosc.textContent = "Błąd dodawania produktu — czy jesteś zalogowany?";
            }
        })
        .catch(err => { wiadomosc.textContent = "Błąd: " + err.message; });
}

// ------------------- DYNAMICZNE MENU -------------------
function isLoggedIn() {
    return !!localStorage.getItem("token");
}

function buildMenuButtons() {
    var container = document.getElementById("menu-buttons");
    if (!container) return;

    var logoLink = document.getElementById("logo_href");
    if (logoLink && !logoLink.getAttribute("href")) {
        logoLink.href = isLoggedIn() ? "mainpage.html" : "index.html";
    }

    var buttons;
    if (isLoggedIn()) {
        buttons = [
            { href: "produkty.html", icon: "img/produkty.png", text: "Twoje produkty" },
            { href: "ustawienia.html", icon: "img/ustawienia.png", text: "Ustawienia konta" },
            { href: "basket.html", icon: "img/koszyk.png", text: "Koszyk" }
        ];
    } else {
        buttons = [
            { href: "register.html", icon: "img/utworzkonto.png", text: "Utwórz konto" },
            { href: "login.html", icon: "img/ustawienia.png", text: "Zaloguj się" },
            { href: "basket.html", icon: "img/koszyk.png", text: "Koszyk" }
        ];
    }

    var path = window.location.pathname.split('/').pop() || 'index.html';
    buttons.forEach(function(b) {
        var a = document.createElement('a');
        a.href = b.href;
        a.className = 'menu_href';
        var div = document.createElement('div');
        div.className = 'menu_button';
        if (b.href === path) div.classList.add('active');
        div.innerHTML = '<img src="' + b.icon + '" alt="">' +
            '<span class="menu_button_text">' + b.text + '</span>';
        a.appendChild(div);
        container.appendChild(a);
    });
}

// ------------------- INIT -------------------
document.addEventListener("DOMContentLoaded", function() {
    var searchInput = document.getElementById("szukaj_input");
    if (searchInput) searchInput.addEventListener("keyup", filterProducts);

    var lupa = document.getElementById("lupa");
    if (lupa) lupa.addEventListener("click", filterProducts);

    initFileUpload();
    buildMenuButtons();

    // Mark active tab (for pages with static menu)
    var path = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.menu_href').forEach(function(a) {
        var href = a.getAttribute('href');
        if (href === path) {
            var btn = a.querySelector('.menu_button');
            if (btn) btn.classList.add('active');
        }
    });
});
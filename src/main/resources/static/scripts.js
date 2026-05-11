// ============================================================
// GameStart - wspólne funkcje JS dla wszystkich stron
// ============================================================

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
        .then(response => response.json())
        .then(data => {
            if (data.ok) {
                localStorage.setItem("token", data.data.token);
                window.location.href = "mainpage.html";
            } else {
                wiadomosc.textContent = "Błąd logowania: " + (data.data ? data.data.message : "nieznany błąd");
            }
        })
        .catch(err => {
            wiadomosc.textContent = "Błąd połączenia: " + err.message;
        });
}

// ------------------- REJESTRACJA -------------------
function register() {
    var wiadomosc = document.getElementById("wiadomosc");
    var password = document.getElementById("password").value;
    var confirmPassword = document.getElementById("confirm-password").value;

    if (password !== confirmPassword) {
        wiadomosc.textContent = "Hasła nie są identyczne";
        return;
    }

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
        .then(response => response.json())
        .then(data => {
            if (data.ok) {
                wiadomosc.textContent = "Rejestracja udana. Możesz się zalogować.";
                setTimeout(() => { window.location.href = "login.html"; }, 1500);
            } else {
                wiadomosc.textContent = "Błąd rejestracji: " + (data.data ? data.data.message : "nieznany błąd");
            }
        })
        .catch(err => {
            wiadomosc.textContent = "Błąd połączenia: " + err.message;
        });
}

// ------------------- WYLOGOWANIE -------------------
function logout() {
    fetch("/api/logout", { method: "DELETE" })
        .then(() => {
            localStorage.removeItem("token");
            window.location.href = "index.html";
        })
        .catch(err => {
            console.error("Błąd wylogowania:", err);
            localStorage.removeItem("token");
            window.location.href = "index.html";
        });
}

// ------------------- ŁADOWANIE PRODUKTÓW (strona główna) -------------------
var produkty = [];

function loadProducts() {
    fetch("/api/products")
        .then(response => response.json())
        .then(data => {
            produkty = data.productList || [];
            showProducts();
        })
        .catch(err => console.error("Błąd ładowania produktów:", err));
}

function showProducts() {
    var container = document.getElementById("container");
    if (!container) return;
    container.innerHTML = '<div class="row" id="row0"></div>';
    var row = 0;
    var rowcontainer = document.getElementById("row" + row);
    var i = 0;

    var zapisane = getKoszyk();

    produkty.forEach(produkt => {
        var code = "";
        code += '<div class="game-container" data-product-id="' + produkt.id + '"> ';
        code += '<div class="game-image-container"><img src="' + produkt.image + '" alt="' + produkt.title + '" class="game-image"></div>';
        code += '<div class="game-price">' + produkt.price + ' zł</div>';
        code += '<div class="game-title">' + produkt.title + '</div>';
        code += '<div class="game-author">Sprzedawca: ' + produkt.seller + '</div>';
        if (zapisane.includes(produkt.id)) {
            code += '<button class="add-to-cart" data-added="true" onclick="addToCart(' + produkt.id + ')">Dodano</button>';
        } else {
            code += '<button class="add-to-cart" data-added="false" onclick="addToCart(' + produkt.id + ')">Dodaj do koszyka</button>';
        }
        code += '</div>';
        rowcontainer.innerHTML += code;
        if (i % 3 == 2) {
            row++;
            container.innerHTML += '<div class="row" id="row' + row + '"></div>';
            rowcontainer = document.getElementById("row" + row);
        }
        i++;
    });
}

function filterProducts() {
    var input = document.getElementById("szukaj_input");
    if (!input) return;
    var filter = input.value.toLowerCase();
    var container = document.getElementById("container");
    container.innerHTML = '<div class="row" id="row0"></div>';
    var row = 0;
    var rowcontainer = document.getElementById("row" + row);
    var i = 0;

    var zapisane = getKoszyk();

    produkty.forEach(produkt => {
        if (produkt.title.toLowerCase().includes(filter)) {
            var code = "";
            code += '<div class="game-container" data-product-id="' + produkt.id + '"> ';
            code += '<div class="game-image-container"><img src="' + produkt.image + '" alt="' + produkt.title + '" class="game-image"></div>';
            code += '<div class="game-price">' + produkt.price + ' zł</div>';
            code += '<div class="game-title">' + produkt.title + '</div>';
            code += '<div class="game-author">Sprzedawca: ' + produkt.seller + '</div>';
            if (zapisane.includes(produkt.id)) {
                code += '<button class="add-to-cart" data-added="true" onclick="addToCart(' + produkt.id + ')">Dodano</button>';
            } else {
                code += '<button class="add-to-cart" data-added="false" onclick="addToCart(' + produkt.id + ')">Dodaj do koszyka</button>';
            }
            code += '</div>';
            rowcontainer.innerHTML += code;
            if (i % 3 == 2) {
                row++;
                container.innerHTML += '<div class="row" id="row' + row + '"></div>';
                rowcontainer = document.getElementById("row" + row);
            }
            i++;
        }
    });
}

// ------------------- KOSZYK (localStorage) -------------------
function getKoszyk() {
    var zapisaneId = localStorage.getItem("zapisaneId");
    if (zapisaneId) {
        try { return JSON.parse(zapisaneId); } catch (e) { return []; }
    }
    return [];
}

function setKoszyk(arr) {
    localStorage.setItem("zapisaneId", JSON.stringify(arr));
}

function addToCart(id) {
    var gameContainer = document.querySelector('.game-container[data-product-id="' + id + '"]');
    var zapisane = getKoszyk();
    if (gameContainer) {
        var button = gameContainer.querySelector("button");
        if (button) {
            if (button.dataset.added === "false") {
                button.dataset.added = "true";
                button.textContent = "Dodano";
                if (!zapisane.includes(id)) zapisane.push(id);
            } else {
                button.dataset.added = "false";
                button.textContent = "Dodaj do koszyka";
                zapisane = zapisane.filter(x => x !== id);
            }
            setKoszyk(zapisane);
        }
    } else {
        // wywołanie z poziomu koszyka — usuwanie
        zapisane = zapisane.filter(x => x !== id);
        setKoszyk(zapisane);
        showCart();
    }
}

// ------------------- WIDOK KOSZYKA -------------------
function showCart() {
    var cartItems = document.getElementById("cart-items");
    if (!cartItems) return;
    var zapisane = getKoszyk();

    if (zapisane.length === 0) {
        cartItems.innerHTML = '<p style="text-align: center;">Brak produktów w koszyku</p>';
        return;
    }

    fetch("/api/products")
        .then(response => response.json())
        .then(data => {
            var allProducts = data.productList || [];
            var inCart = allProducts.filter(p => zapisane.includes(p.id));
            if (inCart.length === 0) {
                cartItems.innerHTML = '<p style="text-align: center;">Brak produktów w koszyku</p>';
                return;
            }
            var html = '<div class="row" id="row0"></div>';
            cartItems.innerHTML = html;
            var rowcontainer = document.getElementById("row0");
            var row = 0;
            var i = 0;
            inCart.forEach(produkt => {
                var code = "";
                code += '<div class="game-container" data-product-id="' + produkt.id + '"> ';
                code += '<div class="game-image-container"><img src="' + produkt.image + '" alt="' + produkt.title + '" class="game-image"></div>';
                code += '<div class="game-price">' + produkt.price + ' zł</div>';
                code += '<div class="game-title">' + produkt.title + '</div>';
                code += '<div class="game-author">Sprzedawca: ' + produkt.seller + '</div>';
                code += '<button class="add-to-cart" onclick="addToCart(' + produkt.id + ')">Usuń z koszyka</button>';
                code += '</div>';
                rowcontainer.innerHTML += code;
                if (i % 3 === 2) {
                    row++;
                    cartItems.innerHTML += '<div class="row" id="row' + row + '"></div>';
                    rowcontainer = document.getElementById("row" + row);
                }
                i++;
            });
        });
}

function buyNow() {
    var zapisane = getKoszyk();
    var wiadomosc = document.getElementById("wiadomosc");
    if (zapisane.length === 0) {
        if (wiadomosc) wiadomosc.textContent = "Koszyk jest pusty";
        return;
    }
    var productList = { productList: zapisane.map(id => ({ id: id })) };

    fetch("/api/buy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(productList)
    })
        .then(response => response.json())
        .then(data => {
            if (data.productList && data.productList.length > 0) {
                setKoszyk([]);
                window.location.href = "produkty.html";
            } else {
                if (wiadomosc) wiadomosc.textContent = "Nie udało się dokonać zakupu. Czy jesteś zalogowany?";
            }
        })
        .catch(err => {
            if (wiadomosc) wiadomosc.textContent = "Błąd: " + err.message;
        });
}

// ------------------- TRANSAKCJE (produkty.html) -------------------
function loadTransactions() {
    var list = document.getElementById("transactions-list");
    if (!list) return;
    fetch("/api/transactions")
        .then(response => response.json())
        .then(data => {
            var products = data.productList || [];
            if (products.length === 0) {
                list.innerHTML = '<p style="text-align: center;">Brak transakcji</p>';
                return;
            }
            list.innerHTML = '<div class="row" id="row0"></div>';
            var rowcontainer = document.getElementById("row0");
            var row = 0;
            var i = 0;
            products.forEach(produkt => {
                var code = "";
                code += '<div class="game-container"> ';
                code += '<div class="game-image-container"><img src="' + produkt.image + '" alt="' + produkt.title + '" class="game-image"></div>';
                code += '<div class="game-price">' + produkt.price + ' zł</div>';
                code += '<div class="game-title">' + produkt.title + '</div>';
                code += '<div class="game-author">Sprzedawca: ' + produkt.seller + '</div>';
                code += '</div>';
                rowcontainer.innerHTML += code;
                if (i % 3 === 2) {
                    row++;
                    list.innerHTML += '<div class="row" id="row' + row + '"></div>';
                    rowcontainer = document.getElementById("row" + row);
                }
                i++;
            });
        })
        .catch(err => {
            list.innerHTML = '<p style="text-align: center;">Błąd ładowania transakcji</p>';
        });
}

// ------------------- USTAWIENIA - ADRES -------------------
function loadAddress() {
    fetch("/api/profile")
        .then(response => response.json())
        .then(data => {
            if (!data) return;
            if (document.getElementById("country")) document.getElementById("country").value = data.country || "";
            if (document.getElementById("city")) document.getElementById("city").value = data.city || "";
            if (document.getElementById("zipCode")) document.getElementById("zipCode").value = data.zipCode || "";
            if (document.getElementById("street")) document.getElementById("street").value = data.street || "";
            if (document.getElementById("address")) document.getElementById("address").value = data.number || "";
        })
        .catch(err => console.error("Błąd ładowania adresu:", err));
}

function saveAddress() {
    var wiadomosc = document.getElementById("wiadomosc");
    var payload = {
        country: document.getElementById("country").value,
        city: document.getElementById("city").value,
        zipCode: document.getElementById("zipCode").value,
        street: document.getElementById("street").value,
        number: document.getElementById("address").value
    };

    fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
        .then(response => response.json())
        .then(data => {
            if (data.ok) {
                wiadomosc.textContent = "Pomyślnie zmieniono dane";
            } else {
                wiadomosc.textContent = "Błąd zapisu danych - czy jesteś zalogowany?";
            }
        })
        .catch(err => {
            wiadomosc.textContent = "Błąd: " + err.message;
        });
}

// ------------------- DODAWANIE PRODUKTU -------------------
function loadCarriers() {
    var select = document.getElementById("carrier");
    if (!select) return;
    fetch("/api/carrier")
        .then(response => response.json())
        .then(data => {
            data.forEach(c => {
                var opt = document.createElement("option");
                opt.value = c.id;
                opt.textContent = c.name + (c.hardware ? " (" + c.hardware + ")" : "");
                select.appendChild(opt);
            });
        })
        .catch(err => console.error("Błąd ładowania nośników:", err));
}

function addProduct() {
    var wiadomosc = document.getElementById("wiadomosc");
    var payload = {
        title: document.getElementById("title").value,
        price: parseFloat(document.getElementById("price").value),
        stock: parseInt(document.getElementById("stock").value),
        carrier: parseInt(document.getElementById("carrier").value),
        link: document.getElementById("link").value
    };

    fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    })
        .then(response => response.json())
        .then(data => {
            if (data.ok) {
                wiadomosc.textContent = "Produkt dodany pomyślnie";
                setTimeout(() => { window.location.href = "produkty.html"; }, 1000);
            } else {
                wiadomosc.textContent = "Błąd dodawania produktu - czy jesteś zalogowany?";
            }
        })
        .catch(err => {
            wiadomosc.textContent = "Błąd: " + err.message;
        });
}

// ------------------- INICJALIZACJA -------------------
document.addEventListener("DOMContentLoaded", function () {
    // pole wyszukiwania - obsługa Enter i wpisywania
    var searchInput = document.getElementById("szukaj_input");
    if (searchInput) {
        searchInput.addEventListener("keyup", filterProducts);
    }
    var lupa = document.getElementById("lupa");
    if (lupa) {
        lupa.addEventListener("click", filterProducts);
    }
});

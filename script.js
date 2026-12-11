// check if there is a cart on localStorage
const savedCart = localStorage.getItem("userCart");
// set cart to saved data, otherwise empty
const cart = savedCart ? JSON.parse(savedCart) : [];
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");

// register Service Worker and call from service-worker file
// catch for registration error that logs to console
// needs own file to function in the background
// not necessary to link service-worker.js in HTML as this file calls it
if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js").catch(function(error) {
        console.error("Service worker registration failed:", error);
    });
}

// update cart array by adding or removing items
function updateCart() {
    // when function runs, empty JS array and clear HTML code
    cartItems.innerHTML = "";
    let total = 0;
    // empty cart check
    if (cart.length === 0) {
        const emptyMessage = document.createElement("li");
        emptyMessage.textContent = "Your cart is empty.";
        cartItems.appendChild(emptyMessage);
    }
    // list each item and add quantity
    cart.forEach(function (item) {
        const listItem = document.createElement("li");
        listItem.textContent = item.name + " x " + item.quantity;
        cartItems.appendChild(listItem);
        total += item.price * item.quantity;
    });
    // update cart localStorage
    localStorage.setItem("userCart", JSON.stringify(cart));
    // add £ to total, making 2 units after decimal point for pennies
    cartTotal.textContent = "£" + total.toFixed(2);
}

// "add to cart" button on all shop items
document.querySelectorAll(".add-to-cart").forEach(function(button) {
    button.addEventListener("click", function () {
        // set product to add via closest "product-card" entity to button
        const product = button.closest(".product-card");
        // add chosen product details to array
        const details = product.querySelectorAll("p");
        // name is index 0
        const name = details[0].textContent.trim();
        // price is index 1
        const price = Number(details[1].textContent.replace("£", ""));
        // set cartItem to store current item's name
        const cartItem = cart.find(function (item) {
            return item.name === name;
        });
        // if cartItem has item of same name, increment
        // otherwise add to cart array
        if (cartItem) {
            cartItem.quantity += 1;
        } else {
            cart.push({ name: name, price: price, quantity: 1 });
        }
        // callback
        updateCart();
    });
});

// function to clear cart of items
document.getElementById("clear-cart").addEventListener("click", function() {
    cart.length = 0;
    updateCart();
    localStorage.removeItem("userCart");
});

// immediately update cart to show localStorage works
updateCart();

// store selected font from HTML
const fontChoice = document.getElementById("font-choice");
// grab font from sessionStorage key
const savedFont = sessionStorage.getItem("font");
// if variable exists, store selected font & update page font
if (savedFont) {
    fontChoice.value = savedFont;
    document.body.style.fontFamily = savedFont;
}
// add selection listener to font drop-down
fontChoice.addEventListener("change", function() {
    // set page font to selected
    document.body.style.fontFamily = fontChoice.value;
    // store font in sessionStorage
    sessionStorage.setItem("font", fontChoice.value);
});

/*
 * function to save username as cookie
 * `if` condition saves name only when consent is true and username is not empty
 * `encodeURIComponent` makes user entry safe to store as certain characters could cause problems when reading/writing data
 * includes catch to advise cookie acceptance to store username
 */
function saveUsername() {
    const username = document.getElementById("username").value.trim();
    if (localStorage.getItem("cookieConsent") === "true" && username !== "") {
        document.cookie = "username=" + encodeURIComponent(username) + "; max-age=86400; path=/;";
        showWelcomeMessage();
        document.getElementById("cookieConsentValue").textContent = "Your name has been saved.";
    } else if (localStorage.getItem("cookieConsent") !== "true") {
        document.getElementById("cookieConsentValue").textContent = "Accept cookies before saving your name.";
    }
}

// takes form value and saves as cookie using callback
document.getElementById("name-form").addEventListener("submit", function(event) {
    // stops submission and page reload
    event.preventDefault();
    saveUsername();
});

// reads username cookie and returns the value
function readUsernameCookie() {
    const cookies = document.cookie.split("; ");
    // separates the key-value pair then reads and checks if username exists
    for (let i = 0; i < cookies.length; i++) {
        const parts = cookies[i].split("=");
        // decodes username if exists
        if (parts[0] === "username") {
            return decodeURIComponent(parts[1]);
        }
    }
    // return empty if no username exists
    return "";
}

// sets `username` as decoded username cookie and changes HTML welcome element
// if no `username` exists, shows default welcome message
function showWelcomeMessage() {
    const username = readUsernameCookie();
    const welcomeMessage = document.getElementById("welcome-message");
    if (username) {
        welcomeMessage.textContent = "Welcome back, " + username + "!";
    } else {
        welcomeMessage.textContent = "Welcome!";
    }
}

function deleteCookie(name) {
    document.cookie = name + "=; max-age=0; path=/";
}

// grab elements related to cookie consent
const banner = document.getElementById("cookie-consent-banner");
const consentMessage = document.getElementById("cookieConsentValue");
const consentGiven = localStorage.getItem("cookieConsent");

// display cookie consent banner if undecided (or reset)
if (consentGiven === null) {
    banner.style.display = "block";
}

showWelcomeMessage();

// accept cookies button, set to delete after 1 day
document.getElementById("accept-cookies").addEventListener("click", function() {
    localStorage.setItem("cookieConsent", "true");
    document.cookie = "consent=true; max-age=86400; path=/;";
    banner.style.display = "none";
    consentMessage.textContent = "You accepted cookies.";
});

// decline cookies button, delete to be safe
document.getElementById("decline-cookies").addEventListener("click", function() {
    localStorage.setItem("cookieConsent", "false");
    deleteCookie("username");
    deleteCookie("consent");
    banner.style.display = "none";
    consentMessage.textContent = "You declined cookies. Your name will not be saved.";
    showWelcomeMessage();
});

// reset cookies and preferences button
document.getElementById("reset-preferences").addEventListener("click", function() {
    deleteCookie("username");
    deleteCookie("consent");
    localStorage.removeItem("cookieConsent");
    sessionStorage.removeItem("font");
    fontChoice.value = "Arial, sans-serif";
    document.body.style.fontFamily = "";
    document.getElementById("username").value = "";
    consentMessage.textContent = "Preferences reset. Choose whether to accept cookies.";
    banner.style.display = "block";
    showWelcomeMessage();
});
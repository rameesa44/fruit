document.addEventListener('DOMContentLoaded', () => {
  const menuIcon = document.getElementById('menuIcon');
  const navLinks = document.querySelector('.nav-links');
  const navButtons = document.querySelector('.nav-buttons');

  menuIcon.addEventListener('click', () => {
    navLinks.classList.toggle('active');
    navButtons.classList.toggle('active');
  });
// Close menu when any element inside nav is clicked
  [...navLinks.children, ...navButtons.children].forEach(item => {
    item.addEventListener('click', () => {
      navLinks.classList.remove('active');
      navButtons.classList.remove('active');
    });
  });
});
// ===== AUTH MODAL =====
function openAuthModal() {
  document.getElementById("authModal").style.display = "flex";
  showLogin();
}
function closeAuthModal() {
  document.getElementById("authModal").style.display = "none";
}

// ===== SWITCH LOGIN / SIGNUP =====
function showSignUp() {
  document.getElementById("loginSection").style.display = "none";
  document.getElementById("signupSection").style.display = "block";
}
function showLogin() {
  document.getElementById("signupSection").style.display = "none";
  document.getElementById("loginSection").style.display = "block";
}

// ===== SIGNUP FUNCTION =====
function signup() {
  let name = document.getElementById("signupName").value.trim();
  let email = document.getElementById("signupEmail").value.trim();
  let password = document.getElementById("signupPassword").value.trim();

  // Cute bubble error function
  function showErrorBubble(msg) {
    let bubble = document.createElement('div');
    bubble.className = 'error-bubble';
    bubble.innerText = msg;
    document.body.appendChild(bubble);

    setTimeout(() => bubble.style.opacity = '1', 10);
    setTimeout(() => {
      bubble.style.opacity = '0';
      setTimeout(() => bubble.remove(), 500);
    }, 3000);
  }

  // ===== SIGNUP VALIDATION =====
  if (!name && !email && !password) {
    showErrorBubble("Please fill in all fields first!");
    return;
  }
  if (name.length < 2) {
    showErrorBubble("Name must be at least 2 characters!");
    return;
  }
  let emailPattern = /^[^ ]+@[^ ]+\.[a-z]{2,3}$/;
  if (!emailPattern.test(email)) {
    showErrorBubble("Enter a valid email (example@example.com)");
    return;
  }
  if (password.length < 6) {
    showErrorBubble("Password must be at least 6 characters!");
    return;
  }

  let users = JSON.parse(localStorage.getItem("fruitopiaUsers")) || [];
  if (users.some(user => user.email === email)) {
    showErrorBubble("Email already registered!");
    return;
  }

  // Save user to localStorage
  let user = { name, email, password };
  localStorage.setItem("fruitopiaUser", JSON.stringify(user));
  localStorage.setItem("isLoggedIn", "true");

  currentUser = user; // Update currentUser

  closeAuthModal();
  showWelcomeMessage(`🎉 Welcome ${name}! Thanks for signing up 🍓🍎🍊`);
}

// ===== LOGIN FUNCTION =====
function login() {
  let email = document.getElementById("loginEmail").value.trim();
  let password = document.getElementById("loginPassword").value.trim();

  let savedUser = JSON.parse(localStorage.getItem("fruitopiaUser"));

  if (savedUser && savedUser.email === email && savedUser.password === password) {
    localStorage.setItem("isLoggedIn", "true");
    currentUser = savedUser; // Update currentUser
    closeAuthModal();
    showWelcomeMessage(`Welcome back, ${savedUser.name}! 🍇🍍🥭`);
  } else {
    showError("Invalid email or password!");
  }
}

function showError(msg) {
  const errorDiv = document.getElementById('loginError');
  errorDiv.textContent = msg;
  errorDiv.style.display = 'block';

  // Auto hide after 2 seconds
  setTimeout(() => {
    errorDiv.style.display = 'none';
  }, 2000);
}

// ===== SHOW WELCOME MESSAGE (top-center bubble) =====
function showWelcomeMessage(msg) {
  let messageBox = document.createElement("div");
  messageBox.innerText = msg;
  messageBox.className = "welcome-msg";
  document.body.appendChild(messageBox);

  setTimeout(() => {
    messageBox.remove();
  }, 4000);
}

// ===== CHECK IF ALREADY LOGGED IN =====
window.onload = function () {
  currentUser = JSON.parse(localStorage.getItem("fruitopiaUser")) || null;
  let loggedIn = localStorage.getItem("isLoggedIn");

  // Load cart from localStorage
  cart = JSON.parse(localStorage.getItem("fruitopiaCart")) || [];
  displayCart();

  if (loggedIn === "true" && currentUser) {
    showWelcomeMessage(`Welcome back, ${currentUser.name}! 🍉🍓🍒`);
  } else {
    showWelcomeMessage("👋 Welcome to Fruitopia! Start shopping now 🛒🍍🍓");
  }
};

// ===== Background click close =====
window.onclick = function (event) {
  let auth = document.getElementById("authModal");
  if (event.target === auth) {
    closeAuthModal();
  }
};

// ===== GLOBAL VARIABLES =====
let cart = [];
let currentUser = JSON.parse(localStorage.getItem("fruitopiaUser")) || null;

// ===== ADD TO CART FUNCTION =====
function addToCart(name, price) {
  if (!currentUser) {
    showErrorBubble("❌ Please sign up / login first!");
    return;
  }

  let existing = cart.find(i => i.name === name);
  if (existing) existing.quantity += 1;
  else cart.push({ name, price, quantity: 1 });

  saveCart();
  renderCart();
  showCartBubble(`${name} added to cart! 🎉`);
}

// ===== OPEN / CLOSE CART =====
function openCart() {
  document.getElementById("cartModal").style.display = "flex";
  renderCart();
}
function closeCart() {
  document.getElementById("cartModal").style.display = "none";
}

// ===== REMOVE FROM CART =====
function removeFromCart(name) {
  cart = cart.filter(item => item.name !== name);
  renderCart();
}

// ===== RENDER CART ===== //
function renderCart() {
  let cartItems = document.getElementById("cart-item");
  let cartTotal = document.getElementById("cartTotal");
  cartItems.innerHTML = "";

  let total = 0;

  cart.forEach(item => {
    total += item.price * item.quantity;

    let div = document.createElement("div");
    div.className = "cart-item";
    div.innerHTML = `
      <span>${item.name}</span>
      <span>$${item.price.toFixed(2)} × ${item.quantity}</span>
      <button class="remove-btn" onclick="removeFromCart('${item.name}')">✖</button>
    `;
    cartItems.appendChild(div);
  });

  cartTotal.innerText = total.toFixed(2);
}

// CHECKOUT //
function checkout() {
  if (cart.length === 0) {
    showErrorBubble("❌ Your cart is empty!");
    return;
  }

  let total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  alert(`✅ Your order is placed!\nThanks for ordering 💖\nTotal Amount: $${total.toFixed(2)}`);

  cart = [];
  renderCart();
  closeCart();
}

document.getElementById("checkoutBtn").addEventListener("click", () => {
  showCheckoutPopup("Order Placed Successfully!");
});
function showCheckoutPopup(msg, total) {
  let popup = document.createElement("div");
  popup.className = "checkout-popup";
  popup.innerHTML = `
    <div class="checkout-box">
      <h2>✅ ${msg}</h2>
      <p>Total Amount: $${total.toFixed(2)}</p>
      <button onclick="this.closest('.checkout-popup').remove()">OK</button>
    </div>
  `;
  document.body.appendChild(popup);

  // animate fade in
  setTimeout(() => popup.style.opacity = "1", 10);

  // auto remove after 4s
  setTimeout(() => {
    popup.style.opacity = "0";
    setTimeout(() => popup.remove(), 500);
  }, 4000);
}


function checkout() {
  if (cart.length === 0) {
    showErrorBubble("❌ Your cart is empty!");
    return;
  }

  let total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  showCheckoutPopup("Your order is placed!", total);

  cart = [];
  renderCart();
  closeCart();
}

// SAVE CART //
function saveCart() {
  localStorage.setItem("fruitopiaCart", JSON.stringify(cart));
}

// CART SUCCESS/ERROR BUBBLES //
function showCartBubble(msg) {
  let bubble = document.createElement('div');
  bubble.className = 'success-bubble';
  bubble.innerText = msg;
  document.body.appendChild(bubble);

  setTimeout(() => bubble.style.opacity = '1', 10);
  setTimeout(() => {
    bubble.style.opacity = '0';
    setTimeout(() => bubble.remove(), 500);
  }, 2500);
}












const API_URL = "http://localhost:5000";

// ==================== BOOK LIST ====================
function fetchBooks() {
    fetch(`${API_URL}/books`)
        .then(res => res.json())
        .then(books => {
            const bookList = document.getElementById('bookList');
            bookList.innerHTML = "";

            books.forEach(book => {
                bookList.innerHTML += `
                    <div class="book-card">
                        <img src="images/${book.image}" alt="${book.title}">
                        <h3>${book.title}</h3>
                        <p>By ${book.author}</p>
                        <p><strong>₹${book.price}</strong></p>
                        <button onclick="addToCart(${book.id})">Add to Cart</button>
                        <button onclick="buyBook(${book.id})">Buy Now</button>
                    </div>
                `;
            });
        });
}

// ==================== CART ====================
function fetchCart() {
    const userId = getUserId();
    if (!userId) return;

    fetch(`${API_URL}/cart/${userId}`)
        .then(res => res.json())
        .then(items => {
            const cartItems = document.getElementById('cartItems');
            cartItems.innerHTML = "";

            items.forEach(book => {
                cartItems.innerHTML += `
                    <div class="cart-card">
                        <img src="images/${book.image}" alt="${book.title}">
                        <h3>${book.title}</h3>
                        <p>By ${book.author}</p>
                        <p><strong>₹${book.price}</strong></p>
                        <button onclick="buyBook(${book.id})">Buy Now</button>
                        <button onclick="removeFromCart(${book.id})">Uncart</button>
                    </div>
                `;
            });
        });
}

// ==================== CART ACTIONS ====================
function addToCart(bookId) {
    const userId = getUserId();
    if (!userId) return;

    fetch(`${API_URL}/cart/add`, postJSON({ userId, bookId }))
        .then(res => res.json())
        .then(() => alert("Book added to cart!"));
}

function removeFromCart(bookId) {
    const userId = getUserId();
    if (!userId) return;

    fetch(`${API_URL}/cart/remove`, postJSON({ userId, bookId }))
        .then(res => res.json())
        .then(() => {
            alert("Item removed from cart!");
            fetchCart();
        })
        .catch(err => console.error("Error removing from cart:", err));
}

// ==================== BUY ====================
function buyBook(bookId) {
    const userId = getUserId();
    if (!userId) return;

    localStorage.setItem('pendingBookId', bookId);
    showModal('paymentModal');
}

function buyAll() {
    const userId = getUserId();
    if (!userId) return;

    localStorage.setItem('pendingBookId', 'ALL');
    showModal('paymentModal');
}

// ==================== PAYMENT ====================
function togglePaymentFields() {
    const method = document.getElementById('paymentMethod').value;
    const isUPI = (method === 'upi');
    const isCard = (method === 'card');

    document.getElementById('upiId').style.display = isUPI ? 'block' : 'none';
    ['cardNumber', 'cardName', 'cardExpiry', 'cardCVV']
        .forEach(id => document.getElementById(id).style.display = isCard ? 'block' : 'none');
}

function processPayment() {
    const method = document.getElementById('paymentMethod').value;
    if (!method) return alert("Please select a payment method!");

    if (method === 'upi' && !val('upiId')) return alert("Please enter UPI ID!");
    if (method === 'card' && (!val('cardNumber') || !val('cardName'))) {
        return alert("Please fill in all card details!");
    }

    hideModal('paymentModal');
    showModal('paymentSuccess');

    setTimeout(() => {
        const userId = getUserId();
        const bookId = localStorage.getItem('pendingBookId');

        if (bookId === 'ALL') {
            fetch(`${API_URL}/cart/${userId}`)
                .then(res => res.json())
                .then(items => items.forEach(b => 
                    fetch(`${API_URL}/cart/buy`, postJSON({ userId, bookId: b.id }))
                ));
        } else {
            fetch(`${API_URL}/cart/buy`, postJSON({ userId, bookId }));
        }

        setTimeout(() => {
            hideModal('paymentSuccess');
            alert("Payment & Purchase Successful!");
        }, 2000);

    }, 1000);
}

// ==================== AUTH ====================
function loginUser(e) {
    e.preventDefault();
    const username = val('username');
    const password = val('password');

    fetch(`${API_URL}/auth/login`, postJSON({ username, password }))
        .then(res => res.json())
        .then(data => {
            if (data.userId) {
                localStorage.setItem('userId', data.userId);
                alert("Login successful!");
                window.location.href = "index.html";
            } else {
                alert("Invalid credentials!");
            }
        });
}

function registerUser(e) {
    e.preventDefault();
    const username = val('regUsername');
    const email = val('regEmail');
    const password = val('regPassword');

    fetch(`${API_URL}/auth/register`, postJSON({ username, password, email }))
        .then(res => res.json())
        .then(data => {
            if (data.message) {
                alert("Registration successful! You can now login.");
                toggleAuth();
            } else {
                alert("Error: " + (data.error || "Registration failed"));
            }
        })
        .catch(err => console.error("Error registering:", err));
}

function toggleAuth() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const toggleText = document.querySelector('.auth-toggle');
    const formTitle = document.getElementById('formTitle');

    const isLoginVisible = loginForm.style.display !== 'none';
    loginForm.style.display = isLoginVisible ? 'none' : 'block';
    registerForm.style.display = isLoginVisible ? 'block' : 'none';
    toggleText.innerHTML = isLoginVisible
        ? "Already have an account? Login"
        : "Don't have an account? Register";
    formTitle.innerHTML = isLoginVisible ? "Register" : "Login";
}

// ==================== HELPERS ====================
function getUserId() {
    const id = localStorage.getItem('userId');
    if (!id) alert("Please login first!");
    return id;
}

function val(id) {
    return document.getElementById(id).value.trim();
}

function postJSON(data) {
    return {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    };
}

function showModal(id) {
    document.getElementById(id).style.display = 'flex';
}

function hideModal(id) {
    document.getElementById(id).style.display = 'none';
}


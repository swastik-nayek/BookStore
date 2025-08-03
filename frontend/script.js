const API_URL = "http://localhost:5000";

// Load Books
function fetchBooks() {
    fetch(`${API_URL}/books`)
        .then(res => res.json())
        .then(books => {
            const bookList = document.getElementById('bookList');
            bookList.innerHTML = "";
            
            books.forEach(book => {
                const card = document.createElement('div');
                card.classList.add('book-card');
                card.innerHTML = `
                    <img src="images/${book.image}" alt="${book.title}">
                    <h3>${book.title}</h3>
                    <p>By ${book.author}</p>
                    <p><strong>₹${book.price}</strong></p>
                    <button onclick="addToCart(${book.id})">Add to Cart</button>
                    <button onclick="buyBook(${book.id})">Buy Now</button>
                `;
                bookList.appendChild(card);
            });
        });
}

// Add to Cart
function addToCart(bookId) {
    const userId = localStorage.getItem('userId');
    if (!userId) return alert("Please login first!");

    fetch(`${API_URL}/cart/add`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, bookId })
    })
    .then(res => res.json())
    .then(() => alert("Book added to cart!"));
}

// Buy Now
function buyBook(bookId) {
    const userId = localStorage.getItem('userId');
    if (!userId) return alert("Please login first!");
    localStorage.setItem('pendingBookId', bookId);
    document.getElementById('paymentModal').style.display = 'flex';
}

// Fetch Cart
function fetchCart() {
    const userId = localStorage.getItem('userId');
    if (!userId) return alert("Please login first!");

    fetch(`${API_URL}/cart/${userId}`)
        .then(res => res.json())
        .then(items => {
            const cartItems = document.getElementById('cartItems');
            cartItems.innerHTML = "";
            items.forEach(book => {
                const card = document.createElement('div');
                card.classList.add('cart-card');
                card.innerHTML = `
                    <img src="images/${book.image}" alt="${book.title}">
                    <h3>${book.title}</h3>
                    <p>By ${book.author}</p>
                    <p><strong>₹${book.price}</strong></p>
                    <button onclick="buyBook(${book.id})">Buy Now</button>
                    <button onclick="removeFromCart(${book.id})">Uncart</button>
                `;
                
                cartItems.appendChild(card);
            });
        });
}

// Buy All
function buyAll() {
    const userId = localStorage.getItem('userId');
    if (!userId) return alert("Please login first!");
    localStorage.setItem('pendingBookId', 'ALL');
    document.getElementById('paymentModal').style.display = 'flex';
}

// Toggle Payment Fields
function togglePaymentFields() {
    let method = document.getElementById('paymentMethod').value;
    document.getElementById('upiId').style.display = (method === 'upi') ? 'block' : 'none';
    document.getElementById('cardNumber').style.display = (method === 'card') ? 'block' : 'none';
    document.getElementById('cardName').style.display = (method === 'card') ? 'block' : 'none';
    document.getElementById('cardExpiry').style.display = (method === 'card') ? 'block' : 'none';
    document.getElementById('cardCVV').style.display = (method === 'card') ? 'block' : 'none';
}

// Process Payment
function processPayment() {
    let method = document.getElementById('paymentMethod').value;
    if (!method) return alert("Please select a payment method!");
    if (method === 'upi' && !document.getElementById('upiId').value.trim()) {
        return alert("Please enter UPI ID!");
    }
    if (method === 'card' && (!document.getElementById('cardNumber').value.trim() || !document.getElementById('cardName').value.trim())) {
        return alert("Please fill in all card details!");
    }

    document.getElementById('paymentModal').style.display = 'none';
    let successBox = document.getElementById('paymentSuccess');
    successBox.style.display = 'block';

    setTimeout(() => {
        let userId = localStorage.getItem('userId');
        let bookId = localStorage.getItem('pendingBookId');

        if (bookId === 'ALL') {
            fetch(`${API_URL}/cart/${userId}`)
                .then(res => res.json())
                .then(items => {
                    items.forEach(book => {
                        fetch(`${API_URL}/cart/buy`, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify({ userId, bookId: book.id })
                        });
                    });
                });
        } else {
            fetch(`${API_URL}/cart/buy`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId, bookId })
            });
        }

        setTimeout(() => {
            successBox.style.display = 'none';
            alert("Payment & Purchase Successful!");
        }, 2000);

    }, 1000);
}

// Login
function loginUser(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value.trim();

    fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    })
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

// Register form toggle (for login.html)
// Toggle between Login & Register
function toggleAuth() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const toggleText = document.querySelector('.auth-toggle');
    const formTitle = document.getElementById('formTitle');

    if (loginForm.style.display === 'none') {
        loginForm.style.display = 'block';
        registerForm.style.display = 'none';
        toggleText.innerHTML = "Don't have an account? Register";
        formTitle.innerHTML = "Login";
    } else {
        loginForm.style.display = 'none';
        registerForm.style.display = 'block';
        toggleText.innerHTML = "Already have an account? Login";
        formTitle.innerHTML = "Register";
    }
}

// Register User
function registerUser(e) {
    e.preventDefault();
    const username = document.getElementById('regUsername').value.trim();
    const email = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value.trim();

    fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, email })
    })
    .then(res => res.json())
    .then(data => {
        if (data.message) {
            alert("Registration successful! You can now login.");
            toggleAuth(); // Switch back to login form
        } else {
            alert("Error: " + (data.error || "Registration failed"));
        }
    })
    .catch(err => console.error("Error registering:", err));
}

function closePaymentModal() {
    document.getElementById('paymentModal').style.display = 'none';
}
function removeFromCart(bookId) {
    const userId = localStorage.getItem('userId');
    if (!userId) return alert("Please login first!");

    fetch(`${API_URL}/cart/remove`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, bookId })
    })
    .then(res => res.json())
    .then(() => {
        alert("Item removed from cart!");
        fetchCart(); // Refresh cart display
    })
    .catch(err => console.error("Error removing from cart:", err));
}



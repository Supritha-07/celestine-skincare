
const API_URL = "https://celestine-skincare.onrender.com/api/orders";

const products = [
    {
        id: 1,
        name: "Glow Serum",
        price: 399,
        image: "https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?w=600"
    },
    {
        id: 2,
        name: "Hydrating Moisturizer",
        price: 299,
        image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=600"
    },
    {
        id: 3,
        name: "Gentle Face Cleanser",
        price: 249,
        image: "https://images.unsplash.com/photo-1556229010-6c3f2c9ca5f8?w=600"
    },
    {
        id: 4,
        name: "Daily Sunscreen",
        price: 349,
        image: "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=600"
    }
];

// Load saved cart
let cart = JSON.parse(localStorage.getItem("celestineCart")) || [];

function saveCart() {
    localStorage.setItem("celestineCart", JSON.stringify(cart));
}

function displayProducts() {
    const productList = document.getElementById("product-list");

    if (!productList) return;

    productList.innerHTML = products.map(product => `
        <div class="product-card">
            <img src="${product.image}" alt="${product.name}">
            <h3>${product.name}</h3>
            <p>₹${product.price}</p>
            <button onclick="addToCart(${product.id})">
                Add to Bag +
            </button>
        </div>
    `).join("");
}

function addToCart(id) {
    const product = products.find(item => item.id === id);
    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity++;
    } else {
        cart.push({...product, quantity: 1});
    }

    updateCart();
    alert(product.name + " added to your bag!");
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    updateCart();
}

function updateCart() {
    saveCart();

    const cartItems = document.getElementById("cart-items");

    if (cartItems) {
        cartItems.innerHTML = cart.length
            ? cart.map(item => `
                <div class="cart-item">
                    <span>${item.name} × ${item.quantity}</span>
                    <span>₹${item.price * item.quantity}</span>
                    <button onclick="removeFromCart(${item.id})">
                        Remove
                    </button>
                </div>
            `).join("")
            : "<p>Your bag is empty.</p>";
    }

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity, 0
    );

    const count = cart.reduce(
        (sum, item) => sum + item.quantity, 0
    );

    const totalElement = document.getElementById("total");
    const countElement = document.getElementById("cart-count");

    if (totalElement) totalElement.textContent = total;
    if (countElement) countElement.textContent = count;
}

// Checkout
const checkoutForm = document.getElementById("checkout-form");

if (checkoutForm) {
    checkoutForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        if (cart.length === 0) {
            alert("Your bag is empty!");
            return;
        }

        const orderData = {
            customer: document.getElementById("customer").value,
            phone: document.getElementById("phone").value,
            address: document.getElementById("address").value,
            items: cart.map(item => ({
                name: item.name,
                price: item.price,
                quantity: item.quantity
            })),
            total: cart.reduce(
                (sum, item) => sum + item.price * item.quantity, 0
            )
        };

        const button = this.querySelector("button");
        button.disabled = true;
        button.textContent = "Placing Order...";

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(orderData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message);
            }

            localStorage.setItem(
                "celestineLastOrder",
                JSON.stringify(orderData)
            );

            cart = [];
            saveCart();

            window.location.href = "success.html";

        } catch (error) {
            alert("Order failed. Please check the backend connection.");
            console.log(error);
        } finally {
            button.disabled = false;
            button.textContent = "Place Order";
        }
    });
}

// Order confirmation
const successDetails = document.getElementById("success-details");

if (successDetails) {
    const order = JSON.parse(
        localStorage.getItem("celestineLastOrder")
    );

    if (order) {
        successDetails.innerHTML = `
            <h3>Thank you, ${order.customer}!</h3>
            <p>Your order has been placed.</p>
            <p>Total: ₹${order.total}</p>
        `;
    }
}

displayProducts();
updateCart();

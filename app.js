// ----------- Data ----------- //
const restaurants = [
    { id: 1, name: "Halvaai", emoji: "🥘", desc: "Authentic traditional sweets and snacks" },
    { id: 2, name: "Pakvaan", emoji: "🍛", desc: "Premium North Indian cuisine" },
    { id: 3, name: "Dawat-e-Ishq", emoji: "🍗", desc: "Rich Mughlai delicacies" },
    { id: 4, name: "Biryani Mahal", emoji: "🍚", desc: "The royal biryani experience" },
    { id: 5, name: "Guddu Chaat Bhandaar", emoji: "🥙", desc: "Spicy and tangy street food" },
    { id: 6, name: "Lassan Chacha", emoji: "🍢", desc: "Garlic infused local favorites" }
];

const menuData = {
    1: [
        { id: 101, name: "Gulab Jamun", price: 5.00, desc: "Soft, melt-in-your-mouth milk solids" },
        { id: 102, name: "Samosa", price: 2.50, desc: "Crispy pastry filled with spiced potatoes" },
        { id: 103, name: "Jalebi", price: 4.00, desc: "Sweet, crispy spirals" },
        { id: 104, name: "Rasgulla", price: 6.00, desc: "Spongy cottage cheese balls in light syrup" },
        { id: 105, name: "Peda", price: 7.00, desc: "Rich, semi-soft sweet milk fudge" },
        { id: 106, name: "Kachodi", price: 3.00, desc: "Flaky fried pastry filled with spiced moong dal" },
        { id: 107, name: "Chai", price: 2.00, desc: "Classic hot, spiced and milky Indian tea" }
    ],
    2: [
        { id: 201, name: "Butter Chicken", price: 15.00, desc: "Creamy tomato curry with tender chicken" },
        { id: 202, name: "Paneer Tikka", price: 12.00, desc: "Grilled cottage cheese" },
        { id: 203, name: "Garlic Naan", price: 3.50, desc: "Fresh flatbread with garlic & butter" },
        { id: 204, name: "Kadhai Chicken", price: 14.50, desc: "Spicy chicken stir-fried with bell peppers" },
        { id: 205, name: "Butter Paneer", price: 13.00, desc: "Paneer cubes in a rich, buttery tomato sauce" },
        { id: 206, name: "Kadhai Paneer", price: 13.50, desc: "Delicious semi-dry curry made with paneer and capsicum" },
        { id: 207, name: "Tawa Roti", price: 1.50, desc: "Whole wheat round flatbread cooked on skillet" },
        { id: 208, name: "Rice", price: 5.00, desc: "Perfectly steamed long-grain basmati rice" },
        { id: 209, name: "Gulaab Jamun", price: 4.50, desc: "Classic sweet reduced milk dumplings" },
        { id: 210, name: "Kheer", price: 6.00, desc: "Traditional sweet, creamy rice pudding" },
        { id: 211, name: "Dal Fry", price: 9.00, desc: "Yellow lentils tempered with ghee and aromatic spices" },
        { id: 212, name: "Mix Veg", price: 10.00, desc: "Assorted vegetables cooked in a dry spice mix" },
        { id: 213, name: "Aalo Matar", price: 9.50, desc: "Potatoes and peas in a mildly spiced gravy" }
    ],
    3: [
        { id: 301, name: "Mutton Korma", price: 18.00, desc: "Slow-cooked mutton in rich spice blend" },
        { id: 302, name: "Chicken Seekh Kebab", price: 14.00, desc: "Minced chicken skewers" }
    ],
    4: [
        { id: 401, name: "Hyderabadi Chicken Biryani", price: 16.00, desc: "Spiced aromatic rice with chicken" },
        { id: 402, name: "Mutton Biryani", price: 20.00, desc: "Premium basmati cooked with tender mutton" },
        { id: 403, name: "Kolkata Biryani", price: 17.50, desc: "Classic biryani served with a signature potato and egg" },
        { id: 404, name: "Handi Biryani", price: 18.00, desc: "Slow-cooked in an earthen clay pot for intense authentic flavors" },
        { id: 405, name: "Raita", price: 3.50, desc: "Cooling yogurt dip blended with spices and cucumber" }
    ],
    5: [
        { id: 501, name: "Aloo Tikki Chaat", price: 6.00, desc: "Potato patties loaded with chutneys" },
        { id: 502, name: "Pani Puri", price: 5.00, desc: "Crispy spheres with tangy mint water" }
    ],
    6: [
        { id: 601, name: "Lasooni Dal Tadka", price: 9.00, desc: "Yellow lentils tempered with extra garlic" },
        { id: 602, name: "Garlic Chicken Drop", price: 13.00, desc: "Signature crispy chicken dish" }
    ]
};

// ----------- State ----------- //
let cart = [];
let currentRestaurant = null;
let currentOrder = null;
let cancelInterval = null;
let pastOrdersCount = 0; // Tracks loyalty points

const CANCELLATION_WINDOW_MS = 10 * 60 * 1000; // 10 minutes

// ----------- DOM Elements ----------- //
const appRoot = document.getElementById("app-root");
const cartNavBtn = document.getElementById("cart-nav-btn");
const cartCount = document.getElementById("cart-count");
const logo = document.querySelector(".logo");

// We need an area to display loyalty points in the header
const headerRight = document.createElement("div");
headerRight.className = "header-right";
headerRight.innerHTML = `
    <div id="loyalty-status" class="loyalty-status" style="display: none;">
        ⭐ <span id="loyalty-text">Points: 0/3</span>
    </div>
`;
document.querySelector(".app-header").appendChild(headerRight);
headerRight.appendChild(cartNavBtn); // move cart button inside header-right

// ----------- Initialization ----------- //
document.addEventListener("DOMContentLoaded", () => {
    logo.addEventListener("click", () => {
        if(currentOrder) return; // Prevent going home if order is active
        renderHome();
    });
    
    cartNavBtn.addEventListener("click", renderCart);
    updateLoyaltyDisplay();
    renderHome();
});

// ----------- Loyalty System ----------- //
function updateLoyaltyDisplay() {
    const loyaltyEl = document.getElementById("loyalty-status");
    const loyaltyText = document.getElementById("loyalty-text");
    
    // We only grant "Free Order" if they completed 3 orders since their last free order.
    // simpler calculation: If their pastOrdersCount count modulo 4 is 3, they are ON their 4th order.
    
    const ordersUnderCurrentCycle = pastOrdersCount % 4;
    
    if (ordersUnderCurrentCycle === 3) {
        loyaltyEl.style.display = "flex";
        loyaltyText.innerText = "Next Order is FREE! 🎉";
        loyaltyEl.style.background = "linear-gradient(45deg, #2ed573, #2ecc71)";
    } else {
        loyaltyEl.style.display = "flex";
        loyaltyText.innerText = `⭐ Points: ${ordersUnderCurrentCycle}/3`;
        loyaltyEl.style.background = "linear-gradient(45deg, #ffd32a, #ff9f43)";
    }
}

// ----------- View Renderers ----------- //

function renderHome() {
    cartNavBtn.style.display = cart.length > 0 ? "flex" : "none";
    
    let html = `
        <h1 class="title-center">Discover the Best Places to Eat</h1>
        <div class="grid-container">
    `;

    restaurants.forEach(rest => {
        html += `
            <div class="card" onclick="openMenu(${rest.id})">
                <div class="restaurant-emoji">${rest.emoji}</div>
                <h3 class="card-title">${rest.name}</h3>
                <p class="card-desc">${rest.desc}</p>
            </div>
        `;
    });

    html += `</div>`;
    appRoot.innerHTML = html;
}

window.openMenu = (restaurantId) => {
    const restaurant = restaurants.find(r => r.id === restaurantId);
    currentRestaurant = restaurant;
    const items = menuData[restaurantId] || [];

    let html = `
        <div class="view">
            <div class="menu-header">
                <h2>${restaurant.name} Menu</h2>
                <button class="back-btn" onclick="renderHome()">← Back</button>
            </div>
            <div class="menu-items">
    `;

    items.forEach(item => {
        html += `
            <div class="menu-item">
                <div class="menu-item-info">
                    <h4>${item.name}</h4>
                    <p>${item.desc}</p>
                    <span class="price">$${item.price.toFixed(2)}</span>
                </div>
                <button class="btn" onclick="addToCart(${item.id}, ${restaurantId}, event)">Add to Cart</button>
            </div>
        `;
    });

    html += `</div></div>`;
    appRoot.innerHTML = html;
};

window.addToCart = (itemId, restaurantId, event) => {
    const restaurant = restaurants.find(r => r.id === restaurantId);
    const itemInfo = menuData[restaurantId].find(i => i.id === itemId);
    
    cart.push({ ...itemInfo, restaurantName: restaurant.name });
    cartCount.innerText = cart.length;
    cartNavBtn.style.display = "flex";
    
    // Flash button feedback
    if(event && event.target) {
        const btn = event.target;
        const originalText = btn.innerText;
        btn.innerText = "Added ✓";
        btn.style.background = "#2ed573";
        setTimeout(() => {
            btn.innerText = originalText;
            btn.style.background = "var(--primary-color)";
        }, 800);
    }
};

function renderCart() {
    if (cart.length === 0) {
        alert("Your cart is empty!");
        return renderHome();
    }

    const isFreeOrder = (pastOrdersCount % 4 === 3);

    let html = `
        <div class="view cart-summary">
            <div class="menu-header">
                <h2>Your Cart</h2>
                <button class="back-btn" onclick="renderHome()">← Back</button>
            </div>
    `;

    if (isFreeOrder) {
        html += `
            <div class="loyalty-banner">
                🎉 Loyalty Reward! This order is completely FREE! 🎉
            </div>
        `;
    }

    let total = 0;
    cart.forEach((item, index) => {
        total += item.price;
        html += `
            <div class="cart-item">
                <div>
                    <strong>${item.name}</strong> <br/>
                    <small style="color: #a4b0be;">${item.restaurantName}</small>
                </div>
                <span>
                    ${isFreeOrder ? `<span class="free-price">$${item.price.toFixed(2)}</span> $0.00` : `$${item.price.toFixed(2)}`}
                    <button onclick="removeFromCart(${index})" style="margin-left: 15px; border:none; background:none; color: #ff4757; font-weight: bold; cursor: pointer; font-size: 1.1rem;">✕</button>
                </span>
            </div>
        `;
    });

    const displayTotal = isFreeOrder ? 0.00 : total;

    html += `
            <div class="cart-total">
                <span>Total</span>
                <span>
                    ${isFreeOrder ? `<span class="free-price">$${total.toFixed(2)}</span> <span style="color:#2ed573">FREE</span>` : `$${displayTotal.toFixed(2)}`}
                </span>
            </div>
            <button class="btn btn-full" onclick="placeOrder()">Place Order 🚀</button>
        </div>
    `;

    appRoot.innerHTML = html;
}

window.removeFromCart = (index) => {
    cart.splice(index, 1);
    cartCount.innerText = cart.length;
    if(cart.length === 0) {
        renderHome();
    } else {
        renderCart();
    }
};

window.placeOrder = () => {
    const now = new Date();
    currentOrder = {
        time: now,
        items: [...cart],
        pointsEarned: 1
    };
    
    // Process loyalty points upon placing order
    pastOrdersCount++;
    updateLoyaltyDisplay();

    cart = [];
    cartCount.innerText = "0";
    cartNavBtn.style.display = "none";
    
    renderOrderConfirmation();
};

function renderOrderConfirmation() {
    const orderTimeStr = currentOrder.time.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'});
    
    let html = `
        <div class="view order-status">
            <div class="blinking-text">✨ Order Confirmed ! ✨</div>
            <p style="font-size: 1.1rem; margin-bottom: 20px;">Your food is being prepared.</p>
            <p class="order-time">Order Placed At: <strong>${orderTimeStr}</strong></p>
            
            <div class="cancellation-section">
                <p class="policy-text">⚠️ Order cannot be cancelled after 10 minutes of confirmation.</p>
                <div style="display:flex; justify-content:center; align-items:center;">
                    <span id="cancel-timer" class="timer">10:00</span>
                    <button id="cancel-btn" class="btn btn-cancel" onclick="cancelOrder()">Cancel Order</button>
                </div>
            </div>
            
            <br/><br/>
            <button class="btn" style="margin:0 auto;" onclick="returnHome(true)">Return to Home</button>
        </div>
    `;
    
    appRoot.innerHTML = html;
    startCancellationTimer();
}

function startCancellationTimer() {
    const cancelBtn = document.getElementById("cancel-btn");
    const cancelTimer = document.getElementById("cancel-timer");
    
    if(cancelInterval) clearInterval(cancelInterval);
    
    cancelInterval = setInterval(() => {
        const now = new Date();
        const elapsed = now - currentOrder.time;
        const remaining = CANCELLATION_WINDOW_MS - elapsed;
        
        if (remaining <= 0) {
            clearInterval(cancelInterval);
            cancelTimer.innerText = "00:00";
            cancelTimer.style.borderColor = "#a4b0be";
            cancelTimer.style.color = "#a4b0be";
            cancelBtn.disabled = true;
            cancelBtn.innerText = "Cancellation Window Closed";
            cancelBtn.style.background = "#ced4da";
            cancelBtn.style.color = "#fff";
            cancelBtn.style.cursor = "not-allowed";
        } else {
            const mins = Math.floor(remaining / 60000);
            const secs = Math.floor((remaining % 60000) / 1000);
            cancelTimer.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
    }, 1000);
}

window.cancelOrder = () => {
    if(confirm("Are you sure you want to cancel your order? (This will also revoke your points for this order)")) {
        clearInterval(cancelInterval);
        currentOrder = null;
        // Revoke the point they just got from this cancelled order
        pastOrdersCount--;
        updateLoyaltyDisplay();

        alert("Your order has been successfully cancelled.");
        renderHome();
    }
};

window.returnHome = (confirmBypass = false) => {
    if(!confirmBypass && confirm("Leaving will end viewing this order status. Continue?")) {
        // Just return home without confirmation if they really want, keeping order in bg
    } else {
        clearInterval(cancelInterval);
        currentOrder = null;
        renderHome();
    }
};

const API_URL = "http://127.0.0.1:5000/api/products";
const ORDER_API_URL = "http://127.0.0.1:5000/api/orders";

let products = [];
let cart = [];

// 1. Load Products
async function loadProducts() {
  const productList = document.getElementById("product-list");

  try {
    const response = await fetch(API_URL);

    if (!response.ok) {
      throw new Error("Unable to load products");
    }

    const data = await response.json();
    products = data.products || [];

    displayProducts();
  } catch (error) {
    console.error("Product loading error:", error);

    if (productList) {
      productList.innerHTML =
        "<p>Unable to load products. Please try again.</p>";
    }
  }
}

// 2. Display Products
function displayProducts() {
  const productList = document.getElementById("product-list");

  if (!productList) return;

  if (products.length === 0) {
    productList.innerHTML = "<p>No products available.</p>";
    return;
  }

  productList.innerHTML = products
    .map(
      (product) => `
        <div class="product-card">
            <img
                src="${product.image || ""}"
                alt="${product.name}"
                onerror="this.style.display='none'"
            >

            <h3>${product.name}</h3>
            <p>${product.description || ""}</p>
            <p>Price: ₹${product.price}</p>

            <button onclick="addToCart('${product._id}')">
                Add to Cart
            </button>
        </div>
    `,
    )
    .join("");
}

// 3. Add to Cart
function addToCart(productId) {
  const product = products.find((item) => item._id === productId);

  if (!product) return;

  const existingItem = cart.find((item) => item._id === productId);

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      ...product,
      quantity: 1,
    });
  }

  displayCart();
}

// 4. Increase Quantity
function increaseQuantity(productId) {
  const item = cart.find((item) => item._id === productId);

  if (item) {
    item.quantity++;
    displayCart();
  }
}

// 5. Decrease Quantity
function decreaseQuantity(productId) {
  const item = cart.find((item) => item._id === productId);

  if (item && item.quantity > 1) {
    item.quantity--;
  } else {
    cart = cart.filter((item) => item._id !== productId);
  }

  displayCart();
}

// 6. Remove from Cart
function removeFromCart(productId) {
  cart = cart.filter((item) => item._id !== productId);
  displayCart();
}

// 7. Display Cart and Update Totals
function displayCart() {
  const cartItems = document.getElementById("cart-items");
  const cartTotal = document.getElementById("cart-total");
  const orderTotal = document.getElementById("order-total");
  const checkoutTotal = document.getElementById("checkout-total");

  if (!cartItems) return;

  if (cart.length === 0) {
    cartItems.innerHTML = "<p>Your cart is empty.</p>";
  } else {
    cartItems.innerHTML = cart
      .map(
        (item) => `
            <div class="cart-item">
                <h4>${item.name}</h4>
                <p>₹${item.price} × ${item.quantity}</p>

                <button onclick="decreaseQuantity('${item._id}')">-</button>
                <span>${item.quantity}</span>
                <button onclick="increaseQuantity('${item._id}')">+</button>

                <button onclick="removeFromCart('${item._id}')">
                    Remove
                </button>
            </div>
        `,
      )
      .join("");
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (cartTotal) cartTotal.textContent = total;
  if (orderTotal) orderTotal.textContent = total;
  if (checkoutTotal) checkoutTotal.textContent = total;
}

// 8. Place Order
const checkoutForm = document.getElementById("checkout-form");

if (checkoutForm) {
  checkoutForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    if (cart.length === 0) {
      alert("Please add products to your cart.");
      return;
    }

    const customerName = document.getElementById("customer-name").value.trim();

    const customerEmail = document
      .getElementById("customer-email")
      .value.trim();

    const customerAddress = document
      .getElementById("customer-address")
      .value.trim();

    if (!customerName || !customerEmail || !customerAddress) {
      alert("Please fill all checkout details.");
      return;
    }

    const order = {
      customerName,
      customerEmail,
      customerAddress,
      products: cart,
      total: cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    };

    try {
      const response = await fetch(ORDER_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(order),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Order failed");
      }

      alert("Order placed successfully!");

      cart = [];
      displayCart();
      checkoutForm.reset();

      console.log("Saved order:", data.order);
    } catch (error) {
      console.error("Order error:", error);
      alert(error.message);
    }
  });
}

// 9. Initial Loading
displayCart();
loadProducts();

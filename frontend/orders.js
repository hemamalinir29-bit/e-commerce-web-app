const ORDER_API_URL = "http://127.0.0.1:5000/api/orders";

async function loadOrders() {
  const ordersList = document.getElementById("orders-list");

  try {
    const response = await fetch(ORDER_API_URL);

    if (!response.ok) {
      throw new Error("Unable to load orders");
    }

    const data = await response.json();
    const orders = data.orders || [];

    if (orders.length === 0) {
      ordersList.innerHTML = "<p>No orders found.</p>";
      return;
    }

    ordersList.innerHTML = orders
      .map(
        (order) => `
            <div class="order-card">
                <h3>Order ID: ${order._id}</h3>
                <p><strong>Customer:</strong> ${order.customerName}</p>
                <p><strong>Email:</strong> ${order.customerEmail}</p>
                <p><strong>Address:</strong> ${order.customerAddress}</p>

                <h4>Products:</h4>

                ${order.products
                  .map(
                    (product) => `
                    <p>
                        ${product.name} -
                        ₹${product.price} × ${product.quantity}
                    </p>
                `,
                  )
                  .join("")}

                <h3>Total: ₹${order.total}</h3>
                <p>
  <strong>Status:</strong>
  <span class="order-status ${order.status.toLowerCase()}">
    ${order.status}
  </span>
</p>
                <p><strong>Order Date:</strong>
                    ${new Date(order.createdAt).toLocaleString()}
                </p>
            </div>
            <hr>
        `,
      )
      .join("");
  } catch (error) {
    console.error("Order loading error:", error);
    ordersList.innerHTML = "<p>Unable to load orders. Please try again.</p>";
  }
}

loadOrders();

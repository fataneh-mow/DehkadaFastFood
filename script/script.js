"use strict";

//  functions used so much 
function loadCart() {
  return JSON.parse(localStorage.getItem('dehkada_cart')) || [];
}

function saveCart(cart) {
  localStorage.setItem('dehkada_cart', JSON.stringify(cart));
}

function loadAdminOrders() {
  return JSON.parse(localStorage.getItem("admin_orders")) || [];
}

function saveAdminOrders(orders) {
  localStorage.setItem("admin_orders", JSON.stringify(orders));
}

// creating carousel 
function createCarouselSlides(items) {
  const slides = [];
  for (let i = 0; i < items.length; i += 3) {
    const group = items.slice(i, i + 3);
    const cards = group.map(item => `
      <div class="col-md-4">
        <div class="card menu-card h-100">
          <img src="${item.image}" class="card-img-top menu-image" alt="${item.name}">
          <div class="card-body">
            <h5 class="card-title text-warning">${item.name}</h5>
            <button class="btn btn-outline-warning order-btn" data-id="${item.id}">Order Now</button>
          </div>
        </div>
      </div>
    `).join("");

    slides.push(`
      <div class="carousel-item ${i === 0 ? "active" : ""}">
        <div class="row g-3">${cards}</div>
      </div>
    `);
  }
  return slides.join("");
}

// MAking the menu a beautiful menu with carousel..
function buildMenu(items) {
  const container = document.getElementById("menu-container");
  container.innerHTML = "";

  // grouping the foods by category
  const categories = {};
  items.forEach(item => {
    if (!categories[item.category]) categories[item.category] = [];
    categories[item.category].push(item);
  });

  // createing section per category
  for (const [category, products] of Object.entries(categories)) {
    const safeCategory = category.replace(/\s+/g, "-").toLowerCase(); // Must to use this to make the two categories all favorites time and the side dishes not to become a bug and be able to write them with spaces it's neccessary don't clean it!!
    const section = document.createElement("div");
    section.classList.add("menu-section");
    section.innerHTML = `
      <h2 class="text-center mb-4">${category}</h2>
      <div id="carousel-${safeCategory}" class="carousel slide" data-bs-ride="false">
        <div class="carousel-inner">
          ${createCarouselSlides(products)}
        </div>
        <button class="carousel-control-prev" type="button" data-bs-target="#carousel-${safeCategory}" data-bs-slide="prev">
          <span class="carousel-control-prev-icon"></span>
        </button>
        <button class="carousel-control-next" type="button" data-bs-target="#carousel-${safeCategory}" data-bs-slide="next">
          <span class="carousel-control-next-icon"></span>
        </button>
      </div>
    `;
    container.appendChild(section);

    // innitializing the carousel
    new bootstrap.Carousel(section.querySelector(".carousel"), { interval: false });
  }
}

// functionality to search form --> searching per item
const searchInput = document.getElementById('search');
const menuContainer = document.getElementById('menu-container');

searchInput.addEventListener('input', () => {
  const filter = searchInput.value.toLowerCase().trim();
  const cards = menuContainer.getElementsByClassName('menu-card'); // live query

  Array.from(cards).forEach(card => {
    const title = card.querySelector('.card-title').textContent.toLowerCase();
    card.style.display = title.includes(filter) ? '' : 'none';
  });
});

document.getElementById('search-form').addEventListener('submit', e => e.preventDefault());

// functionlity for wehn item is clicked and order now is cliced boom going to a fetched page
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("order-btn")) {
    const itemId = Number(e.target.dataset.id);
    const menuData = JSON.parse(localStorage.getItem("menuData")) || [];
    const item = menuData.find(i => i.id === itemId);

    if (!item) {
      console.error("Item not found for ID:", itemId);
      return;
    }

    showOrderPage(item);
  }
});

// Making to show the order page --> order page structure
function showOrderPage(item) {
  document.querySelector("header")?.classList.add("d-none");
  document.querySelector("footer")?.classList.add("d-none");
  document.querySelector("main")?.classList.add("d-none");

  document.body.innerHTML = `
    <nav class="navbar bg-dark p-3 text-light d-flex justify-content-between">
      <button id="backBtn" class="btn btn-warning">⬅ Back</button>
      <h3 class="navbar-brand fw-bold bangers-regular fs-3 brand">Dehkada</h3>
    </nav>
    <section class="fetched-item bg-light vh-100 mr-3">
      <div class="container">
        <h1 class="fw-bold fs-1 bangers-regular mb-3 text-dark">${item.name}</h1>
        <p class="fs-4 bangers-regular mb-4 text-dark">${item.description}</p>
        <div class="price"><strong>$${item.price}</strong></div>
        <button id="submitToCartBtn" class="btn btn-warning px-4">Submit Order</button>
      </div>
      <div>
        <img src="${item.image}" class="rounded" alt="">
      </div>
    </section>
  `;

  document.getElementById("backBtn").addEventListener("click", () => window.location.reload());

  document.getElementById("submitToCartBtn").addEventListener("click", () => {
      let cart = loadCart();
      const existingItem = cart.find(ci => ci.id === item.id);
      if (existingItem) existingItem.qty += 1;
      else cart.push({ ...item, qty: 1 });
      saveCart(cart);

      openFoodRegisterModal(item); // pass me the selected item
  });

}

// time for the modal --> gonna be exhusting!
function openFoodRegisterModal(selectedFood) {
  if (!document.getElementById("orderModal")) {
    const modalHTML = `
      <div class="modal fade" id="orderModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">Food Register</h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <p>How would you like to have your food?</p>
              <div class="d-flex justify-content-around mb-3">
                <button id="fastFoodBtn" class="btn btn-outline-warning">Fast Food</button>
                <button id="homeDeliveryBtn" class="btn btn-outline-warning">Home Delivery</button>
              </div>

              <form id="fastFoodForm" class="d-none">
                <div class="mb-3"><label>Name</label><input type="text" id="fastName" class="form-control" required></div>
                <div class="mb-3"><label>Surname</label><input type="text" id="fastSurname" class="form-control" required></div>
                <div class="mb-3"><label>Table Number</label><input type="number" id="tableNumber" class="form-control" required></div>
                <button type="submit" class="btn btn-success w-100">Submit Order</button>
              </form>

              <form id="homeDeliveryForm" class="d-none">
                <div class="mb-3"><label>Name</label><input type="text" id="homeName" class="form-control" required></div>
                <div class="mb-3"><label>Surname</label><input type="text" id="homeSurname" class="form-control" required></div>
                <div class="mb-3"><label>Address</label><input type="text" id="address" class="form-control" required></div>
                <div class="mb-3"><label>House Number</label><input type="text" id="houseNumber" class="form-control" required></div>
                <div class="mb-3"><label>Phone Number</label><input type="tel" id="phoneNumber" class="form-control" required></div>
                <button type="submit" class="btn btn-success w-100">Submit Order</button>
              </form>
            </div>
          </div>
        </div>
      </div>`;
    document.body.insertAdjacentHTML("beforeend", modalHTML);
  }

  const modalEl = document.getElementById("orderModal");
  const orderModal = new bootstrap.Modal(modalEl);
  orderModal.show();

  const fastBtn = document.getElementById("fastFoodBtn");
  const homeBtn = document.getElementById("homeDeliveryBtn");
  const fastForm = document.getElementById("fastFoodForm");
  const homeForm = document.getElementById("homeDeliveryForm");
  // console.log("Cart:", loadCart());
  // console.log("Selected food:", selectedFood);
  

  fastBtn.onclick = () => {
    fastForm.classList.remove("d-none");
    homeForm.classList.add("d-none");
  };
  homeBtn.onclick = () => {
    homeForm.classList.remove("d-none");
    fastForm.classList.add("d-none");
  };

  // fast food submission goes here 
  fastForm.onsubmit = e => {
    e.preventDefault();
    const clientName = document.getElementById("fastName").value.trim();
    const clientSurname = document.getElementById("fastSurname").value.trim();
    const tableNumber = document.getElementById("tableNumber").value.trim();
    if (!clientName || !clientSurname || !tableNumber) return alert("Please fill all fields!");
    orderModal.hide();

    // const cartItem = loadCart().find(ci => ci.id === selectedFood.id);
    // const qty = cartItem ? cartItem.qty : 1;

    const cartItem = loadCart().find(ci => ci.id === selectedFood.id);
    const qty = cartItem ? cartItem.qty : 1;

    sendOrderToAdmin({
      id: Date.now(),
      name: selectedFood.name,
      foodId: selectedFood.id,
      price: selectedFood.price,
      qty: qty,
      clientName,
      clientSurname,
      tableNumber,
      orderType: "Fast Food",
      time: new Date().toLocaleString()
    });
  };

  // home submission -----> goes right here!
  homeForm.onsubmit = e => {
    e.preventDefault();
    const clientName = document.getElementById("homeName").value.trim();
    const clientSurname = document.getElementById("homeSurname").value.trim();
    const address = document.getElementById("address").value.trim();
    const houseNumber = document.getElementById("houseNumber").value.trim();
    const contact = document.getElementById("phoneNumber").value.trim();
    if (!clientName || !clientSurname || !address || !houseNumber || !contact) return alert("Please fill all fields!");
    orderModal.hide();

    const cartItem = loadCart().find(ci => ci.id === selectedFood.id);
    const qty = cartItem ? cartItem.qty : 1;

    sendOrderToAdmin({
      id: Date.now(),
      name: selectedFood.name,
      foodId: selectedFood.id,
      price: selectedFood.price,
      qty: qty,
      clientName,
      clientSurname,
      address,
      houseNumber,
      contact,
      orderType: "Home Delivery",
      time: new Date().toLocaleString()
    });
  };
}

// sending orders to admin so that admin send them to chef
function sendOrderToAdmin(orderData) {
  const orders = loadAdminOrders();
  orders.push(orderData);
  saveAdminOrders(orders);
  console.log("Order sent to admin:", orderData);
}

// fetchnig menu.json , why is this function here if had bug --> this is sure the reason for that
document.addEventListener("DOMContentLoaded", () => {
  const savedData = localStorage.getItem("menuData");

  if (savedData) buildMenu(JSON.parse(savedData));
  else {
    fetch("menu.json")
      .then(res => res.json())
      .then(data => {
        localStorage.setItem("menuData", JSON.stringify(data));
        buildMenu(data);
      })
      .catch(err => console.error("Error loading menu:", err));
  }
});

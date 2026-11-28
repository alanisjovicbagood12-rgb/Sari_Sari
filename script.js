
let products = JSON.parse(localStorage.getItem("products")) || [];
let sales = JSON.parse(localStorage.getItem("sales")) || [];

function saveData() {
    localStorage.setItem("products", JSON.stringify(products));
    localStorage.setItem("sales", JSON.stringify(sales));
}

// PAGE NAVIGATION
function showPage(page) {
    document.querySelectorAll(".page").forEach(section => {
        section.classList.add("hidden");
    });

    document.getElementById(page).classList.remove("hidden");

    displayProducts();
    updateDashboard();
    updateSaleOptions();
}

// ADD PRODUCT
function addProduct() {
    let name = document.getElementById("productName").value.trim();
    let category = document.getElementById("category").value;
    let price = Number(document.getElementById("price").value);
    let stock = Number(document.getElementById("stock").value);

    if (!name || !category || price <= 0 ||
        document.getElementById("price").value === "" ||
        document.getElementById("stock").value === "" ||
        stock < 0 || !Number.isInteger(stock)) {
        alert("Please enter valid product information!");
        return;
    }

    products.push({
        id: Date.now(),
        name: name,
        category: category,
        price: price,
        stock: stock
    });

    saveData();

    document.getElementById("productName").value = "";
    document.getElementById("category").value = "";
    document.getElementById("price").value = "";
    document.getElementById("stock").value = "";

    displayProducts();
    updateDashboard();
    updateSaleOptions();

    alert("Product added successfully!");
}

// DISPLAY PRODUCTS
function displayProducts() {
    let table = document.getElementById("productTable");
    if (!table) return;

    let search = document.getElementById("search").value.toLowerCase();

    table.innerHTML = "";

    products.filter(p =>
        p.name.toLowerCase().includes(search)
    ).forEach((p) => {
        let status = p.stock === 0
            ? "Out of Stock"
            : p.stock <= 5
            ? "Low Stock"
            : "Available";

        let row = `
        <tr>
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td>₱${p.price.toFixed(2)}</td>
            <td>${p.stock}</td>
            <td class="${p.stock <= 5 ? 'low' : 'good'}">${status}</td>
            <td>
                <button class="action-btn" onclick="deleteProduct(${p.id})">
                    Delete
                </button>
            </td>
        </tr>`;

        table.innerHTML += row;
    });

    updateDashboard();
}

// DELETE PRODUCT
function deleteProduct(id) {
    if (confirm("Are you sure you want to delete this product?")) {
        products = products.filter(p => p.id !== id);

        saveData();
        displayProducts();
        updateDashboard();
        updateSaleOptions();
    }
}

// UPDATE DASHBOARD
function updateDashboard() {
    document.getElementById("totalProducts").textContent = products.length;

    let totalStocks = products.reduce((sum, p) => sum + p.stock, 0);
    document.getElementById("totalStocks").textContent = totalStocks;

    let lowStocks = products.filter(p => p.stock <= 5).length;
    document.getElementById("lowStocks").textContent = lowStocks;

    let totalSales = sales.reduce((sum, s) => sum + s.total, 0);
    document.getElementById("totalSales").textContent =
        "₱" + totalSales.toFixed(2);

    let recent = document.getElementById("recentProducts");

    recent.innerHTML = products.slice(-5).reverse().map(p => `
        <tr>
            <td>${p.name}</td>
            <td>${p.category}</td>
            <td>₱${p.price.toFixed(2)}</td>
            <td>${p.stock}</td>
        </tr>
    `).join("");
}

// SALES PRODUCT OPTIONS
function updateSaleOptions() {
    let select = document.getElementById("saleProduct");

    select.innerHTML = '<option value="">Select Product</option>';

    products.filter(p => p.stock > 0).forEach(p => {
        select.innerHTML += `
            <option value="${p.id}">
                ${p.name} - ₱${p.price}
            </option>
        `;
    });
}

// RECORD SALE
function addSale() {
    let id = Number(document.getElementById("saleProduct").value);
    let quantity = Number(document.getElementById("saleQuantity").value);

    let product = products.find(p => p.id === id);

    if (!product || !Number.isInteger(quantity) || quantity <= 0) {
        alert("Please select a product and enter a valid quantity!");
        return;
    }

    if (quantity > product.stock) {
        alert("Not enough stock available!");
        return;
    }

    let total = product.price * quantity;

    product.stock -= quantity;

    sales.push({
        name: product.name,
        quantity: quantity,
        total: total,
        date: new Date().toLocaleString()
    });

    saveData();

    document.getElementById("saleQuantity").value = "";

    displaySales();
    displayProducts();
    updateDashboard();
    updateSaleOptions();

    alert("Sale recorded successfully!");
}

// DISPLAY SALES HISTORY
function displaySales() {
    let table = document.getElementById("salesTable");

    table.innerHTML = "";

    sales.slice().reverse().forEach(s => {
        table.innerHTML += `
        <tr>
            <td>${s.name}</td>
            <td>${s.quantity}</td>
            <td>₱${s.total.toFixed(2)}</td>
            <td>${s.date}</td>
        </tr>`;
    });
}

// INITIALIZE WEBSITE
displayProducts();
displaySales();
updateDashboard();
updateSaleOptions();

const authSection = document.getElementById("authSection");
const dashboardSection = document.getElementById("dashboardSection");

const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");

const showLoginButton = document.getElementById("showLoginButton");
const showRegisterButton = document.getElementById("showRegisterButton");
const messageBox = document.getElementById("messageBox");

function showMessage(message, type = "danger") {
  messageBox.innerHTML = `
    <div class="alert alert-${type} py-2">
      ${message}
    </div>
  `;
}

function showLoginForm() {
  loginForm.classList.remove("d-none");
  registerForm.classList.add("d-none");

  showLoginButton.className = "btn btn-dark w-50";
  showRegisterButton.className = "btn btn-outline-dark w-50";

  messageBox.innerHTML = "";
}

function showRegisterForm() {
  registerForm.classList.remove("d-none");
  loginForm.classList.add("d-none");

  showRegisterButton.className = "btn btn-dark w-50";
  showLoginButton.className = "btn btn-outline-dark w-50";

  messageBox.innerHTML = "";
}

function openDashboard(user) {
  authSection.classList.add("d-none");
  dashboardSection.classList.remove("d-none");
  showDashboardChoice();

  document.getElementById("welcomeText").textContent = `Welcome, ${user.name}`;
    loadDrinks();
    loadSales();
    loadAnalytics(3);
}

showLoginButton.addEventListener("click", showLoginForm);
showRegisterButton.addEventListener("click", showRegisterForm);

registerForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const name = document.getElementById("registerName").value;
  const email = document.getElementById("registerEmail").value;
  const password = document.getElementById("registerPassword").value;

  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name, email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    showMessage(data.message);
    return;
  }

  registerForm.reset();
  showLoginForm();

  document.getElementById("loginEmail").value = email;
  showMessage("Account created. You can now log in.", "success");
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;

  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (!response.ok) {
    showMessage(data.message);
    return;
  }

  // Sayfa yenilense bile kullanıcı bilgisini burada tutuyoruz
  localStorage.setItem("brewtrackUser", JSON.stringify(data.user));
  localStorage.setItem("brewtrackToken", data.token);

  openDashboard(data.user);
});

document.getElementById("logoutButton").addEventListener("click", () => {
  localStorage.removeItem("brewtrackUser");
  localStorage.removeItem("brewtrackToken");

  dashboardSection.classList.add("d-none");
  authSection.classList.remove("d-none");
  loginForm.reset();
});

// Sayfa yenilenince kullanıcı daha önce giriş yaptıysa dashboard kalsın

const drinkForm = document.getElementById("drinkForm");
const drinkList = document.getElementById("drinkList");
const ingredientFields = document.getElementById("ingredientFields");
const drinkMessageBox = document.getElementById("drinkMessageBox");

let currentDrinks = [];
let editingDrinkId = null;

function ingredientRow(ingredient = { name: "", amount: "" }) {
  return `
    <div class="row g-2 ingredient-row mb-2">
      <div class="col-6">
        <input class="form-control ingredient-name"
          placeholder="Ingredient"
          value="${ingredient.name}"
          required>
      </div>

      <div class="col-4">
        <input class="form-control ingredient-amount"
          placeholder="Amount"
          value="${ingredient.amount}"
          required>
      </div>

      <div class="col-2">
        <button type="button" class="btn btn-outline-danger w-100 remove-ingredient-button">
          ×
        </button>
      </div>
    </div>
  `;
}

function showDrinkMessage(message, type = "danger") {
  drinkMessageBox.innerHTML = `
    <div class="alert alert-${type} py-2">${message}</div>
  `;
}

function resetDrinkForm() {
  editingDrinkId = null;
  drinkForm.reset();

  ingredientFields.innerHTML = ingredientRow();

  document.getElementById("drinkFormTitle").textContent = "Add a drink";
  document.getElementById("saveDrinkButton").textContent = "Add drink";
  document.getElementById("cancelEditButton").classList.add("d-none");

  drinkMessageBox.innerHTML = "";
}

async function loadDrinks() {
  const response = await fetch("/api/drinks");
  currentDrinks = await response.json();
  renderSaleItems();

  if (currentDrinks.length === 0) {
    drinkList.innerHTML = `
      <p class="text-muted mb-0">
        No drinks yet. Add your first recipe on the left.
      </p>
    `;
    return;
  }

  drinkList.innerHTML = currentDrinks.map((drink) => `
    <div class="border-bottom pb-3 mb-3">
      <div class="d-flex justify-content-between gap-2">
        <div>
          <h4 class="h5 mb-1">${drink.name}</h4>
          <span class="badge text-bg-secondary">${drink.category}</span>
        </div>

        <div>
          <button class="btn btn-sm btn-outline-dark"
            data-action="edit"
            data-id="${drink._id}">
            Edit
          </button>

          <button class="btn btn-sm btn-outline-danger"
            data-action="delete"
            data-id="${drink._id}">
            Delete
          </button>
        </div>
      </div>

      <p class="small text-muted mb-0 mt-2">
        ${drink.ingredients.map((item) => `${item.name}: ${item.amount}`).join(" · ")}
      </p>
    </div>
  `).join("");
}

document.getElementById("addIngredientButton").addEventListener("click", () => {
  ingredientFields.insertAdjacentHTML("beforeend", ingredientRow());
});

ingredientFields.addEventListener("click", (event) => {
  if (!event.target.classList.contains("remove-ingredient-button")) {
    return;
  }

  const rows = document.querySelectorAll(".ingredient-row");

  // En az bir ingredient satırı kalsın
  if (rows.length > 1) {
    event.target.closest(".ingredient-row").remove();
  }
});

drinkForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const ingredients = [...document.querySelectorAll(".ingredient-row")].map((row) => {
    return {
      name: row.querySelector(".ingredient-name").value,
      amount: row.querySelector(".ingredient-amount").value,
    };
  });

  const drinkData = {
    name: document.getElementById("drinkName").value,
    category: document.getElementById("drinkCategory").value,
    ingredients,
  };

  const isEditing = editingDrinkId !== null;

  const response = await fetch(
    isEditing ? `/api/drinks/${editingDrinkId}` : "/api/drinks",
    {
      method: isEditing ? "PUT" : "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(drinkData),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    showDrinkMessage(data.message);
    return;
  }

  resetDrinkForm();
  await loadDrinks();
});

drinkList.addEventListener("click", async (event) => {
  const button = event.target.closest("button");

  if (!button) {
    return;
  }

  const drink = currentDrinks.find((item) => item._id === button.dataset.id);

  if (!drink) {
    return;
  }

  if (button.dataset.action === "edit") {
    editingDrinkId = drink._id;

    document.getElementById("drinkName").value = drink.name;
    document.getElementById("drinkCategory").value = drink.category;

    ingredientFields.innerHTML = drink.ingredients
      .map((ingredient) => ingredientRow(ingredient))
      .join("");

    document.getElementById("drinkFormTitle").textContent = "Edit drink";
    document.getElementById("saveDrinkButton").textContent = "Save changes";
    document.getElementById("cancelEditButton").classList.remove("d-none");

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (button.dataset.action === "delete") {
    const shouldDelete = confirm(`Delete ${drink.name}?`);

    if (!shouldDelete) {
      return;
    }

    await fetch(`/api/drinks/${drink._id}`, {
      method: "DELETE",
    });

    await loadDrinks();
  }
});

document.getElementById("cancelEditButton").addEventListener("click", resetDrinkForm);
const saleForm = document.getElementById("saleForm");
const saleItems = document.getElementById("saleItems");
const salesMessageBox = document.getElementById("salesMessageBox");

function getToday() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function showSalesMessage(message, type = "danger") {
  salesMessageBox.innerHTML = `
    <div class="alert alert-${type} py-2">${message}</div>
  `;
}

function renderSaleItems() {
  if (currentDrinks.length === 0) {
    saleItems.innerHTML = `
      <p class="text-muted">
        Add drinks to the menu before entering sales.
      </p>
    `;
    return;
  }

  saleItems.innerHTML = currentDrinks.map((drink) => `
    <div class="d-flex justify-content-between align-items-center border-bottom py-2">
      <label class="mb-0" for="sale-${drink._id}">
        ${drink.name}
      </label>

      <input
        id="sale-${drink._id}"
        class="form-control sale-quantity"
        style="width: 100px;"
        type="number"
        min="0"
        value="0"
        data-id="${drink._id}"
        data-name="${drink.name}"
      >
    </div>
  `).join("");
}

saleForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const items = [...document.querySelectorAll(".sale-quantity")]
    .map((input) => {
      return {
        drinkId: input.dataset.id,
        drinkName: input.dataset.name,
        quantity: Number(input.value),
      };
    })
    .filter((item) => item.quantity > 0);

  if (items.length === 0) {
    showSalesMessage("Enter a quantity for at least one drink.");
    return;
  }

  const response = await fetch("/api/sales", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      date: document.getElementById("saleDate").value,
      items,
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    showSalesMessage(data.message);
    return;
  }

  showSalesMessage("Daily sales saved successfully.", "success");
await loadSales();
await loadAnalytics(3);
  document.querySelectorAll(".sale-quantity").forEach((input) => {
    input.value = 0;
  });
});

document.getElementById("saleDate").value = getToday();
const recentSales = document.getElementById("recentSales");

async function loadSales() {
  const response = await fetch("/api/sales");
  const sales = await response.json();

  if (sales.length === 0) {
    recentSales.innerHTML = `
      <p class="text-muted small mb-0">
        No sales entries yet.
      </p>
    `;
    return;
  }

  recentSales.innerHTML = sales.slice(0, 5).map((sale) => `
    <div class="border-bottom py-2">
      <strong>${sale.date}</strong>
      <div class="small text-muted">
        ${sale.items
          .map((item) => `${item.drinkName}: ${item.quantity}`)
          .join(" · ")}
      </div>
    </div>
  `).join("");
}
const analyticsButtons = document.querySelectorAll(".analytics-range-button");
const analyticsInfo = document.getElementById("analyticsInfo");
const analyticsChart = document.getElementById("analyticsChart");
const analyticsTableBody = document.getElementById("analyticsTableBody");

function setActiveAnalyticsButton(range) {
  analyticsButtons.forEach((button) => {
    const buttonRange = Number(button.dataset.range);

    if (buttonRange === range) {
      button.className = "btn btn-dark analytics-range-button";
    } else {
      button.className = "btn btn-outline-dark analytics-range-button";
    }
  });
}

function renderAnalyticsChart(totals) {
  if (totals.length === 0) {
    analyticsChart.innerHTML = `
      <p class="text-muted small">
        No sales data in this period.
      </p>
    `;
    return;
  }

  const highestQuantity = Math.max(
    ...totals.map((item) => item.quantity)
  );

  analyticsChart.innerHTML = totals.map((item) => {
    const width = (item.quantity / highestQuantity) * 100;

    return `
      <div class="mb-2">
        <div class="d-flex justify-content-between small mb-1">
          <span>${item.drinkName}</span>
          <span>${item.quantity} sold</span>
        </div>

        <div class="analytics-bar-background">
          <div class="analytics-bar" style="width: ${width}%">
            ${item.quantity}
          </div>
        </div>
      </div>
    `;
  }).join("");
}

function renderAnalyticsTable(sales) {
  if (sales.length === 0) {
    analyticsTableBody.innerHTML = `
      <tr>
        <td colspan="2" class="text-muted">
          No sales entries in this period.
        </td>
      </tr>
    `;
    return;
  }

  analyticsTableBody.innerHTML = sales.map((sale) => `
    <tr>
      <td>${sale.date}</td>
      <td>
        ${sale.items
          .map((item) => `${item.drinkName}: ${item.quantity}`)
          .join(" · ")}
      </td>
    </tr>
  `).join("");
}

async function loadAnalytics(range, startDate = "", endDate = "") {
  let url;

  if (startDate && endDate) {
    url = `/api/analytics?startDate=${startDate}&endDate=${endDate}`;
  } else {
    url = `/api/analytics?range=${range}`;
  }

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok) {
    analyticsInfo.textContent = data.message;
    return;
  }

  analyticsInfo.textContent =
    `Showing sales from ${data.startDate} to ${data.endDate}.`;

  renderAnalyticsChart(data.totals);
  renderAnalyticsTable(data.sales);
  setActiveAnalyticsButton(range);
}

analyticsButtons.forEach((button) => {
  button.addEventListener("click", () => {
    loadAnalytics(Number(button.dataset.range));
  });
});
const customStartDate = document.getElementById("customStartDate");
const customEndDate = document.getElementById("customEndDate");
const customRangeButton = document.getElementById("customRangeButton");

customRangeButton.addEventListener("click", () => {
  const startDate = customStartDate.value;
  const endDate = customEndDate.value;

  if (!startDate || !endDate) {
    analyticsInfo.textContent = "Please select both dates.";
    return;
  }

  loadAnalytics(null, startDate, endDate);
});


const dashboardChoice = document.getElementById("dashboardChoice");
const menuWorkspace = document.getElementById("menuWorkspace");
const salesWorkspace = document.getElementById("salesWorkspace");

function showDashboardChoice() {
  dashboardChoice.classList.remove("d-none");
  menuWorkspace.classList.add("d-none");
  salesWorkspace.classList.add("d-none");
}

function showMenuWorkspace() {
  dashboardChoice.classList.add("d-none");
  menuWorkspace.classList.remove("d-none");
  salesWorkspace.classList.add("d-none");
}

function showSalesWorkspace() {
  dashboardChoice.classList.add("d-none");
  menuWorkspace.classList.add("d-none");
  salesWorkspace.classList.remove("d-none");
}

document.getElementById("openMenuButton").addEventListener("click", showMenuWorkspace);
document.getElementById("openSalesButton").addEventListener("click", showSalesWorkspace);

document.getElementById("backFromMenuButton").addEventListener("click", showDashboardChoice);
document.getElementById("backFromSalesButton").addEventListener("click", showDashboardChoice);

// Bu kodu en alta koyuyoruz: diğer değişkenler artık hazır oluyor
const savedUser = localStorage.getItem("brewtrackUser");

if (savedUser) {
  openDashboard(JSON.parse(savedUser));
}
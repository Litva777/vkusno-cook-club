
const categoryData = [
  {
    name: "Звичайні",
    subtitle: "На кожен день",
    image: "https://images.unsplash.com/photo-1498837167922-ddd27525d352?auto=format&fit=crop&w=700&q=85"
  },
  {
    name: "Новий рік",
    subtitle: "Святковий настрій",
    image: "https://images.unsplash.com/photo-1512389142860-9c449e58a543?auto=format&fit=crop&w=700&q=85"
  },
  {
    name: "Великдень",
    subtitle: "Традиції та смак",
    image: "https://shuba.life/static/content/thumbs/1476x820/0/56/s3723q---c9x5x50px50p-up--b97b8756a0e1263c437e6ecf52b07560.jpg"
  },
  {
    name: "День народження",
    subtitle: "Особливі моменти",
    image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=700&q=85"
  },
  {
    name: "Нічні страви",
    subtitle: "Для вечірнього настрою",
    image: "https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=700&q=85"
  }
];

let recipes = [];
let selectedCategory = "Усі";
let selectedMeal = "Усі";
let searchTerm = "";
let lastFocusedElement = null;
// Обрані рецепти
let favoriteRecipes = [];

try {
  favoriteRecipes = JSON.parse(
    localStorage.getItem("vkusnoFavorites") || "[]"
  );

  if (!Array.isArray(favoriteRecipes)) {
    favoriteRecipes = [];
  }
} catch (error) {
  favoriteRecipes = [];
}

const favoritesGrid = document.getElementById("favoritesGrid");
const favoritesCount = document.getElementById("favoritesCount");
const favoritesEmptyState = document.getElementById("favoritesEmptyState");

function saveFavorites() {
  localStorage.setItem(
    "vkusnoFavorites",
    JSON.stringify(favoriteRecipes)
  );
}

function isFavorite(recipeId) {
  return favoriteRecipes.includes(recipeId);
}

function toggleFavorite(recipeId) {
  if (isFavorite(recipeId)) {
    favoriteRecipes = favoriteRecipes.filter(id => id !== recipeId);
  } else {
    favoriteRecipes.push(recipeId);
  }

  saveFavorites();
  renderRecipes();
  renderFavorites();
}
const categoryGrid = document.getElementById("categoryGrid");
const recipeGrid = document.getElementById("recipeGrid");
const recipeCount = document.getElementById("recipeCount");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const activeFilters = document.getElementById("activeFilters");

const modal = document.getElementById("recipeModal");
const modalPanel = modal.querySelector(".modal-panel");
const modalClose = document.getElementById("modalClose");

function renderCategories() {
  categoryGrid.innerHTML = "";

  categoryData.forEach(category => {
    const card = document.createElement("button");
    card.className = "category-card";
    card.type = "button";
    card.setAttribute(
      "aria-pressed",
      String(selectedCategory === category.name)
    );

    if (selectedCategory === category.name) {
      card.classList.add("selected");
    }

    const photo = document.createElement("div");
    photo.className = "category-photo";
    photo.setAttribute("aria-hidden", "true");

    const image = document.createElement("img");
    image.src = category.image;
    image.alt = "";
    image.loading = "lazy";

    const name = document.createElement("span");
    name.className = "category-name";
    name.textContent = category.name;

    const subtitle = document.createElement("span");
    subtitle.className = "category-subtitle";
    subtitle.textContent = category.subtitle;

    photo.appendChild(image);
    card.append(photo, name, subtitle);

    card.addEventListener("click", () => {
      selectedCategory =
        selectedCategory === category.name ? "Усі" : category.name;

      updateFilterButtons();
      renderCategories();
      renderRecipes();

      document.getElementById("recipes").scrollIntoView({
        behavior: "smooth"
      });
    });

    categoryGrid.appendChild(card);
  });
}
// Відображення обраних рецептів
function renderFavorites() {
  const favorites = recipes.filter(recipe =>
    favoriteRecipes.includes(recipe.id)
  );

  favoritesGrid.innerHTML = "";

  favorites.forEach(recipe => {
    favoritesGrid.appendChild(createRecipeCard(recipe));
  });

  favoritesCount.textContent = `Обрано: ${favorites.length}`;

  favoritesEmptyState.hidden = favorites.length !== 0;
  favoritesGrid.hidden = favorites.length === 0;
}
  function createRecipeCard(recipe) {
  const card = document.createElement("article");
  card.className = "recipe-card";

  const openButton = document.createElement("button");
  openButton.className = "recipe-card-open";
  openButton.type = "button";
  openButton.setAttribute(
    "aria-label",
    `Відкрити рецепт: ${recipe.title}`
  );

  const imageContainer = document.createElement("span");
  imageContainer.className = "recipe-image";

  const image = document.createElement("img");
  image.src = recipe.image || "";
  image.alt = "";
  image.loading = "lazy";

  imageContainer.appendChild(image);

  const info = document.createElement("span");
  info.className = "recipe-info";

  const tag = document.createElement("span");
  tag.className = "recipe-tag";
  tag.textContent = recipe.category || "";

  const title = document.createElement("span");
  title.className = "recipe-title";
  title.setAttribute("role", "heading");
  title.setAttribute("aria-level", "3");
  title.textContent = recipe.title || "Без назви";

  const description = document.createElement("span");
  description.className = "recipe-description";
  description.textContent = recipe.description || "";

  const details = document.createElement("span");
  details.className = "recipe-details";

  const time = document.createElement("span");
  time.textContent = `◷ ${recipe.time || "Час не вказано"}`;

  const servings = document.createElement("span");
  servings.textContent = `♧ ${recipe.servings || "Порції не вказані"}`;

  details.append(time, servings);
  info.append(tag, title, description, details);
  openButton.append(imageContainer, info);

  openButton.addEventListener("click", () => {
    openRecipe(recipe, openButton);
  });

  const favoriteButton = document.createElement("button");
  favoriteButton.className = "favorite-button";
  favoriteButton.type = "button";

  favoriteButton.textContent = isFavorite(recipe.id) ? "♥" : "♡";
  favoriteButton.setAttribute("aria-pressed", String(isFavorite(recipe.id)));
  favoriteButton.setAttribute(
    "aria-label",
    isFavorite(recipe.id)
      ? "Видалити з обраного"
      : "Додати до обраного"
  );

  favoriteButton.addEventListener("click", () => {
    toggleFavorite(recipe.id);
  });

  card.append(openButton, favoriteButton);

  return card;
}

function renderRecipes() {
  const filtered = recipes.filter(recipe => {
    const matchesCategory =
      selectedCategory === "Усі" ||
      (selectedCategory === "Нічні страви"
        ? recipe.meal === "Нічні страви"
        : recipe.category === selectedCategory);

    const matchesMeal =
      selectedMeal === "Усі" || recipe.meal === selectedMeal;

    const query = searchTerm.toLocaleLowerCase("uk");

    const ingredients = Array.isArray(recipe.ingredients)
      ? recipe.ingredients
      : [];

    const searchableText = [
      recipe.title || "",
      recipe.description || "",
      recipe.category || "",
      recipe.meal || "",
      ...ingredients
    ].join(" ").toLocaleLowerCase("uk");

    return matchesCategory &&
      matchesMeal &&
      searchableText.includes(query);
  });

  recipeGrid.innerHTML = "";

  filtered.forEach(recipe => {
    recipeGrid.appendChild(createRecipeCard(recipe));
  });

  recipeCount.textContent = `Знайдено: ${filtered.length}`;

  emptyState.hidden = filtered.length !== 0;
  recipeGrid.hidden = filtered.length === 0;

  const labels = [];

  if (selectedCategory !== "Усі") {
    labels.push(`Категорія: ${selectedCategory}`);
  }

  if (selectedMeal !== "Усі") {
    labels.push(`Прийом їжі: ${selectedMeal}`);
  }

  if (searchTerm) {
    labels.push(`Пошук: ${searchTerm}`);
  }

  activeFilters.textContent = labels.length
    ? labels.join(" · ")
    : "";
}

function updateFilterButtons() {
  document.querySelectorAll("[data-category]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.category === selectedCategory
    );
  });

  document.querySelectorAll("[data-meal]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.meal === selectedMeal
    );
  });
}

function openRecipe(recipe, triggerElement) {
  lastFocusedElement = triggerElement || document.activeElement;

  document.getElementById("modalImage").src = recipe.image || "";
  document.getElementById("modalImage").alt = recipe.title || "";
  document.getElementById("modalTitle").textContent = recipe.title || "";
  document.getElementById("modalCategory").textContent = recipe.category || "";
  document.getElementById("modalDescription").textContent = recipe.description || "";
  document.getElementById("modalTime").textContent = recipe.time || "";
  document.getElementById("modalServings").textContent = recipe.servings || "";
  document.getElementById("modalMeal").textContent = recipe.meal || "";

  const ingredients = document.getElementById("modalIngredients");
  const steps = document.getElementById("modalSteps");

  ingredients.innerHTML = "";
  steps.innerHTML = "";

  (Array.isArray(recipe.ingredients) ? recipe.ingredients : []).forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    ingredients.appendChild(li);
  });

  (Array.isArray(recipe.steps) ? recipe.steps : []).forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    steps.appendChild(li);
  });

  modal.setAttribute("aria-hidden", "false");

  modal.classList.add("open");
  document.body.style.overflow = "hidden";

  modalClose.focus();
}

function closeRecipe() {
  if (!modal.classList.contains("open")) {
    return;
  }

  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";

  if (lastFocusedElement && document.contains(lastFocusedElement)) {
    lastFocusedElement.focus();
  }
}

function resetFilters() {
  selectedCategory = "Усі";
  selectedMeal = "Усі";
  searchTerm = "";
  searchInput.value = "";

  updateFilterButtons();
  renderCategories();
  renderRecipes();
}

document.querySelectorAll("[data-category]").forEach(button => {
  button.addEventListener("click", () => {
    selectedCategory = button.dataset.category;
    updateFilterButtons();
    renderCategories();
    renderRecipes();
  });
});

document.querySelectorAll("[data-meal]").forEach(button => {
  button.addEventListener("click", () => {
    selectedMeal = button.dataset.meal;
    updateFilterButtons();
    renderRecipes();
  });
});

searchInput.addEventListener("input", event => {
  searchTerm = event.target.value.trim();
  renderRecipes();
});

clearSearch.addEventListener("click", () => {
  searchInput.value = "";
  searchTerm = "";
  renderRecipes();
  searchInput.focus();
});

document.getElementById("resetFilters").addEventListener("click", resetFilters);

modalClose.addEventListener("click", closeRecipe);

document.getElementById("modalBackdrop").addEventListener("click", closeRecipe);

document.addEventListener("keydown", event => {
  if (!modal.classList.contains("open")) {
    return;
  }

  if (event.key === "Escape") {
    closeRecipe();
    return;
  }

  if (event.key === "Tab") {
    const focusable = modalPanel.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );

    const elements = Array.from(focusable);

    if (elements.length === 0) {
      event.preventDefault();
      modalClose.focus();
      return;
    }

    const first = elements[0];
    const last = elements[elements.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});

const menuButton = document.getElementById("menuButton");
const navigation = document.getElementById("navigation");

menuButton.setAttribute("aria-expanded", "false");

menuButton.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

async function loadRecipes() {
  try {
    const response = await fetch("./recipes.json");

    if (!response.ok) {
      throw new Error("Не вдалося завантажити recipes.json");
    }

    const data = await response.json();

    if (!Array.isArray(data)) {
      throw new Error("Файл recipes.json має неправильний формат");
    }

    recipes = data;

    renderCategories();
    renderRecipes();
    renderFavorites();
  } catch (error) {
    console.error(error);

    recipeGrid.innerHTML = "";
    const message = document.createElement("p");
    message.textContent =
      "Не вдалося завантажити рецепти. Перевірте файл recipes.json.";

    recipeGrid.appendChild(message);
    recipeCount.textContent = "";
  }
}

loadRecipes();

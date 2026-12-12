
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

const categoryGrid = document.getElementById("categoryGrid");
const recipeGrid = document.getElementById("recipeGrid");
const recipeCount = document.getElementById("recipeCount");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const clearSearch = document.getElementById("clearSearch");
const activeFilters = document.getElementById("activeFilters");

function renderCategories() {
  categoryGrid.innerHTML = "";

  categoryData.forEach(category => {
    const card = document.createElement("button");
    card.className = "category-card";
    card.type = "button";

    if (selectedCategory === category.name) {
      card.classList.add("selected");
    }

    const photo = document.createElement("div");
    photo.className = "category-photo";

    const image = document.createElement("img");
    image.src = category.image;
    image.alt = category.name;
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

function createRecipeCard(recipe) {
  const card = document.createElement("article");
  card.className = "recipe-card";
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `Відкрити рецепт ${recipe.title}`);

  const imageWrap = document.createElement("div");
  imageWrap.className = "recipe-image";

  const image = document.createElement("img");
  image.src = recipe.image;
  image.alt = recipe.title;
  image.loading = "lazy";

  const info = document.createElement("div");
  info.className = "recipe-info";

  const tag = document.createElement("span");
  tag.className = "recipe-tag";
  tag.textContent = recipe.category;

  const title = document.createElement("h3");
  title.textContent = recipe.title;

  const description = document.createElement("p");
  description.textContent = recipe.description;

  const details = document.createElement("div");
  details.className = "recipe-details";

  const time = document.createElement("span");
  time.textContent = `◷ ${recipe.time}`;

  const servings = document.createElement("span");
  servings.textContent = `♧ ${recipe.servings}`;

  details.append(time, servings);
  info.append(tag, title, description, details);
  imageWrap.appendChild(image);
  card.append(imageWrap, info);

  card.addEventListener("click", () => openRecipe(recipe));
  card.addEventListener("keydown", event => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openRecipe(recipe);
    }
  });

  return card;
}

function renderRecipes() {
  const filtered = recipes.filter(recipe => {
    const matchesCategory =
      selectedCategory === "Усі" ||
      selectedCategory === "Нічні страви"
        ? selectedCategory === "Нічні страви"
          ? recipe.meal === "Нічні страви"
          : true
        : recipe.category === selectedCategory;

    const matchesMeal =
      selectedMeal === "Усі" || recipe.meal === selectedMeal;

    const query = searchTerm.toLocaleLowerCase("uk");

    const searchableText = [
      recipe.title,
      recipe.description,
      recipe.category,
      recipe.meal,
      ...recipe.ingredients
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

function openRecipe(recipe) {
  document.getElementById("modalImage").src = recipe.image;
  document.getElementById("modalImage").alt = recipe.title;
  document.getElementById("modalTitle").textContent = recipe.title;
  document.getElementById("modalCategory").textContent = recipe.category;
  document.getElementById("modalDescription").textContent = recipe.description;
  document.getElementById("modalTime").textContent = recipe.time;
  document.getElementById("modalServings").textContent = recipe.servings;
  document.getElementById("modalMeal").textContent = recipe.meal;

  const ingredients = document.getElementById("modalIngredients");
  const steps = document.getElementById("modalSteps");

  ingredients.innerHTML = "";
  steps.innerHTML = "";

  recipe.ingredients.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    ingredients.appendChild(li);
  });

  recipe.steps.forEach(item => {
    const li = document.createElement("li");
    li.textContent = item;
    steps.appendChild(li);
  });

  const modal = document.getElementById("recipeModal");
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
}

function closeRecipe() {
  const modal = document.getElementById("recipeModal");
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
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
});

document.getElementById("resetFilters").addEventListener("click", resetFilters);

document.getElementById("modalClose").addEventListener("click", closeRecipe);
document.getElementById("modalBackdrop").addEventListener("click", closeRecipe);

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeRecipe();
  }
});

const menuButton = document.getElementById("menuButton");
const navigation = document.getElementById("navigation");

menuButton.addEventListener("click", () => {
  navigation.classList.toggle("open");
});

navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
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
  } catch (error) {
    console.error(error);
    recipeGrid.innerHTML =
      '<p>Не вдалося завантажити рецепти. Перевірте файл recipes.json.</p>';
    recipeCount.textContent = "";
  }
}

loadRecipes();

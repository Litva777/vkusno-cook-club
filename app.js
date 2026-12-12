
"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const searchInput = document.getElementById("searchInput");
  const clearSearch = document.getElementById("clearSearch");
  const categoriesContainer = document.getElementById("categories");
  const mealFiltersContainer = document.getElementById("mealFilters");
  const recipeList = document.getElementById("recipeList");
  const resultsTitle = document.getElementById("resultsTitle");
  const resultsCount = document.getElementById("resultsCount");
  const emptyState = document.getElementById("emptyState");
  const recipeDialog = document.getElementById("recipeDialog");
  const recipeDetails = document.getElementById("recipeDetails");
  const closeDialog = document.getElementById("closeDialog");

  const categories = [
    {
      name: "Усі рецепти",
      value: "all",
      image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=700"
    },
    {
      name: "Звичайні",
      value: "Звичайні",
      image: "https://images.unsplash.com/photo-1547592180-85f173990554?w=700"
    },
    {
      name: "Новий рік",
      value: "Новий рік",
      image: "https://images.unsplash.com/photo-1513151233558-d860c5398176?w=700"
    },
    {
      name: "Великдень",
      value: "Великдень",
      image: "https://images.unsplash.com/photo-1523906630133-f6934a1ab2b9?w=700"
    },
    {
      name: "День народження",
      value: "День народження",
      image: "https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?w=700"
    },
    {
      name: "Різдво",
      value: "Різдво",
      image: "https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=700"
    },
    {
      name: "Святкові страви",
      value: "Святкові страви",
      image: "https://images.unsplash.com/photo-1515003197210-e0cd7184f8b5?w=700"
    },
    {
      name: "Інші свята",
      value: "Інші свята",
      image: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?w=700"
    }
  ];

  const mealOptions = [
    "Усі",
    "Сніданок",
    "Обід",
    "Вечеря",
    "Нічні страви"
  ];

  const ingredientSynonyms = {
    "курка": ["курка", "курячий", "курячі", "куряче"],
    "картопля": ["картопля", "картоплі"],
    "помідор": ["помідор", "помідори", "томати", "томат"],
    "огірок": ["огірок", "огірки"],
    "сир": ["сир", "кисломолочний сир", "твердий сир"],
    "яйце": ["яйце", "яйця"],
    "цибуля": ["цибуля", "цибулі"],
    "морква": ["морква", "моркви"],
    "капуста": ["капуста", "капусти"],
    "молоко": ["молоко"],
    "борошно": ["борошно"],
    "макарони": ["макарони", "паста", "спагеті"],
    "яблуко": ["яблуко", "яблука"],
    "банан": ["банан", "банани"]
  };

  let recipes = [];
  let selectedCategory = "all";
  let selectedMeal = "Усі";
  let searchQuery = "";

  function normalize(value) {
    return String(value || "")
      .toLocaleLowerCase("uk")
      .replace(/’|‘|`/g, "'")
      .replace(/\s+/g, " ")
      .trim();
  }

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    })[char]);
  }

  function renderCategories() {
    categoriesContainer.innerHTML = categories.map(category => `
      <button
        type="button"
        class="category-card ${selectedCategory === category.value ? "active" : ""}"
        data-category="${escapeHTML(category.value)}"
        style="--category-image: url('${category.image}')"
        aria-pressed="${selectedCategory === category.value}"
      >
        <span class="category-card-title">${escapeHTML(category.name)}</span>
      </button>
    `).join("");
  }

  function renderMealFilters() {
    mealFiltersContainer.innerHTML = mealOptions.map(meal => `
      <button
        type="button"
        class="meal-filter ${selectedMeal === meal ? "active" : ""}"
        data-meal="${escapeHTML(meal)}"
        aria-pressed="${selectedMeal === meal}"
      >
        ${escapeHTML(meal)}
      </button>
    `).join("");
  }

  function ingredientMatches(ingredient, query) {
    const name = normalize(ingredient.name);
    const aliases = (ingredient.aliases || []).map(normalize);
    const searchable = [name, ...aliases];

    const synonyms = ingredientSynonyms[query] || [query];

    return searchable.some(value =>
      value.includes(query) ||
      synonyms.some(synonym => value.includes(normalize(synonym)))
    );
  }

  function recipeMatchesSearch(recipe) {
    if (!searchQuery) return true;

    return (recipe.ingredients || []).some(ingredient =>
      ingredientMatches(ingredient, searchQuery)
    );
  }

  function getFilteredRecipes() {
    return recipes.filter(recipe => {
      const categoryMatch =
        selectedCategory === "all" ||
        (recipe.categories || []).includes(selectedCategory);

      const mealMatch =
        selectedMeal === "Усі" ||
        (recipe.dayparts || []).includes(selectedMeal);

      return categoryMatch && mealMatch && recipeMatchesSearch(recipe);
    });
  }

  function renderRecipes() {
    const filteredRecipes = getFilteredRecipes();

    if (selectedCategory === "all") {
      resultsTitle.textContent = "Усі рецепти";
    } else {
      resultsTitle.textContent = selectedCategory;
    }

    if (searchQuery) {
      resultsTitle.textContent = `Пошук: ${searchQuery}`;
    }

    resultsCount.textContent =
      `Знайдено рецептів: ${filteredRecipes.length}`;

    emptyState.hidden = filteredRecipes.length !== 0;

    recipeList.innerHTML = filteredRecipes.map(recipe => `
      <article class="recipe-card">
        <button
          type="button"
          class="recipe-open"
          data-recipe-id="${escapeHTML(recipe.id)}"
          aria-label="Відкрити рецепт: ${escapeHTML(recipe.title)}"
        >
          <img
            class="recipe-image"
            src="${escapeHTML(recipe.image || "")}"
            alt="${escapeHTML(recipe.title)}"
            loading="lazy"
          >

          <div class="recipe-content">
            <h3>${escapeHTML(recipe.title)}</h3>

            <div class="recipe-meta">
              <span>⏱ ${escapeHTML(recipe.timeMinutes)} хв</span>
              <span>🍽 ${escapeHTML(recipe.servings)} порц.</span>
            </div>

            <p class="recipe-difficulty">
              ${escapeHTML(recipe.difficulty || "")}
            </p>

            <span class="recipe-more">Переглянути рецепт →</span>
          </div>
        </button>
      </article>
    `).join("");
  }

  function openRecipe(recipeId) {
    const recipe = recipes.find(item => String(item.id) === String(recipeId));
    if (!recipe) return;

    const ingredientsHTML = (recipe.ingredients || []).map(item => `
      <li>
        <span>${escapeHTML(item.name)}</span>
        <strong>${escapeHTML(item.amount)}</strong>
      </li>
    `).join("");

    const stepsHTML = (recipe.steps || []).map((step, index) => `
      <li>
        <span class="step-number">${index + 1}</span>
        <p>${escapeHTML(step)}</p>
      </li>
    `).join("");

    recipeDetails.innerHTML = `
      <div class="recipe-detail">
        <img
          class="recipe-detail-image"
          src="${escapeHTML(recipe.image || "")}"
          alt="${escapeHTML(recipe.title)}"
        >

        <div class="recipe-detail-content">
          <p class="eyebrow">ВКУСНО — COOK CLUB</p>
          <h2>${escapeHTML(recipe.title)}</h2>

          <div class="recipe-meta">
            <span>⏱ ${escapeHTML(recipe.timeMinutes)} хв</span>
            <span>🍽 ${escapeHTML(recipe.servings)} порцій</span>
            <span>⭐ ${escapeHTML(recipe.difficulty || "")}</span>
          </div>

          <h3>Інгредієнти</h3>
          <ul class="ingredient-list">
            ${ingredientsHTML}
          </ul>

          <h3>Приготування</h3>
          <ol class="step-list">
            ${stepsHTML}
          </ol>
        </div>
      </div>
    `;

    if (typeof recipeDialog.showModal === "function") {
      recipeDialog.showModal();
    } else {
      recipeDialog.setAttribute("open", "");
    }
  }

  categoriesContainer.addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (!button) return;

    selectedCategory = button.dataset.category;
    renderCategories();
    renderRecipes();
  });

  mealFiltersContainer.addEventListener("click", event => {
    const button = event.target.closest("[data-meal]");
    if (!button) return;

    selectedMeal = button.dataset.meal;
    renderMealFilters();
    renderRecipes();
  });

  recipeList.addEventListener("click", event => {
    const button = event.target.closest("[data-recipe-id]");
    if (!button) return;

    openRecipe(button.dataset.recipeId);
  });

  searchInput.addEventListener("input", () => {
    searchQuery = normalize(searchInput.value);
    renderRecipes();
  });

  clearSearch.addEventListener("click", () => {
    searchInput.value = "";
    searchQuery = "";
    renderRecipes();
    searchInput.focus();
  });

  closeDialog.addEventListener("click", () => {
    recipeDialog.close();
  });

  recipeDialog.addEventListener("click", event => {
    if (event.target === recipeDialog) {
      recipeDialog.close();
    }
  });

  async function loadRecipes() {
    try {
      resultsCount.textContent = "Завантаження рецептів…";

      const response = await fetch("./recipes.json", {
        cache: "no-cache"
      });

      if (!response.ok) {
        throw new Error("Не вдалося завантажити recipes.json");
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Формат recipes.json неправильний");
      }

      recipes = data.filter(recipe =>
        recipe &&
        recipe.id &&
        recipe.title &&
        Array.isArray(recipe.ingredients) &&
        Array.isArray(recipe.steps)
      );

      renderCategories();
      renderMealFilters();
      renderRecipes();

    } catch (error) {
      console.error("Помилка завантаження рецептів:", error);

      resultsCount.textContent = "Не вдалося завантажити рецепти.";
      emptyState.hidden = false;
      emptyState.querySelector("h3").textContent =
        "Помилка завантаження";
      emptyState.querySelector("p").textContent =
        "Перевірте файл recipes.json та спробуйте оновити сторінку.";
    }
  }

  loadRecipes();
});

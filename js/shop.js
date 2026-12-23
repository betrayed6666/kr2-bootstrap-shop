"use strict";
const $ = (selector) => document.querySelector(selector);
const main = $("#main").dataset;
const params = new URLSearchParams(location.search);
const bookById = (id) => books.find((book) => book.id === Number(id));
const rub = (n) => n.toLocaleString("ru-RU") + " ₽";
const storageKey = "polka-v1";
let state = { cart: {}, saved: [], reviews: {} };
function load() {
  try {
    state = JSON.parse(localStorage.getItem(storageKey)) || state;
  } catch {}
}
function save() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
  } catch {
    if (!$("#warning"))
      $("#main").insertAdjacentHTML(
        "afterbegin",
        '<div class="alert alert-warning" id="warning">Браузер запретил сохранение. Изменения действуют до перезагрузки.</div>',
      );
  }
}
load();
// Тексты читателей вставляются только через textContent.
function reviews(book) {
  return [...(state.reviews[book.id] || []), ...book.reviews];
}
function average(book) {
  const all = reviews(book);
  return all.reduce((n, r) => n + r.stars, 0) / all.length;
}
function drawReviews() {
  document.querySelectorAll("[data-score]").forEach((node) => {
    const book = bookById(node.dataset.score);
    node.innerHTML =
      '<i class="bi bi-star-fill" aria-hidden="true"></i> ' +
      average(book).toFixed(1).replace(".", ",") +
      " (" +
      reviews(book).length +
      ")";
  });
  if (!main.book) return;
  const list = $("#comments");
  list.replaceChildren();
  for (const r of reviews(bookById(main.book))) {
    const item = document.createElement("article");
    item.className = "border-bottom pb-2 mb-3";
    item.innerHTML =
      '<div class="d-flex justify-content-between gap-2 mb-2"><strong></strong><span class="stars"></span></div><p></p>';
    item.querySelector("strong").textContent = r.name;
    item.querySelector("span").textContent = "★".repeat(r.stars) + "☆".repeat(5 - r.stars);
    item.querySelector("p").textContent = r.text;
    list.append(item);
  }
}
for (const input of document.querySelectorAll("[required],#address")) {
  input.addEventListener("input", () =>
    input.setCustomValidity(input.value && !input.value.trim() ? "Введите текст без пустых строк." : ""),
  );
}
$("#review")?.addEventListener("submit", (e) => {
  e.preventDefault();
  const added = (state.reviews[main.book] ??= []);
  added.unshift({
    name: $("#reader").value.trim(),
    text: $("#opinion").value.trim(),
    stars: Number($("#stars").value),
  });
  save();
  drawReviews();
  e.target.reset();
  $("#reviews").scrollIntoView();
});

// Каталог фильтрует уже размеченные карточки, ссылки работают и без JS.
const filter = $("#filter");
const normalize = (s) => s.toLowerCase().replaceAll("ё", "е").trim();
const cards = [...document.querySelectorAll(".book")];
function showList() {
  if (!filter) return;
  const words = normalize($("#text").value).split(/\s+/);
  const genre = $("#genre")?.value;
  const binding = $("#binding").value;
  const limit = Number($("#limit").value);
  $("#money").textContent = rub(limit);
  const order = $("#sort").value;
  const sorted = [...cards];
  if (order)
    sorted.sort((a, b) => {
      const x = bookById(a.dataset.id),
        y = bookById(b.dataset.id);
      return order === "rate"
        ? average(y) - average(x)
        : order === "up"
          ? x.price - y.price
          : y.price - x.price;
    });
  let count = 0;
  for (const node of sorted) {
    const b = bookById(node.dataset.id);
    const text = normalize(b.title + " " + b.author);
    node.hidden =
      !words.every((word) => text.includes(word)) ||
      b.price > limit ||
      (!!genre && genre !== b.genre) ||
      (!!binding && binding !== b.binding) ||
      ($("#top").checked && average(b) < 4.5) ||
      (main.list === "favorites" && !state.saved.includes(b.id));
    if (!node.hidden) count++;
    $("#cards").append(node);
  }
  $("#results").textContent = "Найдено книг: " + count;
  $("#empty").hidden = count > 0;
}
if (filter) {
  $("#text").value = params.get("q") || "";
  filter.oninput = showList;
  filter.onsubmit = (e) => e.preventDefault();
  $("#sort").onchange = showList;
  filter.onreset = () => {
    $("#sort").value = "";
    setTimeout(showList, 0);
  };
}
function drawSaved() {
  $("#savedCount").textContent = state.saved.length || "";
  document.querySelectorAll("[data-heart]").forEach((btn) => {
    const on = state.saved.includes(+btn.dataset.heart);
    btn.setAttribute("aria-pressed", String(on));
    btn.firstElementChild.className = "bi bi-heart" + (on ? "-fill" : "");
  });
  showList();
}

// Корзина хранит количество по идентификатору книги.
const lines = () => books.filter((b) => state.cart[b.id] > 0);
const amount = () => lines().reduce((s, b) => s + b.price * state.cart[b.id], 0);
const units = () => lines().reduce((s, b) => s + state.cart[b.id], 0);
function drawCart() {
  $("#count").textContent = units() || "";
  $("#checkout").hidden = !units();
  $("#basket").innerHTML = units()
    ? lines()
        .map(
          (b) => `
 <div class="d-flex align-items-center gap-3 border-bottom pb-3 mb-3">
 <img src="images/${b.id}.jpg" width="56" alt="">
 <div class="flex-grow-1"><strong>${b.title}</strong>
 <div class="d-flex gap-2 align-items-center mt-2">
 <button class="btn btn-light" data-less="${b.id}" aria-label="Уменьшить количество">−</button>
 ${state.cart[b.id]}
 <button class="btn btn-light" data-more="${b.id}" aria-label="Увеличить количество">+</button>
 <span class="ms-auto">${rub(b.price * state.cart[b.id])}</span>
 </div></div></div>`,
        )
        .join("") +
      "<strong>Итого: " +
      rub(amount()) +
      "</strong>"
    : 'Корзина пока пуста. <a href="catalog.html">Открыть каталог</a>';
  if ($("#order")) refreshOrder();
}
document.addEventListener("click", (e) => {
  const button = e.target.closest("button");
  if (!button) return;
  const { heart, add, more, less } = button.dataset;
  if (heart) {
    const id = +heart;
    state.saved = state.saved.includes(id) ? state.saved.filter((x) => x !== id) : [...state.saved, id];
    save();
    drawSaved();
  }
  if (add || more || less) {
    const id = add || more || less;
    state.cart[id] = (state.cart[id] || 0) + (less ? -1 : 1);
    if (state.cart[id] <= 0) delete state.cart[id];
    save();
    drawCart();
    if (add) bootstrap.Modal.getOrCreateInstance($("#cart")).show();
    else
      (
        $("#basket").querySelector("[data-" + (more ? "more" : "less") + '="' + id + '"]') ||
        $("#cart .btn-close")
      ).focus();
  }
});
// Одна книга или выбранные позиции корзины.
const orderForm = $("#order");
function refreshOrder() {
  const select = $("#product");
  let option = select.querySelector('[value="cart"]');
  if (units()) {
    if (!option) {
      option = new Option("Вся корзина", "cart");
      select.add(option, 1);
    }
    option.textContent = "Вся корзина (" + units() + ")";
  } else option?.remove();
  const book = bookById(select.value);
  const fee = Number($("#delivery").value);
  $("#addressBox").hidden = !fee;
  $("#address").required = !!fee;
  if (!fee) $("#address").setCustomValidity("");
  const basket = select.value === "cart";
  $("#summary").innerHTML =
    book || basket
      ? (basket
          ? lines()
              .map((b) => b.title + " × " + state.cart[b.id])
              .join("<br>") + "<br>"
          : "") +
        "<strong>Итого: " +
        rub((basket ? amount() : book.price) + fee) +
        "</strong>"
      : "";
}
if (orderForm) {
  refreshOrder();
  if (params.has("cart") && units()) $("#product").value = "cart";
  else if (bookById(params.get("id"))) $("#product").value = params.get("id");
  orderForm.onchange = refreshOrder;
  orderForm.onreset = () => {
    for (const el of orderForm.elements) el.setCustomValidity?.("");
    setTimeout(refreshOrder, 0);
  };
  orderForm.onsubmit = (e) => {
    e.preventDefault();
    const result = $("#success");
    result.textContent =
      "Учебная заявка оформлена. " + $("#summary strong").textContent + ". Данные не отправлены.";
    if ($("#product").value === "cart") {
      state.cart = {};
      save();
      drawCart();
    }
    orderForm.reset();
    orderForm.hidden = true;
    result.hidden = false;
    result.scrollIntoView();
  };
}
function sync() {
  load();
  drawReviews();
  drawSaved();
  drawCart();
}
sync();
window.addEventListener("pageshow", sync);
window.addEventListener("storage", sync);

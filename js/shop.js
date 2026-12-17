'use strict';

const products = [
  { id: 'monstera', name: 'Монстера', price: 2490, photo: '1501004318641-b39e6451bec6', light: 'Яркий рассеянный свет', water: 'После просыхания верхнего слоя почвы', badge: 'Хит', description: 'Тропическое растение с крупными резными листьями.' },
  { id: 'ficus', name: 'Фикус', price: 1890, photo: '1485955900006-10f4d324d411', light: 'Рассеянный свет', water: 'После частичного просыхания грунта', badge: 'Новинка', description: 'Комнатное растение с плотными листьями. Предпочитает постоянное место без сквозняков.' },
  { id: 'succulent', name: 'Суккулент', price: 690, photo: '1459411552884-841db9b3cc2a', light: 'Солнечный подоконник', water: 'После полного просыхания грунта', badge: 'В наличии', description: 'Компактное растение для солнечного подоконника.' }
];

const page = document.body.dataset.page;
const main = document.querySelector('main');
const requestedId = new URLSearchParams(location.search).get('id');
const selected = products.find(item => item.id === requestedId);
const money = value => new Intl.NumberFormat('ru-RU', { style: 'currency', currency: 'RUB', maximumFractionDigits: 0 }).format(value);
const photo = (item, classes) => `<img class="product-photo ${classes}" src="https://images.unsplash.com/photo-${item.photo}?auto=format&amp;fit=crop&amp;w=800&amp;q=80" alt="${item.name}">`;

const links = [['home', 'index.html', 'Главная'], ['catalog', 'catalog.html', 'Каталог'], ['product', 'product.html', 'Товар'], ['order', 'order.html', 'Заявка']];
document.querySelector('header').innerHTML = `
  <nav class="navbar navbar-expand-lg bg-dark" data-bs-theme="dark" aria-label="Основная навигация">
    <div class="container">
      <a class="navbar-brand" href="index.html">Зелёная полка</a>
      <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navigation" aria-controls="navigation" aria-expanded="false" aria-label="Меню"><span class="navbar-toggler-icon"></span></button>
      <div class="collapse navbar-collapse" id="navigation"><ul class="navbar-nav ms-auto">
        ${links.map(([key, url, label]) => `<li class="nav-item"><a class="nav-link${page === key ? ' active' : ''}"${page === key ? ' aria-current="page"' : ''} href="${url}">${label}</a></li>`).join('')}
      </ul></div>
    </div>
  </nav>`;
document.querySelector('footer').innerHTML = '<div class="border-top bg-light py-3"><div class="container text-body-secondary">Зелёная полка · Учебный магазин</div></div>';

const cards = () => products.map(item => `
  <div class="col-12 col-md-6 col-lg-4">
    <article class="card h-100">
      ${photo(item, 'card-img-top')}
      <div class="card-body d-flex flex-column align-items-start">
        <span class="badge text-bg-success mb-2">${item.badge}</span>
        <h3 class="h5 card-title">${item.name}</h3>
        <p class="card-text">${item.description}</p>
        <div class="mt-auto d-flex align-items-center flex-wrap gap-3"><strong>${money(item.price)}</strong><a class="btn btn-outline-success" href="product.html?id=${item.id}">Подробнее<span class="visually-hidden">: ${item.name}</span></a></div>
      </div>
    </article>
  </div>`).join('');

if (page === 'home') {
  main.innerHTML = `
    <section class="container-fluid hero text-white py-5">
      <div class="container"><div class="row g-4"><div class="col-12 col-lg-7">
        <h1 class="display-5 fw-bold">Зелёная полка</h1>
        <p class="lead">Комнатные растения для дома и рабочего места.</p>
        <a class="btn btn-light" href="catalog.html">Открыть каталог</a>
      </div></div></div>
    </section>
    <section class="container py-4" aria-labelledby="benefits">
      <h2 class="h4 mb-3" id="benefits">Преимущества</h2>
      <div class="row g-3"><div class="col-12 col-md-4">Советы по уходу</div><div class="col-12 col-md-4">Бережная упаковка</div><div class="col-12 col-md-4">Самовывоз по договорённости</div></div>
    </section>
    <section class="container pb-5" aria-labelledby="popular"><h2 class="h4 mb-3" id="popular">Популярные растения</h2><div class="row g-4">${cards()}</div></section>`;
}

if (page === 'catalog') {
  main.innerHTML = `<h1>Каталог растений</h1><p class="alert alert-success">Самовывоз доступен для всех растений из каталога.</p><section aria-labelledby="assortment"><h2 class="visually-hidden" id="assortment">Ассортимент</h2><div class="row g-4">${cards()}</div></section>`;
}

if (page === 'product') {
  const item = selected ?? products[0];
  document.title = `${item.name} — Зелёная полка`;
  main.innerHTML = `
    <a href="catalog.html" class="link-success">← В каталог</a>
    <article class="card mt-3"><div class="row g-0">
      <div class="col-12 col-lg-6">${photo(item, 'rounded')}</div>
      <div class="col-12 col-lg-6"><div class="card-body p-4">
        <span class="badge text-bg-success mb-2">${item.badge}</span><h1>${item.name}</h1><p>${item.description}</p><p class="fs-4 fw-semibold">${money(item.price)}</p>
        <div class="table-responsive"><table class="table"><caption class="visually-hidden">Характеристики растения</caption><tbody><tr><th scope="row">Освещение</th><td>${item.light}</td></tr><tr><th scope="row">Полив</th><td>${item.water}</td></tr></tbody></table></div>
        <div class="d-flex flex-wrap gap-2"><a class="btn btn-success" href="order.html?id=${item.id}">Оставить заявку</a><button type="button" class="btn btn-outline-success" data-bs-toggle="modal" data-bs-target="#pickup">Самовывоз</button></div>
      </div></div>
    </div></article>
    <div class="accordion mt-4" id="care"><div class="accordion-item"><h2 class="accordion-header"><button class="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#care-details" aria-expanded="false" aria-controls="care-details">Уход после покупки</button></h2><div class="accordion-collapse collapse" id="care-details" data-bs-parent="#care"><div class="accordion-body">Дайте растению привыкнуть к новому месту. Перед поливом проверьте влажность грунта.</div></div></div></div>
    <div class="modal fade" id="pickup" tabindex="-1" aria-labelledby="pickup-title" aria-hidden="true"><div class="modal-dialog modal-dialog-centered"><div class="modal-content"><div class="modal-header"><h2 class="modal-title fs-5" id="pickup-title">Самовывоз</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Закрыть"></button></div><div class="modal-body">Оставьте контакт в заявке, чтобы согласовать место и время самовывоза.</div><div class="modal-footer"><button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Закрыть</button></div></div></div></div>`;
}

if (page === 'order') {
  main.innerHTML = `
    <div class="row"><div class="col-12 col-lg-8">
      <h1>Заявка на растение</h1>
      <p class="alert alert-info">Учебная форма: данные проверяются в браузере и не отправляются.</p>
      <form id="order-form" class="row g-3">
        <div class="col-12 col-md-6"><label class="form-label" for="customer">Имя</label><input class="form-control" id="customer" name="customer" autocomplete="name" required></div>
        <div class="col-12 col-md-6"><label class="form-label" for="contact">Электронная почта</label><input class="form-control" id="contact" name="contact" type="email" autocomplete="email" required></div>
        <div class="col-12 col-md-8"><label class="form-label" for="plant">Растение</label><select class="form-select" id="plant" name="plant" required><option value="">Выберите растение</option>${products.map(item => `<option value="${item.id}"${item === selected ? ' selected' : ''}>${item.name}</option>`).join('')}</select></div>
        <div class="col-12 col-md-4"><label class="form-label" for="quantity">Количество</label><div class="input-group"><input class="form-control" id="quantity" name="quantity" type="number" min="1" max="10" value="1" required aria-describedby="quantity-unit"><span class="input-group-text" id="quantity-unit">шт.</span></div></div>
        <div class="col-12"><label class="form-label" for="comment">Комментарий</label><textarea class="form-control" id="comment" name="comment" rows="3" maxlength="500"></textarea></div>
        <div class="col-12"><div class="form-check"><input class="form-check-input" id="consent" name="consent" type="checkbox" required><label class="form-check-label" for="consent">Подтверждаю, что заявка учебная</label></div></div>
        <div class="col-12"><button class="btn btn-success" type="submit">Проверить заявку</button></div>
      </form>
      <div id="order-status" role="status" class="mt-3"></div>
    </div></div>`;
  const form = document.querySelector('#order-form');
  const status = document.querySelector('#order-status');
  form.addEventListener('input', () => status.replaceChildren());
  form.addEventListener('submit', event => {
    event.preventDefault();
    const data = new FormData(form);
    const item = products.find(product => product.id === data.get('plant'));
    const result = document.createElement('p');
    result.className = 'alert alert-success';
    result.textContent = `Заявка проверена: ${item.name}, ${data.get('quantity')} шт. Сумма: ${money(item.price * Number(data.get('quantity')))}.`;
    status.replaceChildren(result);
  });
}

const garageBtn = document.getElementById('garageBtn');
const garageModal = document.getElementById('garageModal');
const closeGarageBtn = document.getElementById('closeGarageBtn');
const garageGrid = document.getElementById('garageGrid');

// Загружаем сохраненные машины из памяти браузера (или создаем пустой массив)
let myGarage = JSON.parse(localStorage.getItem('myCars')) || [];
const winSound = new Audio('win.mp3');
const failSound = new Audio('fail.mp3'); // <--- Добавляем этот звук
const winModal = document.getElementById('winModal');
const winImg = document.getElementById('winImg');
const winName = document.getElementById('winName');
const closeBtn = document.getElementById('closeBtn');
// Загружаем баланс, проверяем, является ли он числом, иначе ставим 500
let savedBalance = JSON.parse(localStorage.getItem('balance'));
let userBalance = (typeof savedBalance === 'number' && !isNaN(savedBalance)) ? savedBalance : 500;
const balanceDisplay = document.getElementById('balanceDisplay');

// Обновляем цифру на экране при загрузке

// Элемент кнопки бонуса
const bonusBtn = document.getElementById('bonusBtn');

// Настройки бонуса
const BONUS_AMOUNT = 2000; // Сколько даем
const BONUS_COOLDOWN = 60 * 60 * 1000; // 60 минут в миллисекундах (60 мин * 60 сек * 1000 мс)
const MAX_BALANCE = 999999999; // Максимальный лимит

// Загружаем время последнего бонуса (или 0, если еще не брали)
let lastBonusTime = JSON.parse(localStorage.getItem('lastBonusTime')) || 0;
// Функция обновления интерфейса баланса и кнопки бонуса
function updateUI() {
    // Ограничиваем баланс лимитом
    if (userBalance > MAX_BALANCE) {
        userBalance = MAX_BALANCE;
    }

    balanceDisplay.textContent = userBalance;

    // Логика таймера
    const now = Date.now();
    const timePassed = now - lastBonusTime;
    const timeLeft = BONUS_COOLDOWN - timePassed;

    if (timeLeft <= 0) {
        // Бонус доступен
        bonusBtn.disabled = false;
        bonusBtn.textContent = 'Забрать 500 💰 ';
    } else {
        // Бонус на кулдауне, показываем таймер
        bonusBtn.disabled = true;
        const minutes = Math.floor(timeLeft / 60000);
        const seconds = Math.floor((timeLeft % 60000) / 2000);
        bonusBtn.textContent = `Ждать: ${minutes}м ${seconds}с`;
    }
}
// Цены за продажу машин в зависимости от редкости
const prices = {
    'common': 100,      // Обычная
    'uncommon': 250,   // Необычная
    'rare': 700,       // Редкая
    'legendary': 2500, // Легендарная
    'mythic': 15000,     // Мифическая
};

// Стоимость открытия кейса
const CASE_COST = 200;
// Подключаем наш звук
// База машин (картинки можно заменить на свои, сейчас используем заглушки)
// --- БАЗА МАШИН (РОВНО 25 ШТУК) ---
const cars = [
    // 7 Обычных (Серые)
    { name: 'Lada 2107', img: '2107.jpg', rarity: 'common', baseSpeed: 150 },
    { name: 'Lada 2101', img: '2101.jpg', rarity: 'common', baseSpeed: 150 },
    { name: 'Lada 2109', img: '2109.jpg', rarity: 'common', baseSpeed: 150 },
    { name: 'Буханка', img: '452.jpg', rarity: 'common', baseSpeed: 120 },
    { name: 'Веста', img: 'веста.jpg', rarity: 'common', baseSpeed: 165 },
    { name: 'Нива', img: 'нива.jpg', rarity: 'common', baseSpeed: 120 },
    { name: 'Priora', img: 'приор.jpg', rarity: 'common', baseSpeed: 150 },

    // 6 Необычных (Зеленые)
    { name: 'E39', img: 'e39.jpg', rarity: 'uncommon', baseSpeed: 190 },
    { name: 'comaro', img: 'com.jpg', rarity: 'uncommon', baseSpeed: 210 },
    { name: 'C63', img: '400.jpg', rarity: 'uncommon', baseSpeed: 190 },
    { name: 'LI L9', img: 'L9.jpg', rarity: 'uncommon', baseSpeed: 190 },
    { name: 'Polo', img: 'polo.jpg', rarity: 'uncommon', baseSpeed: 180 },
    { name: 'Rio', img: 'rio.jpg', rarity: 'uncommon', baseSpeed: 180 },

    // 5 Редких (Синие)
    { name: 'Nissan Skyline GT-R', img: 'gtr.jpg', rarity: 'rare', baseSpeed: 250 },
    { name: 'ML', img: 'ml.jpg', rarity: 'rare', baseSpeed: 210 },
    { name: 'corvet', img: 'cor.jpg', rarity: 'rare', baseSpeed: 230 },
    { name: 'Atlas', img: 'atlas.jpg', rarity: 'rare', baseSpeed: 200 },
    { name: 'ALFA', img: 'rom.jpg', rarity: 'rare', baseSpeed: 220 },

    // 4 Легендарных (Фиолетовые)
    { name: 'M8', img: 'm8.jpg', rarity: 'legendary', baseSpeed: 300 },
    { name: 'Lamba', img: 'lamba.jpg', rarity: 'legendary', baseSpeed: 320 },
    { name: 'R8', img: 'r8.jpg', rarity: 'legendary', baseSpeed: 270 },
    { name: 'AMG GT', img: '0009.jpg', rarity: 'legendary', baseSpeed: 300 },

    // 3 Мифических (Золотые)
    { name: 'Bugatti La Voiture Noire 2019', img: 'Bugatti La Voiture Noire 2019.jpg', rarity: 'mythic', baseSpeed: 490 },
    { name: 'Koenigsegg Agera', img: 'Koenigsegg Agera.jpg', rarity: 'mythic', baseSpeed: 460 },
    { name: 'Lamborghini Egoista', img: 'Lamborghini Egoista.jpg', rarity: 'mythic', baseSpeed: 450 }
];

// Добавляем цену каждой машине
cars.forEach(car => {
    car.price = prices[car.rarity];
});

const openBtn = document.getElementById('openBtn');
const roulette = document.getElementById('roulette');
const resultText = document.getElementById('result');

// Функция генерации случайной машины (с учетом шанса)
function getRandomCar() {
    const rand = Math.random() * 1000; 
    
    if (rand < 600) {
        // 60% Обычная
        const list = cars.filter(c => c.rarity === 'common');
        return list[Math.floor(Math.random() * list.length)];
    } 
    else if (rand < 850) {
        // 25% Необычная
        const list = cars.filter(c => c.rarity === 'uncommon');
        return list[Math.floor(Math.random() * list.length)];
    }
    else if (rand < 950) {
        // 10% Редкая
        const list = cars.filter(c => c.rarity === 'rare');
        return list[Math.floor(Math.random() * list.length)];
    }
    else if (rand < 999) {
        // 4.9% Легендарная
        const list = cars.filter(c => c.rarity === 'legendary');
        return list[Math.floor(Math.random() * list.length)];
    }
    else {
        // 0.1% Мифическая
        const list = cars.filter(c => c.rarity === 'mythic');
        if (list.length === 0) return cars[0]; 
        return list[Math.floor(Math.random() * list.length)];
    }
}

// Функция запуска рулетки
openBtn.addEventListener('click', () => {
    // --- НОВОЕ: Проверка и списание денег ---
    if (userBalance < CASE_COST) {
        alert('Недостаточно монет! Продай машины в гараже.');
        return; // Останавливаем код, если денег нет
    }
    userBalance -= CASE_COST; // Отнимаем 100 монет
    balanceDisplay.textContent = userBalance; // Обновляем текст на экране
    localStorage.setItem('balance', JSON.stringify(userBalance)); // Сохраняем в память
    // ----------------------------------------

    openBtn.disabled = true; // Блокируем кнопку, пока крутится
    resultText.textContent = ''; // Очищаем старый результат
    roulette.style.transition = 'none'; // Убираем анимацию
    roulette.style.transform = 'translateX(0)'; // Сбрасываем позицию
    roulette.innerHTML = ''; // Очищаем ленту

    // Создаем 50 случайных карточек для рулетки
    for (let i = 0; i < 50; i++) {
        const car = cars[Math.floor(Math.random() * cars.length)];
        const div = document.createElement('div');
        div.className = `car-item ${car.rarity}`;
        div.innerHTML = `
            <img src="${car.img}" alt="${car.name}">
            <span>${car.name}</span>
        `;
        roulette.appendChild(div);
    }

    // Выбираем машину, которая реально выпадет (она будет 40-й по счету)
    const winningCar = getRandomCar();

    // Подменяем 40-ю карточку на выигрышную (чтобы анимация остановилась именно на ней)
    const winningElement = roulette.children[40];
    winningElement.className = `car-item ${winningCar.rarity}`;
    winningElement.innerHTML = `
        <img src="${winningCar.img}" alt="${winningCar.name}">
        <span>${winningCar.name}</span>
    `;

    // Вычисляем, на сколько пикселей нужно сдвинуть ленту
    // 40 карточек * 120px ширины = 4800px. 
    // Нам нужно, чтобы 40-я карточка встала ровно по центру (ширина окна 100%).
    // Берем ширину окна (например, 800) и сдвигаем так, чтобы центр 40-й карточки был на указателе.
    const windowWidth = document.querySelector('.case-window').offsetWidth;
    const cardWidth = 120;
    // Сдвиг: (40 карточек * 120) - (половина окна) + (половина карточки) + случайный разброс
    const randomOffset = (Math.random() * 60) - 30; // Разброс, чтобы останавливалась не идеально по центру
    const translateX = -((40 * cardWidth) - (windowWidth / 2) + (cardWidth / 2) + randomOffset);

    // Запускаем анимацию через небольшую задержку (чтобы браузер понял, что стили сброшены)
    setTimeout(() => {
        roulette.style.transition = 'transform 5s cubic-bezier(0.2, 1, 0.3, 1)';
        roulette.style.transform = `translateX(${translateX}px)`;
    }, 50);

    // Через 5 секунд (когда закончится анимация) показываем результат
    setTimeout(() => {
        // 1. Устанавливаем картинку и текст в модальное окно
        winImg.src = winningCar.img;
        winImg.alt = winningCar.name;
        winName.textContent = winningCar.name;

        // 2. Показываем окно (добавляем класс show)
        winModal.classList.add('show'); myGarage.push(winningCar); // Добавляем машину в массив
        localStorage.setItem('myCars', JSON.stringify(myGarage)); // Сохраняем в память браузера

        // 3. Включаем нужный звук (в зависимости от редкости)
        if (winningCar.rarity === 'legendary' || winningCar.rarity === 'rare') {
            winSound.play(); // Звук победы для редких и легендарных
        } else {
            failSound.play(); // Звук провала для обычных
        }

        openBtn.disabled = false; // Разблокируем кнопку
    }, 5000);
});
// СОХРАНЯЕМ МАШИНУ В ГАРАЖ

// Закрытие окна выигрыша
closeBtn.addEventListener('click', () => {
    winModal.classList.remove('show'); // Скрываем окно

    // Останавливаем звуки и сбрасываем их в начало
    winSound.pause();
    winSound.currentTime = 0;

    failSound.pause();
    failSound.currentTime = 0;
});
// --- ЛОГИКА ГАРАЖА ---

// Функция отрисовки машин в гараже
// Функция отрисовки машин в гараже (ЗАМЕНИ СТАРУЮ ФУНКЦИЮ НА ЭТУ)
function renderGarage() {
    garageGrid.innerHTML = '';

    if (myGarage.length === 0) {
        garageGrid.innerHTML = '<p style="color: white; grid-column: 1 / -1;">Твой гараж пока пуст.</p>';
        return;
    }

    myGarage.forEach((car, index) => {
        const div = document.createElement('div');
        div.className = `garage-item ${car.rarity}`;
        div.innerHTML = `
            <img src="${car.img}" alt="${car.name}">
            <span>${car.name}</span>
            <div class="price-tag">${car.price} 💰 </div>
            <button class="sell-btn" data-index="${index}">Продать</button>
        `;
        garageGrid.appendChild(div);
    });

    // Обработчик для кнопок продажи
    const sellButtons = document.querySelectorAll('.sell-btn');
    sellButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const index = e.target.getAttribute('data-index');
            sellCar(index);
        });
    });
}

// НОВАЯ ФУНКЦИЯ: Продажа машины (ДОБАВЬ В САМЫЙ КОНЕЦ ФАЙЛА)
function sellCar(index) {
    const soldCar = myGarage[index];
    const priceToAdd = Number(soldCar.price) || 0;
    userBalance = Number(userBalance) + priceToAdd; // Добавляем деньги
    balanceDisplay.textContent = userBalance; // Обновляем на экране

    myGarage.splice(index, 1); // Удаляем машину из массива

    localStorage.setItem('balance', JSON.stringify(userBalance)); // Сохраняем деньги
    localStorage.setItem('myCars', JSON.stringify(myGarage)); // Сохраняем гараж

    renderGarage(); // Перерисовываем гараж
}

// Перебираем все сохраненные машины и создаем для них карточки
myGarage.forEach(car => {
    const div = document.createElement('div');
    div.className = `garage-item ${car.rarity}`;
    div.innerHTML = `
            <img src="${car.img}" alt="${car.name}">
            <span>${car.name}</span>
        `;
    garageGrid.appendChild(div);
});

// Открытие гаража
garageBtn.addEventListener('click', () => {
    renderGarage(); // Сначала рисуем машины
    garageModal.classList.add('show'); // Показываем окно
});

// Закрытие гаража
closeGarageBtn.addEventListener('click', () => {
    garageModal.classList.remove('show');
});
bonusBtn.addEventListener('click', () => {
    const now = Date.now();
    if (now - lastBonusTime >= BONUS_COOLDOWN) {
        if (userBalance + BONUS_AMOUNT > MAX_BALANCE) {
            alert(`У тебя максимум монет (${MAX_BALANCE}). Потрать их!`);
            return;
        }
        userBalance += BONUS_AMOUNT;
        lastBonusTime = now;
        localStorage.setItem('balance', JSON.stringify(userBalance));
        localStorage.setItem('lastBonusTime', JSON.stringify(lastBonusTime));
        updateUI();
        alert('Бонус получен! +500 💰 ');
    }
});

// Запускаем интерфейс при загрузке и обновляем каждую секунду
updateUI();
setInterval(updateUI, 1000);
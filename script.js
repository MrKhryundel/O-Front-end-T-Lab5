const VARIANT = 5; // мій варіант

/* Пошук елементів DOM */
const form = document.getElementById('dataForm');
const errorsBox = document.getElementById('errors');

const out_pib = document.getElementById('out_pib');
const out_faculty = document.getElementById('out_faculty');
const out_variant = document.getElementById('out_variant');
const out_birthdate = document.getElementById('out_birthdate');
const out_address = document.getElementById('out_address');
const out_email = document.getElementById('out_email');

const colorPicker = document.getElementById('colorPicker');

const gridTable = document.getElementById('gridTable');

/* Регулярні вирази згідно з вимогами */
/* ПІБ: два варіанти:
   1) скорочені ініціали: Прізвище І.О.
   2) повне ім'я: Прізвище Ім’я По-батькові
*/
const rePIB = /^([A-Za-zА-Яа-яІЇЄҐієїґ'’-]{2,}\s+[A-ZА-ЯІЇЄҐ][a-zа-яіїєґ']+\s+[A-ZА-ЯІЇЄҐ][a-zа-яіїєґ']+|[A-Za-zА-Яа-яІЇЄҐієїґ'’-]{2,}\s+[A-ZА-ЯІЇЄҐ]\.[A-ZА-ЯІЇЄҐ]\.)$/u;

const reFaculty = /^[A-ZА-ЯІЇЄҐ]{2,10}$/u;
const reDate = /^(\d{2})\.(\d{2})\.(\d{4})$/;
const reAddress = /^м\.\s*[A-Za-zА-Яа-яІЇЄҐієїґ'’\- ]{2,}$/i;
const reEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* --- Функції допоміжні --- */
function isValidDate(dd, mm, yyyy) {
  const day = parseInt(dd, 10);
  const month = parseInt(mm, 10);
  const year = parseInt(yyyy, 10);

  if (year < 1900 || year > 2100) return false;
  if (month < 1 || month > 12) return false;

  const monthLengths = [31, (isLeap(year) ? 29 : 28), 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (day < 1 || day > monthLengths[month - 1]) return false;
  return true;
}

function isLeap(y) {
  return (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0);
}

function randomColorHex() {
  return '#' + Math.floor(Math.random() * 0xFFFFFF).toString(16).padStart(6, '0');
}

function clearFieldErrors() {
  const inputs = form.querySelectorAll('input');
  inputs.forEach(inp => inp.classList.remove('error'));
  errorsBox.textContent = '';
}

function showErrors(list) {
  errorsBox.innerHTML = '';
  list.forEach(msg => {
    const p = document.createElement('div');
    p.textContent = '• ' + msg;
    errorsBox.appendChild(p);
  });
}

/* ВАЛІДАЦІЯ та обробка форми */
form.addEventListener('submit', function (e) {
  e.preventDefault();
  clearFieldErrors();

  const pib = form.pib.value.trim();
  const faculty = form.faculty.value.trim();
  const birthdate = form.birthdate.value.trim();
  const address = form.address.value.trim();
  const email = form.email.value.trim();

  const errors = [];

  // ПІБ
  if (!pib) {
    errors.push('Поле "ПІБ" пусте.');
    form.pib.classList.add('error');
  } else if (!rePIB.test(pib)) {
    errors.push('Поле "ПІБ" має бути у форматі: Прізвище І.О. або Прізвище Ім’я По-батькові (наприклад: Петренко П.П. або Петренко Петро Павлович).');
    form.pib.classList.add('error');
  }

  // Факультет
  if (!faculty) {
    errors.push('Поле "Факультет" пусте.');
    form.faculty.classList.add('error');
  } else if (!reFaculty.test(faculty)) {
    errors.push('Поле "Факультет" — тільки великі літери (наприклад: FICT або ФІОТ).');
    form.faculty.classList.add('error');
  }

  // Дата
  if (!birthdate) {
    errors.push('Поле "Дата народж." пусте.');
    form.birthdate.classList.add('error');
  } else {
    const m = birthdate.match(reDate);
    if (!m) {
      errors.push('Поле "Дата народж." має формат dd.mm.yyyy (наприклад: 25.03.2003).');
      form.birthdate.classList.add('error');
    } else if (!isValidDate(m[1], m[2], m[3])) {
      errors.push('Поле "Дата народж." містить некоректну дату.');
      form.birthdate.classList.add('error');
    }
  }

  // Адреса
  if (!address) {
    errors.push('Поле "Адреса" пусте.');
    form.address.classList.add('error');
  } else if (!reAddress.test(address)) {
    errors.push('Поле "Адреса" має починатися з "м." і містити назву міста (наприклад: м. Київ).');
    form.address.classList.add('error');
  }

  // E-mail
  if (!email) {
    errors.push('Поле "E-mail" пусте.');
    form.email.classList.add('error');
  } else if (!reEmail.test(email)) {
    errors.push('Поле "E-mail" має містити коректний e-mail.');
    form.email.classList.add('error');
  }

  if (errors.length > 0) {
    showErrors(errors);
    return;
  }

  out_pib.textContent = pib;
  out_faculty.textContent = faculty;
  out_variant.textContent = VARIANT.toString();
  out_birthdate.textContent = birthdate;
  out_address.textContent = address;
  out_email.textContent = email;

  errorsBox.innerHTML = '<span style="color:var(--ok);font-weight:700">Усі дані введені коректно.</span>';
});

/* Кнопка очистити */
document.getElementById('clearBtn').addEventListener('click', () => {
  form.reset();
  clearFieldErrors();
  out_pib.textContent = '---';
  out_faculty.textContent = '---';
  out_birthdate.textContent = '---';
  out_address.textContent = '---';
  out_email.textContent = '---';
  errorsBox.textContent = '';
});

/* Генерація таблиці 6x6 */
function buildTable() {
  gridTable.innerHTML = '';
  let num = 1;
  for (let r = 0; r < 6; r++) {
    const tr = document.createElement('tr');
    for (let c = 0; c < 6; c++) {
      const td = document.createElement('td');
      td.textContent = String(num);
      td.dataset.num = String(num);

      if (num === VARIANT) {
        td.classList.add('cell-variant');
        td.title = `Це ваша клітинка (варіант ${VARIANT}). Hover - випадковий колір. Click - обраний колір. dblClick - змінити колір інших клітинок.`;
        attachVariantHandlers(td);
      } else {
        td.classList.add('cell-regular');
      }

      tr.appendChild(td);
      num++;
    }
    gridTable.appendChild(tr);
  }
}

/* Обробники для клітинки варіанта */
function attachVariantHandlers(cell) {
  let savedColor = null; // колір, обраний при click
  let hoverColor = null;  // тимчасовий hover

  cell.addEventListener('mouseenter', () => {
    if (!savedColor) {
      hoverColor = randomColorHex();
      cell.style.backgroundColor = hoverColor;
      cell.style.color = getContrastColor(hoverColor);
    }
  });

  cell.addEventListener('mouseleave', () => {
    if (savedColor) {
      cell.style.backgroundColor = savedColor;
      cell.style.color = getContrastColor(savedColor);
    } else {
      cell.style.backgroundColor = '';
      cell.style.color = '';
    }
  });

  cell.addEventListener('click', () => {
    savedColor = colorPicker.value;
    cell.style.backgroundColor = savedColor;
    cell.style.color = getContrastColor(savedColor);
  });

  cell.addEventListener('dblclick', () => {
    const allCells = gridTable.querySelectorAll('td');
    allCells.forEach(td => {
      if (td !== cell) {
        td.style.backgroundColor = colorPicker.value;
        td.style.color = getContrastColor(colorPicker.value);
      } else {
        savedColor = null; // очищаємо свій варіант
        td.style.backgroundColor = '';
        td.style.color = '';
      }
    });
  });
}

/* Контрастний колір тексту по фону */
function getContrastColor(hexColor) {
  const c = hexColor.replace('#', '');
  const r = parseInt(c.substr(0,2),16);
  const g = parseInt(c.substr(2,2),16);
  const b = parseInt(c.substr(4,2),16);
  const luma = (0.299*r + 0.587*g + 0.114*b);
  return luma > 160 ? '#111' : '#fff';
}

buildTable();



class SubPage {
    /**
     * @param {String} type 
     * @param {String} text 
     * @param {Object} options
     * @param {Boolean} [options.editable]
     */
    constructor(type, text = "", options = {}) {
        this.type = type;
        this.text = text;
        this.originalText = text;
        this.editable = options.editable ?? false;
    }

    resetText() {
        this.text = this.originalText;
    }
}


class Page {
    constructor(title) {
        this.title = title;
        this.blocks = [];
    }

    /** @param {SubPage} subPage */
    addBlock(subPage) {
        this.blocks.push(subPage);
        return this;
    }
}

class UIRenderer {
    constructor() {
        this.sidebar = document.getElementById("sidebar-pages");
        this.header = document.getElementById("header");
        this.pageContainer = document.getElementById("page");
    }

    /** @param {Page} page @param {(() => Void)} onClick */
    renderPageCard(page, onClick) {
        const card = document.createElement("div");
        card.className = "page-card";

        const titleEl = document.createElement("div");
        titleEl.className = "page-card-title";
        titleEl.textContent = page.title;

        card.appendChild(titleEl);
        card.onclick = onClick;

        this.sidebar.appendChild(card);
    }

    // ===========================
    // 1. Подсветка для НЕредактируемых блоков
    // ===========================
    renderHighlightedCode(block) {
        const wrapper = document.createElement("div");
        wrapper.className = "sub-code";

        const code = document.createElement("div");
        code.className = "language-javascript";
        code.innerHTML = '<div class="code-text">' + hljs.highlight(block.text, { language: "javascript" }).value + '</div>';

        wrapper.appendChild(code);
        return wrapper;
    }


    // ===========================
    // 2. Создание мини‑консоли
    // ===========================
    createConsoleBox() {
        const consoleBox = document.createElement("div");
        consoleBox.className = "code-console";

        return {
            element: consoleBox,
            log: (msg) => {
                const line = document.createElement("div");
                line.textContent = msg;
                consoleBox.appendChild(line);
            },
            clear: () => {
                consoleBox.innerHTML = "";
            }
        };
    }


    // ===========================
    // 3. Создание редактора кода (textarea + highlight)
    // ===========================
    createCodeEditor(block) {
    const wrapper = document.createElement("div");
    wrapper.className = "code-editor-wrapper";

    const highlight = document.createElement("div");
    highlight.className = "highlight-layer";

    const textarea = document.createElement("textarea");
    textarea.className = "code-editor code-text";
    textarea.value = block.text;

    const sync = () => {
        block.text = textarea.value;
        highlight.innerHTML = hljs.highlight(block.text, { language: "javascript" }).value;
        highlight.innerHTML = '<div class="code-text">' + highlight.innerHTML + '</div>'; //.replaceAll('class="hljs-', 'class="code-text hljs-')
        console.log(textarea.innerHTML)

        textarea.style.height = textarea.scrollHeight + "px";
        highlight.style.height = textarea.style.height; highlight.style.offset
        wrapper.style.height = textarea.style.height;
    };

    textarea.addEventListener("input", sync);

    wrapper.appendChild(highlight);
    wrapper.appendChild(textarea);

    return { wrapper, textarea, highlight, sync };
}



    // ===========================
    // 4. Полный редактор (кнопки + консоль + редактор)
    // ===========================
    renderEditableCode(block) {
        const wrapper = document.createElement("div");
        wrapper.className = "editable-block";

        // --- Editor ---
        const editor = this.createCodeEditor(block);

        // --- Console ---
        const consoleBox = this.createConsoleBox();

        // --- Buttons ---
        const btnRow = document.createElement("div");
        btnRow.className = "code-btn-row";

        const runBtn = document.createElement("button");
        runBtn.textContent = "▶ Запустить";
        runBtn.className = "code-btn";

        const resetBtn = document.createElement("button");
        resetBtn.textContent = "↺ Восстановить";
        resetBtn.className = "code-btn";

        btnRow.appendChild(runBtn);
        btnRow.appendChild(resetBtn);

        // --- Run code ---
        runBtn.onclick = () => {
            consoleBox.clear();

            const localConsole = {
                log: (...args) => consoleBox.log(args.join(" "))
            };


            try {
                new Function("console", block.text)(localConsole);
            } catch (e) {
                localConsole.log(e.name + ": " + e.message);
            }
        };

        // --- Reset ---
        resetBtn.onclick = () => {
            block.resetText();
            editor.textarea.value = block.text;
            editor.sync();
            consoleBox.clear();
        };

        // --- Assemble ---
        wrapper.appendChild(editor.wrapper);
        wrapper.appendChild(btnRow);
        wrapper.appendChild(consoleBox.element);
        editor.sync(); requestAnimationFrame(() => editor.sync());

        return wrapper;
    }


    // ===========================
    // 5. Главный метод выбора рендера
    // ===========================
    renderSubPage(block) {
        if (block.type === "code" && block.editable) {
            return this.renderEditableCode(block);
        }

        if (block.type === "code") {
            return this.renderHighlightedCode(block);
        }

        // Остальные типы
        const element = document.createElement("div");

        if (block.type === "title") {
            element.className = "sub-title";
            element.textContent = block.text;
        } else if (block.type === "text") {
            element.className = "sub-text";
            element.innerHTML = block.text;
        } else if (block.type === "divider") {
            element.className = "sub-divider";
        }

        return element;
    }

    /** @param {Page} page */
    renderFullPage(page) {
        this.header.textContent = page.title;
        this.pageContainer.innerHTML = "";

        page.blocks.forEach(block => {
            this.pageContainer.appendChild(this.renderSubPage(block));
        });
    }
}

class ReferenceBook {
    constructor() {
        this.pages = [];
        this.ui = new UIRenderer();
    }

    /** @param {Page} page */
    addPage(page) {
        this.pages.push(page);

        this.ui.renderPageCard(page, () => {
            this.ui.renderFullPage(page);
        });
    }

    renderFirstPage() {
        this.ui.renderFullPage(this.pages[0]);
    }
}

/**
 * Content
 */

const book = new ReferenceBook();

book.addPage(
    new Page('Добро пожаловать в справочник по ошибкам JavaScript')
    .addBlock(new SubPage('text', `Это небольшой справочник по runtime-ошибкам в JavaScript. Здесь вы можете найти следующую информацию:
        <ul>
            <li>Структура ошибок</li>
            <li>Типы ошибок</li>
            <li>Алгоритм исправления ошибок</li>
            <li>Интерактивные примеры ошибок</li>
            <li>Полезные инструменты для поиска и исправления ошибок, а так же для программирования в целом</li>
        </ul>
    `))
);

book.addPage(
    new Page('Структура ошибок')
    .addBlock(new SubPage('text', `Каждая ошибка, которую вы видете, когда что то идет не так, имеет одну четкую структуру и для лучшего понимания как с ними работать это структуру следует узнать, причем она довольно простая.`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('text', 'Визуальная структура ошибки:'))
    .addBlock(new SubPage('code', `<Тип>: <сообщение>
    <список вызовов>`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'Тип ошибки'))
    .addBlock(new SubPage('text', `Тип говорит о том, кокого рода проблема произошла. Например вот некоторые популярные типы ошибок:
        <ul>
            <li>SyntaxError - синтаксическая ошибка / например пропущеная скобка или запятая</li>
            <li>TypeError - ошибка типа / например неправильный тип переменной</li>
            <li>ReferenceError - ошибка обращения / например попытка получить несуществующую переменную</li>
        </ul>
        (Больше про типы ошибок можно узнать в следующем разделе)
    `))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'Сообщение'))
    .addBlock(new SubPage('text', `Сообщение об ошибке содержит в себе более подробную информацию о проблеме и ее характере. Как пример, одни из самых частых сообщений:
        <ul>
            <li>"ReferenceError: X is not defined" - говорит о том, что переменная "X" не определена (то есть ее по сути не существует)</li>
            <li>"TypeError: X is not a function" - появляется при попытке использовать какой не функцию как функцию.</li>
            <li>"TypeError: Cannot read properties of undefined" - попытка взять свойства у undefined или null (что по сути является пустым значением)</li>
            <li>"SyntaxError: Unexpected token X" - возникает, когда в коде встречается символ, которого там не должно быть (например вы могли случайно поставить его)</li>
        </ul>
    `))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'Список вызовов / Stack Trace'))
    .addBlock(new SubPage('text', `Это последовательность вызовов функций, которая привела к этой ошибке. Идет по порядке сверху вниз от последней к первой. Пример Stack Trace:`))
    .addBlock(new SubPage('code', `at greet (script.js:5:12)
at main (script.js:10:3)
at script.js:15:1`))
    .addBlock(new SubPage('text', 'Как можно заметить у этого элементов этого списка тоже есть своя небольшая структура:'))
    .addBlock(new SubPage('code', 'at <модуль> (<файл>:<строка>:<столбец>)'))
    .addBlock(new SubPage('text', `
        <ul>
            <li>Модуль - модуль или контекст, в котором была выполнена функция (иногда бывает неизвестным)</li>
            <li>Файл - путь к файлу, в котором находится место, где произошла ошибка</li>
            <li>Строка & Столбец - точное место в коде, где произошла ошибка</li>
        </ul>`
    ))
);

book.addPage(new Page('Типы ошибок')
    .addBlock(new SubPage('text', 'Тип ошибки дает нам общее представление о том, что за ошибка произошла и часто помогает быстро понять род проблемы, посмотреть в код и сразу найти проблему.'))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'SyntaxError - ошибка синтаксиса'))
    .addBlock(new SubPage('text', `Возникает, когда код написан с нарушением правил языка: пропущена скобка, лишний символ, неправильная структура выражения. Такой код просто нельзя выполнить, потому что исполнитель не понимаем что вы хотите.\n\n<h4 class="left_border">Пример 1:</h4>`))
    .addBlock(new SubPage('code', `console.log("Hello)`))
    .addBlock(new SubPage('text', 'Тут пропущена ковычка в конце строки и исполнитель думает что строка еще не закончилась.\n\n<h4 class="left_border">Пример 2:</h4>'))
    .addBlock(new SubPage('code', `const user = {
    name: "Alex"
    age: 15
};

console.log(user);
`))
    .addBlock(new SubPage('text', 'Тут пропущена запятая после "Alex" и исполнитель не понимает что вы уже перешли к следующему свойству.'))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'TypeError - ошибка типа значения'))
    .addBlock(new SubPage('text', 'Эта ошибка значит, что тип какого свойства или переменой был не подходящим для выполнение той или инной операции.\n\n<h4 class="left_border">Пример 1:</h4>'))
    .addBlock(new SubPage('code', `let n = 10;
n.toUpperCase();
`))
    .addBlock(new SubPage('text', 'В данном случае мы пытаемся использовать метод toUpperCase(), который есть у класса String, но значение n - число, следовательно мы получаем ошибку.\n\n<h4 class="left_border">Пример 2:</h4>'))
    .addBlock(new SubPage('code', `let user = null;
console.log(user.name);
`))
    .addBlock(new SubPage('text', 'Здесь идет попытка получения свойства "name" у переменной со значением undefined, но мы не можешь получить свойства у "пустоты"'))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'ReferenceError - ошибка обращения'))
    .addBlock(new SubPage('text', 'Такой тип ошибки появляется когда вы пытаетесь обратится к несуществующей/необъявленной переменной.\n\n<h4 class="left_border">Пример 1:</h4>'))
    .addBlock(new SubPage('code', `let score = 10;\nconsole.log(value);`))
    .addBlock(new SubPage('text', 'Здесь мы объявляем переменную "score", но обращаемся к переменной "value", которой просто нет.\n\n<h4 class="left_border">Пример 2:</h4>'))
    .addBlock(new SubPage('code', `function (a, b) {\n    result += 10;\n    let result = a + b**2;\n}`))
    .addBlock(new SubPage('text', 'Тут переменная "result" еще не объявленна, но мы пытаемся обратится к ней ДО инициализации\n\n<h4 class="left_border">Пример 3:</h4>'))
    .addBlock(new SubPage('code', `function test() {
    const number = Math.random();
}

test();
console.log(number);
`))
    .addBlock(new SubPage('text', 'А в этой ситуации мы пытаемся обратится к переменной, которая находится вне области видимости и следовательно мы просто не можешь ее получить.'))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'RangeError - ошибка выхода значения за пределы'))
    .addBlock(new SubPage('text', 'Происходит, когда какой либо значение (обычно аргумент функции) выходит за допустимые пределы.\n\n<h4 class="left_border">Пример 1:</h4>'))
    .addBlock(new SubPage('code', `let arr = [];
arr.length = -1;
`))
    .addBlock(new SubPage('text', 'Тут мы пытаемся установить длинну массива = -1, но длинна не может быть < 0, поэтому мы получаем ошибку.\n\n<h4 class="left_border">Пример 2:</h4>'))
    .addBlock(new SubPage('code', `function loop() {
  loop();
}

loop();
`))
    .addBlock(new SubPage('text', 'В данном случае мы получили бесконечную рекурсию и получили ошибку о привышении максимального количества одновременных вызовов.'))
);

book.addPage(new Page('Алгоритм исправления ошибок в JavaScript')
    .addBlock(new SubPage('text', 'Если вы не совсем понимаете как работать с ошибками, вы можете изучить нижепредставленный универсальный алгоритм для исправления ошибок.'))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'Определите тип ошибки'))
    .addBlock(new SubPage('text', `Первое слово в сообщении — это тип ошибки.
Он сразу подсказывает, что именно пошло не так:
<ul>
    <li>SyntaxError — ошибка в написании кода</li>
    <li>ReferenceError — переменная не найдена</li>
    <li>TypeError — неправильный тип данных</li>
    <li>RangeError — значение вне допустимого диапазона</li>
</ul>
Тип ошибки подсказывает о том, в каком направлении анализировать код, что бы найти ошибку.`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'Прочитайте текст ошибки'))
    .addBlock(new SubPage('text', `Сообщение после типа объясняет, что именно произошло.
Обычно там прямо написано:
<ul>
    <li>Какой переменной нет</li>
    <li>Какой метод вызван неправильно</li>
    <li>Какой символ лишний</li>
    <li>Какое значение недопустимо</li>
</ul>
Сообщение дает почти полную информацию об ошибке.`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'Найдите позицию ошибки в коде'))
    .addBlock(new SubPage('text', 'Stack Trace указывает где и в каком файле случилась ошибка. Проверять нужно с самой последней вызваной функции, а потом смотреть что случилось в предыдущих.'))
    .addBlock(new SubPage('code', `at script.js:48:15\nat utilities.js:12:5`))
    .addBlock(new SubPage('text', `Например этот Stack Trace показывает 2 вызова и сначало нам нужно проверить тот, что был в script.js, а потом, если ничего не нашли можно посмотрать utilities.js
        Тут так же решаешт тип ошибки:
        <ul>
            <li>SyntaxError и ReferenceError говорят о том, что ошибка именно в последнем вызове</li>
            <li>TypeError и RangeError могут прийти из предыдущих вызовов, потому что могут принести с собой данные, которые могут помешать выполнению кода в последнем вызове.</li>
        </ul>
    `))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'Исправление ошибки'))
    .addBlock(new SubPage('text', 'На данном моменте уже должно быть понятно где ошибка и в чем ее суть, так что вам остается ее просто исправить. Но если все не так просто, то вы можете попробовать индивидуальные под каждый тип ошибки методы, приведенные ниже.'))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'TypeError & RangeError - использование console.log()'))
    .addBlock(new SubPage('text', `Попробуйте использовать console.log() и передать туда какие либо данные, а затем проверте сходится ли этот тип данных с тем, что вам нужен (TypeError) и находится ли значения в пределах допустимого диапозона (RangeError). Вы так же можете повторить эту операцию в предыдущих вызовах из Stack Trace, что бы узнать откуда пришли неверные данные.`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'SyntaxError & ReferenceError - визуальное упрощение'))
    .addBlock(new SubPage('text', 'Эти ошибки почти всегда возникают из-за того, что вы написали что то не правильно, поэтому будет проще, если вы сделаете код визуально проще, а именно: не пишите слишком много в одну строчку, делайте дополнительные пробелы между блоками кода, которые отвечают за одну вещь, а так же можете использовать сторонние инструменты для проверки синтаксиса или подсветки синтаксиса что бы быстрее найти ошибку.'))
);

book.addPage(new Page('Примеры ошибок различных типов')
    .addBlock(new SubPage('text', 'Здесь есть несколько примеров вполне реалистичных ошибок у новичков и не только, которые могут быть полезны для изучения. Вы так же можете редактировать и запускать код что бы попробовать исправить их самостоятельно.'))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'TypeError - I'))
    .addBlock(new SubPage('code', `const buttons = document.querySelectorAll("button");
buttons.map(btn => btn.textContent);`, { editable: true }))
    .addBlock(new SubPage('text', `querySelectorAll возвращает NodeList, а не массив.
У NodeList нет метода map, поэтому попытка вызвать его приводит к TypeError.\n\n<h4 class="left_border">Решение:</h4>\nПреобразовать NodeList в Array и использовать метод .map()`))
    .addBlock(new SubPage('code', `const buttons = [...document.querySelectorAll("button")];
buttons.map(btn => btn.textContent);`))
    .addBlock(new SubPage('title', 'TypeError - II'))
    .addBlock(new SubPage('code', `const user = {
    profile: {
        name: "Alex"
    },
    getName() {
        return this.profile.name;
    }
};

const fn = user.getName;
fn(); // TypeError`, { editable: true }))
    .addBlock(new SubPage('text', 'Когда метод вырывают из объекта, this теряет контекст и все свойства.\n\n<h4 class="left_border">Решение:</h4>\nОставить метод в своем объекте и использовать так:'))
    .addBlock(new SubPage('code', 'user.getName();'))
    .addBlock(new SubPage('title', 'TypeError - III'))
    .addBlock(new SubPage('code', `const data = fetch("/api/user");
console.log(data.json().name);`, { editable: true }))
    .addBlock(new SubPage('text', `fetch возвращает Promise, а не объект, потому что вам нужно сперва дождатся результата.\n\n<h4 class="left_border">Решение:</h4>\nИспользовать await или метод .then у Promise что бы дождатся результатов выполнения функции.`))
    .addBlock(new SubPage('code', `fetch("/api/user").then(r => {
    const data = r.json();
    console.log(data.name);
});`))
    .addBlock(new SubPage('title', 'TypeError - IV'))
    .addBlock(new SubPage('code', `const date = Date();
date.getFullYear();`, { editable: true }))
    .addBlock(new SubPage('text', `Date() без new возвращает строку.\n\n<h4 class="left_border">Решение:</h4>\nИспользовать конструктор через new`))
    .addBlock(new SubPage('code', `const date = new Date();`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'ReferenceError - I'))
    .addBlock(new SubPage('code', `console.log(score);
let score = 10;`, { editable: true }))
    .addBlock(new SubPage('text', `Использование переменной происходит до того, как она объявленна.\n\n<h4 class="left_border">Решение:</h4>\nИнициализировать переменную до использования`))
    .addBlock(new SubPage('code', `let score = 10;
conosle.log(score);`))
    .addBlock(new SubPage('title', 'ReferenceError - II'))
    .addBlock(new SubPage('code', `function test() {
    let msg = "Hello";
}

test();
console.log(msg);
`, { editable: true }))
    .addBlock(new SubPage('text', `Возникает ошибка. так как msg было задано в одной области видимости, но использовано в другой.\n\n<h4 class="left_border">Решение:</h4>\nИнициализировать msg в глобальной области видимости.`))
    .addBlock(new SubPage('code', `let msg;
function test() {
    msg = "Hello";
}

test();
console.log(msg);`))
    .addBlock(new SubPage('title', 'ReferenceError - III'))
    .addBlock(new SubPage('code', `let userName = "Alex";
console.log(username);`, { editable: true }))
    .addBlock(new SubPage('text', 'Тут обычная опечатка.\n\n<h4 class="left_border">Решение:</h4>\nИсправить название переменной'))
    .addBlock(new SubPage('code', `let userName = "Alex";
console.log(userName);`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'SyntaxError - I'))
    .addBlock(new SubPage('code', `JSON.parse('{ name: "Alex" }');`, { editable: true }))
    .addBlock(new SubPage('text', 'Json ключи должны быть в ковычках\n\n<h4 class="left_border">Решение:</h4>\nДобавить ковычки'))
    .addBlock(new SubPage('code', `JSON.parse('{ "name": "Alex" }');`))
    .addBlock(new SubPage('title', 'SyntaxError - II'))
    .addBlock(new SubPage('code', 'let msg = `Hello ${name";', { editable: true }))
    .addBlock(new SubPage('text', 'Неправильное закрытие кавычек и использование шаблона\n\n<h4 class="left_border">Решение:</h4>\nВыбирать правильные закрывающиеся кавычки и фигурную скобку'))
    .addBlock(new SubPage('code', 'let msg = `Hello ${name}`;'))
    .addBlock(new SubPage('title', 'SyntaxError - III'))
    .addBlock(new SubPage('code', 'let msg = "hello" let number = 123', { editable: true }))
    .addBlock(new SubPage('text', 'Два выражения в одной строке без ;\n\n<h4 class="left_border">Решение:</h4>\nДобавить ; что бы код понимал, что выражение закончилось'))
    .addBlock(new SubPage('code', 'let msg = "hello"; let number = 123;'))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'RangeError - I'))
    .addBlock(new SubPage('code', `function factorial(n) {
  return n * factorial(n - 1);
}
factorial(10);`, { editable: true }))
    .addBlock(new SubPage('text', 'Рекурсия без условий выхода\n\n<h4 class="left_border">Решение:</h4>\nДобавить условие выхода'))
    .addBlock(new SubPage('code', `function factorial(n) {
  if (n === 1) return 1;
  return n * factorial(n - 1);
}`))
    .addBlock(new SubPage('title', 'RangeError - II'))
    .addBlock(new SubPage('code', `let n = (Math.random()*100).toFixed(200);`, { editable: true }))
    .addBlock(new SubPage('text', 'toFixed не может принимать такие большие числа.\n\n<h4 class="left_border">Решение:</h4>\nИспользовать число поменьше для toFixed'))
    .addBlock(new SubPage('code', `let n = (Math.random()*100).toFixed(2);`))
);

book.addPage(new Page('Полезные ресурсы')
    .addBlock(new SubPage('text', 'В этом разделе вы найдете некоторые ресурсы, которые могут помочь вам в поиске и исправлении ошибок, в разработке на JavaScript, а так же в программировании в целом.'))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'Документация и справочники'))
    .addBlock(new SubPage('text', `<h3><a target="_blank" href="https://developer.mozilla.org/ru/docs/Web/JavaScript">MDN Web Docs</a></h3>
        Документация по JavaScript, DOM, с примерами кода и понятной структурой.`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('text', `<h3><a target="_blank" href="https://JavaScript.info">JavaScript.info</a></h3>
        Современный учебник, отлично объясняет основы и продвинутые темы.`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('text', `<h3><a target="_blank" href="https://nodejs.org/docs/latest/api/">Node.js Documentation</a></h3>
        Документация по Node.js для работы с серверами на JavaScript. (Если вы занимаетесь Backend разработкой)`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'Редакторы коды'))
    .addBlock(new SubPage('text', `<h3><a target="_blank" href="https://code.visualstudio.com/">Visual Studio Code (VS Code)</a></h3>
        Самый популярный редактор для JS.
Плагины, отладка, Git, терминал - всё в одном месте.`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('text', `<h3><a target="_blank" href="https://www.jetbrains.com/ru-ru/webstorm/">WebStorm</a></h3>
        Профессиональная IDE от JetBrains.
Глубокий анализ кода, автодополнение, встроенный отладчик.`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('text', `<h3><a target="_blank" href="https://zed.dev/">Zed</a></h3>
        Очень быстрый редактор, ориентированный на производительность и командную работу в реальном времени.`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'Инструменты для отладки'))
    .addBlock(new SubPage('text', `<h3><a target="_blank" href="https://developer.chrome.com/docs/devtools">Chrome DevTools</a></h3>
        Основной инструмент для поиска ошибок в браузере, который так же дает много полезных инструментов для отладки.`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('text', `<h3><a target="_blank" href="https://code.visualstudio.com/docs/debugtest/debugging">VS Code Debugger</a></h3>
        Позволяет отлаживать JS прямо в редакторе.`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('text', `<h3><a target="_blank" href="https://nodejs.org/en/learn/getting-started/debugging">Node.js Inspector</a></h3>
        Для отладки серверного кода в NodeJS.`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('title', 'Анализ кода'))
    .addBlock(new SubPage('text', `<h3><a target="_blank" href="https://eslint.org/">ESLint</a></h3>
        Находит ошибки до запуска кода, указывает на ошибки в названиях переменных, синтаксические ошибки, опасные конструкции в коде и даже логические ошибки.`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('text', `<h3><a target="_blank" href="https://prettier.io/">Prettier</a></h3>
        Автоматически форматирует код → легче читать → легче искать ошибки.`))
    .addBlock(new SubPage('divider'))
    .addBlock(new SubPage('text', `<h3><a target="_blank" href="https://jsdoc.app/about-getting-started">JSDoc типизация</a></h3>
        Позволяет использовать типы без использования TypeScript, это увеличивает шанс обноружить ошибку в типах до запуска кода.`))
);

book.renderFirstPage();
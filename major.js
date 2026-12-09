
const units = {
    length: {
        mm: 0.001,
        cm: 0.01,
        m: 1,
        km: 1000,
        inch: 0.0254,
        foot: 0.3048,
        mile: 1609.344
    },

    weight: {
        g: 1,
        kg: 1000,
        tonne: 1000000,
        ounce: 28.349523125,
        pound: 453.59237
    },

    volume: {
        ml: 0.001,
        litre: 1,
        gallon: 3.785411784,
        cup: 0.2365882365
    },

    temperature: {
        Celsius: "°C",
        Fahrenheit: "°F",
        Kelvin: "K"
    }
};

const symbols = {
    mm: "mm", cm: "cm", m: "m", km: "km",
    inch: "in", foot: "ft", mile: "mi",
    g: "g", kg: "kg", tonne: "tonne", ounce: "oz", pound: "lb",
    ml: "ml", litre: "L", gallon: "gal", cup: "cup",
    Celsius: "°C", Fahrenheit: "°F", Kelvin: "K"
};


// ---------- 2. PURE LOGIC (no DOM, easy to test) ----------

function hasOwn(obj, key) {
    return Object.prototype.hasOwnProperty.call(obj, key);
}

function toCelsius(value, unit) {
    if (unit === "Fahrenheit") return (value - 32) * 5 / 9;
    if (unit === "Kelvin") return value - 273.15;
    return value;
}

function fromCelsius(value, unit) {
    if (unit === "Fahrenheit") return value * 9 / 5 + 32;
    if (unit === "Kelvin") return value + 273.15;
    return value;
}

// Temperature: always go through Celsius
function convertTemperature(value, from, to) {
    return fromCelsius(toCelsius(value, from), to);
}

// Generic converter: value x factor[from] / factor[to]
function convert(value, from, to, cat) {
    if (!hasOwn(units, cat) || !hasOwn(units[cat], from) || !hasOwn(units[cat], to)) {
        return NaN;
    }

    if (cat === "temperature") {
        return convertTemperature(value, from, to);
    }

    return value * units[cat][from] / units[cat][to];
}

// Up to 6 decimals, no trailing zeros, thousand separators
function formatNumber(n) {
    let rounded = Number(n.toFixed(6));
    if (Object.is(rounded, -0)) rounded = 0;      // avoid "-0"

    return rounded.toLocaleString("en-US", { maximumFractionDigits: 6 });
}

// Returns { number } if valid, or { error } if not
function validate(raw, from, cat) {
    const number = Number(raw);

    if (!Number.isFinite(number)) {
        return { error: "Please enter a valid number." };
    }

    if (cat === "temperature") {
        // small tolerance so -459.67 F is accepted as absolute zero
        if (toCelsius(number, from) < -273.15 - 1e-9) {
            return { error: "Temperature cannot be below absolute zero." };
        }
    } else if (number < 0) {
        return { error: "Negative values are not allowed." };
    }

    return { number };
}

function getSymbol(unit) {
    return symbols[unit] || unit;
}


// ---------- 3. UI ----------
/* UI-START */

const category = document.getElementById("category");
const input = document.getElementById("inputValue");
const fromUnit = document.getElementById("fromUnit");
const toUnit = document.getElementById("toUnit");
const result = document.getElementById("result");
const error = document.getElementById("error");
const formulaText = document.getElementById("formulaText");
const swapBtn = document.getElementById("swapBtn");

const STORAGE_KEY = "mensura";


// localStorage helpers

function saveSettings() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            cat: category.value,
            from: fromUnit.value,
            to: toUnit.value
        }));
    } catch (e) {
        // storage blocked or full: app still works
    }
}

function loadSettings() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

        if (saved && hasOwn(units, saved.cat) &&
            hasOwn(units[saved.cat], saved.from) &&
            hasOwn(units[saved.cat], saved.to)) {
            return saved;
        }
    } catch (e) {
        // corrupt data: ignore
    }

    return null;
}


// Build dropdowns from the data object (no hard-coded <option>)

function loadCategories() {
    category.innerHTML = "";

    Object.keys(units).forEach(cat => {
        const opt = document.createElement("option");
        opt.value = cat;
        opt.textContent = cat.charAt(0).toUpperCase() + cat.slice(1);
        category.appendChild(opt);
    });
}

function loadUnits(saved) {
    const selected = category.value;
    const options = Object.keys(units[selected]);

    fromUnit.innerHTML = "";
    toUnit.innerHTML = "";

    options.forEach(unit => {
        fromUnit.appendChild(new Option(unit, unit));
        toUnit.appendChild(new Option(unit, unit));
    });

    if (options.length > 1) {
        toUnit.selectedIndex = 1;
    }

    if (saved && saved.cat === selected) {
        fromUnit.value = saved.from;
        toUnit.value = saved.to;
    }

    update();
}


// Read inputs, validate, call convert(), show result

function update() {
    const raw = input.value.trim();
    const from = fromUnit.value;
    const to = toUnit.value;
    const cat = category.value;

    saveSettings();

    error.textContent = "";
    formulaText.textContent = "Your conversion formula will appear here.";

    if (raw === "") {
        result.textContent = "—";
        return;
    }

    const check = validate(raw, from, cat);

    if (check.error) {
        showError(check.error);
        return;
    }

    const answer = convert(check.number, from, to, cat);

    if (!Number.isFinite(answer)) {
        showError("Number is too large to convert.");
        return;
    }

    result.textContent = formatNumber(answer) + " " + getSymbol(to);

    if (cat === "temperature") {
        formulaText.textContent =
            `Convert ${from} to Celsius, then Celsius to ${to}.`;
    } else {
        formulaText.textContent =
            `${formatNumber(check.number)} × ${units[cat][from]} ÷ ${units[cat][to]} = ${formatNumber(answer)}`;
    }
}

function showError(message) {
    result.textContent = "—";
    error.textContent = message;
    formulaText.textContent = "Conversion unavailable.";
}


// Events

swapBtn.addEventListener("click", function () {
    const temp = fromUnit.value;
    fromUnit.value = toUnit.value;
    toUnit.value = temp;
    update();
});

category.addEventListener("change", () => loadUnits());
input.addEventListener("input", update);
fromUnit.addEventListener("change", update);
toUnit.addEventListener("change", update);


// Start

loadCategories();

const savedSettings = loadSettings();
if (savedSettings) {
    category.value = savedSettings.cat;
}

loadUnits(savedSettings);

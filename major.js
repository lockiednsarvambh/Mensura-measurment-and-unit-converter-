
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

const category = document.getElementById("category");
const input = document.getElementById("inputValue");
const fromUnit = document.getElementById("fromUnit");
const toUnit = document.getElementById("toUnit");
const result = document.getElementById("result");
const error = document.getElementById("error");
const formulaText = document.getElementById("formulaText");
const swapBtn = document.getElementById("swapBtn");


// Load units according to category

function loadUnits() {
    const selected = category.value;
    const options = Object.keys(units[selected]);

    fromUnit.innerHTML = "";
    toUnit.innerHTML = "";

    options.forEach(unit => {
        fromUnit.innerHTML += `<option value="${unit}">${unit}</option>`;
        toUnit.innerHTML += `<option value="${unit}">${unit}</option>`;
    });

    if (options.length > 1) {
        toUnit.selectedIndex = 1;
    }

    convert();
}


// Convert temperature into Celsius

function toCelsius(value, unit) {
    if (unit === "Fahrenheit") {
        return (value - 32) * 5 / 9;
    }

    if (unit === "Kelvin") {
        return value - 273.15;
    }

    return value;
}


// Convert Celsius into selected temperature

function fromCelsius(value, unit) {
    if (unit === "Fahrenheit") {
        return value * 9 / 5 + 32;
    }

    if (unit === "Kelvin") {
        return value + 273.15;
    }

    return value;
}


// Main conversion function

function convert() {
    const value = input.value.trim();
    const from = fromUnit.value;
    const to = toUnit.value;
    const type = category.value;

    error.textContent = "";
    formulaText.textContent = "Your conversion formula will appear here.";

    if (value === "") {
        result.textContent = "—";
        return;
    }

    const number = Number(value);

    if (!Number.isFinite(number)) {
        showError("Please enter a valid number.");
        return;
    }

    let answer;

    if (type === "temperature") {

        const celsius = toCelsius(number, from);

        if (celsius < -273.15) {
            showError("Temperature cannot be below absolute zero.");
            return;
        }

        answer = fromCelsius(celsius, to);

        formulaText.textContent =
            `Convert ${from} to Celsius, then Celsius to ${to}.`;

    } else {

        if (number < 0) {
            showError("Negative values are not allowed.");
            return;
        }

        const baseValue = number * units[type][from];

        answer = baseValue / units[type][to];

        formulaText.textContent =
            `${number} × ${units[type][from]} ÷ ${units[type][to]} = ${answer}`;
    }

    if (!Number.isFinite(answer)) {
        showError("Number is too large to convert.");
        return;
    }

    const formatted = Number(answer.toFixed(6));

    result.textContent =
        formatted.toLocaleString("en-US", {
            maximumFractionDigits: 6
        }) + " " + getSymbol(to);
}


// Display error messages

function showError(message) {
    result.textContent = "—";
    error.textContent = message;
    formulaText.textContent = "Conversion unavailable.";
}


// Get unit symbols

function getSymbol(unit) {
    const symbols = {
        mm: "mm",
        cm: "cm",
        m: "m",
        km: "km",
        inch: "in",
        foot: "ft",
        mile: "mi",
        g: "g",
        kg: "kg",
        tonne: "tonne",
        ounce: "oz",
        pound: "lb",
        ml: "ml",
        litre: "L",
        gallon: "gal",
        cup: "cup",
        Celsius: "°C",
        Fahrenheit: "°F",
        Kelvin: "K"
    };

    return symbols[unit];
}


// Swap selected units

swapBtn.addEventListener("click", function() {
    const temp = fromUnit.value;

    fromUnit.value = toUnit.value;
    toUnit.value = temp;

    convert();
});


// Event listeners

category.addEventListener("change", loadUnits);
input.addEventListener("input", convert);
fromUnit.addEventListener("change", convert);
toUnit.addEventListener("change", convert);


// Start application

loadUnits();

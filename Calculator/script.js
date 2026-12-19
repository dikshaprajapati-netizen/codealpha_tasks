// CALCORA - Scientific Calculator

const expressionDisplay = document.getElementById("expression");
const resultDisplay = document.getElementById("result");
const historyList = document.getElementById("historyList");

const themeToggle = document.getElementById("themeToggle");
const copyBtn = document.getElementById("copyBtn");
const clearHistory = document.getElementById("clearHistory");

let currentExpression = "";
let lastAnswer = 0;
let justCalculated = false;
let calculationHistory = [];

// DISPLAY UPDATE

function updateDisplay() {
    expressionDisplay.textContent = currentExpression || "0";

    if (!currentExpression) {
        resultDisplay.textContent = "0";
        return;
    }

    try {
        let answer = calculate(currentExpression);
        resultDisplay.textContent = formatNumber(answer);
    } catch {
        resultDisplay.textContent = " ";
    }
}

// NUMBER FORMATTING

function formatNumber(number) {
    if (!Number.isFinite(number)) {
        return "Error";
    }

    return Number(number.toPrecision(12)).toString();
}

// SAFE SCIENTIFIC CALCULATION ENGINE

function calculate(input) {
    let tokens = input.match(
        /Ans|sqrt|sin|cos|tan|log|ln|π|e|(?:\d+\.?\d*|\.\d+)|[+\-−×÷*\/^()%!]/g
    );

    if (!tokens || tokens.join("") !== input.replace(/\s/g, "")) {
        throw new Error("Invalid Expression");
    }

    tokens = tokens.map(token => {
        if (token === "×") return "*";
        if (token === "÷") return "/";
        if (token === "−") return "-";
        if (token === "π") return "pi";
        return token;
    });

    // IMPLICIT MULTIPLICATION

    let expanded = [];

    for (let i = 0; i < tokens.length; i++) {
        let current = tokens[i];
        let previous = expanded[expanded.length - 1];

        const previousEndsValue =
            previous &&
            (
                !isNaN(previous) ||
                ["pi", "e", "Ans", ")", "!", "%"].includes(previous)
            );

        const currentStartsValue =
            !isNaN(current) ||
            ["pi", "e", "Ans", "(", "sin", "cos", "tan", "log", "ln", "sqrt"].includes(current);

        if (
            previousEndsValue &&
            currentStartsValue
        ) {
            expanded.push("*");
        }

        expanded.push(current);
    }

    let position = 0;

    function peek() {
        return expanded[position];
    }

    function consume() {
        return expanded[position++];
    }

    // ADDITION AND SUBTRACTION

    function parseExpression() {
        let value = parseTerm();

        while (peek() === "+" || peek() === "-") {
            let operator = consume();
            let right = parseTerm();

            value = operator === "+"
                ? value + right
                : value - right;
        }

        return value;
    }

    // MULTIPLICATION AND DIVISION

    function parseTerm() {
        let value = parseUnary();

        while (peek() === "*" || peek() === "/") {
            let operator = consume();
            let right = parseUnary();

            if (operator === "/" && right === 0) {
                throw new Error("Division by zero");
            }

            value = operator === "*"
                ? value * right
                : value / right;
        }

        return value;
    }

    // POSITIVE AND NEGATIVE VALUES

    function parseUnary() {
        if (peek() === "+") {
            consume();
            return parseUnary();
        }

        if (peek() === "-") {
            consume();
            return -parseUnary();
        }

        return parsePower();
    }

    // POWER CALCULATION

    function parsePower() {
        let value = parsePostfix();

        if (peek() === "^") {
            consume();
            let exponent = parseUnary();
            value = Math.pow(value, exponent);
        }

        return value;
    }

    // FACTORIAL AND PERCENTAGE

    function parsePostfix() {
        let value = parsePrimary();

        while (peek() === "!" || peek() === "%") {
            let operator = consume();

            if (operator === "%") {
                value = value / 100;
            }

            if (operator === "!") {
                if (value < 0 || !Number.isInteger(value) || value > 170) {
                    throw new Error("Invalid factorial");
                }

                let factorial = 1;

                for (let i = 2; i <= value; i++) {
                    factorial *= i;
                }

                value = factorial;
            }
        }

        return value;
    }

    // NUMBERS, CONSTANTS AND FUNCTIONS

    function parsePrimary() {
        let token = consume();

        if (token === undefined) {
            throw new Error("Invalid Expression");
        }

        if (!isNaN(token)) {
            return Number(token);
        }

        if (token === "pi") return Math.PI;
        if (token === "e") return Math.E;
        if (token === "Ans") return lastAnswer;

        if (token === "(") {
            let value = parseExpression();

            if (consume() !== ")") {
                throw new Error("Missing bracket");
            }

            return value;
        }

        const functions = ["sin", "cos", "tan", "log", "ln", "sqrt"];

        if (functions.includes(token)) {
            if (consume() !== "(") {
                throw new Error("Missing bracket");
            }

            let value = parseExpression();

            if (consume() !== ")") {
                throw new Error("Missing bracket");
            }

            switch (token) {
                case "sin":
                    return Math.sin(value * Math.PI / 180);

                case "cos":
                    return Math.cos(value * Math.PI / 180);

                case "tan":
                    return Math.tan(value * Math.PI / 180);

                case "log":
                    return Math.log10(value);

                case "ln":
                    return Math.log(value);

                case "sqrt":
                    return Math.sqrt(value);
            }
        }

        throw new Error("Invalid Expression");
    }

    let answer = parseExpression();

    if (position !== expanded.length || !Number.isFinite(answer)) {
        throw new Error("Invalid Calculation");
    }

    return answer;
}

// BUTTON INPUT

document.querySelectorAll(".key").forEach(button => {
    button.addEventListener("click", () => {

        const value = button.dataset.value;
        const action = button.dataset.action;

        if (action === "clear") {
            currentExpression = "";
            justCalculated = false;
            updateDisplay();
            return;
        }

        if (action === "delete") {
            currentExpression = currentExpression.slice(0, -1);
            justCalculated = false;
            updateDisplay();
            return;
        }

        if (action === "calculate") {
            calculateResult();
            return;
        }

        if (action === "sign") {
            if (currentExpression) {
                if (justCalculated) {
                    currentExpression = formatNumber(lastAnswer);
                    justCalculated = false;
                }

                currentExpression = currentExpression.startsWith("-")
                    ? currentExpression.slice(1)
                    : "-" + currentExpression;

                updateDisplay();
            }

            return;
        }

        if (value) {
            addValue(value);
        }
    });
});

// ADD VALUE

function addValue(value) {

    if (justCalculated) {
        if (["+", "−", "×", "÷", "^", "%", "!"].includes(value)) {
            currentExpression = formatNumber(lastAnswer);
        } else {
            currentExpression = "";
        }

        justCalculated = false;
    }

    currentExpression += value;
    updateDisplay();
}

// CALCULATE RESULT

function calculateResult() {

    if (!currentExpression) return;

    try {
        let answer = calculate(currentExpression);

        lastAnswer = answer;

        addToHistory(currentExpression, answer);

        expressionDisplay.textContent = currentExpression;
        resultDisplay.textContent = formatNumber(answer);

        currentExpression = formatNumber(answer);
        justCalculated = true;

    } catch {
        resultDisplay.textContent = "Error";
    }
}

// CALCULATION HISTORY

function addToHistory(expression, answer) {

    calculationHistory.unshift({
        expression: expression,
        result: formatNumber(answer)
    });

    if (calculationHistory.length > 20) {
        calculationHistory.pop();
    }

    renderHistory();
}

function renderHistory() {

    historyList.innerHTML = "";

    if (calculationHistory.length === 0) {

        historyList.innerHTML = `
            <div class="empty-history">
                <span>◷</span>
                <p>No calculations yet</p>
                <small>Your history will appear here.</small>
            </div>
        `;

        return;
    }

    calculationHistory.forEach(item => {

        const historyItem = document.createElement("div");
        historyItem.className = "history-item";

        const expression = document.createElement("div");
        expression.className = "history-expression";
        expression.textContent = item.expression;

        const result = document.createElement("div");
        result.className = "history-result";
        result.textContent = "= " + item.result;

        historyItem.appendChild(expression);
        historyItem.appendChild(result);

        historyItem.addEventListener("click", () => {
            currentExpression = item.result;
            lastAnswer = Number(item.result);
            justCalculated = true;
            updateDisplay();
        });

        historyList.appendChild(historyItem);
    });
}

// CLEAR HISTORY

clearHistory.addEventListener("click", () => {
    calculationHistory = [];
    renderHistory();
});

// COPY RESULT

copyBtn.addEventListener("click", async () => {

    const result = resultDisplay.textContent;

    if (!result || result === "Error") return;

    try {
        await navigator.clipboard.writeText(result);

        copyBtn.textContent = "Copied!";

        setTimeout(() => {
            copyBtn.textContent = "Copy ↗";
        }, 1500);

    } catch {
        copyBtn.textContent = "Copy failed";
    }
});

// LIGHT AND DARK MODE

themeToggle.addEventListener("click", function () {

    document.body.classList.toggle("light-mode");

    if (document.body.classList.contains("light-mode")) {
        themeToggle.textContent = "☾";
        themeToggle.title = "Switch to Dark Mode";
    } else {
        themeToggle.textContent = "☼";
        themeToggle.title = "Switch to Light Mode";
    }

});
// KEYBOARD SUPPORT

document.addEventListener("keydown", event => {

    const key = event.key;

    if (key >= "0" && key <= "9") {
        addValue(key);
    }

    else if (key === ".") {
        addValue(".");
    }

    else if (key === "+") {
        addValue("+");
    }

    else if (key === "-") {
        addValue("−");
    }

    else if (key === "*") {
        addValue("×");
    }

    else if (key === "/") {
        event.preventDefault();
        addValue("÷");
    }

    else if (key === "^") {
        addValue("^");
    }

    else if (key === "%") {
        addValue("%");
    }

    else if (key === "!") {
        addValue("!");
    }

    else if (key === "(" || key === ")") {
        addValue(key);
    }

    else if (key === "Enter" || key === "=") {
        event.preventDefault();
        calculateResult();
    }

    else if (key === "Backspace") {
        currentExpression = currentExpression.slice(0, -1);
        justCalculated = false;
        updateDisplay();
    }

    else if (key === "Escape") {
        currentExpression = "";
        justCalculated = false;
        updateDisplay();
    }

});
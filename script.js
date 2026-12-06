// Calculator - Prachi

let current = "0";      // jo abhi screen pe likha hai
let previous = "";      // pehla number
let operator = null;    // + - * / %
let justCalculated = false;

const currEl = document.getElementById("curr");
const prevEl = document.getElementById("prev");
const historyList = document.getElementById("historyList");

// history ko browser mein save karte hain taaki refresh pe na jaye
let history = [];
try {
  history = JSON.parse(localStorage.getItem("calcHistory")) || [];
} catch (e) {
  history = [];
}

function updateScreen() {
  currEl.textContent = current;
  if (operator && previous !== "") {
    prevEl.textContent = previous + " " + operator;
  } else {
    prevEl.textContent = "";
  }
}

function addNumber(n) {
  if (justCalculated) {
    current = "0";
    justCalculated = false;
  }
  if (n === "." && current.includes(".")) return;
  if (current === "0" && n !== ".") {
    current = n;
  } else {
    current += n;
  }
  updateScreen();
}

function chooseOperator(op) {
  // agar pehle se operator hai aur doosra number bhi, to pehle usse solve karo
  if (operator && !justCalculated) {
    calculate();
  }
  previous = current;
  operator = op;
  current = "0";
  justCalculated = false;
  updateScreen();
}

function compute(a, b, op) {
  a = parseFloat(a);
  b = parseFloat(b);
  let result;

  if (op === "+") result = a + b;
  else if (op === "-") result = a - b;
  else if (op === "*") result = a * b;
  else if (op === "/") {
    if (b === 0) return "Error";
    result = a / b;
  }
  else if (op === "%") result = a % b;

  // 0.1 + 0.2 wali problem fix karne ke liye
  return String(Math.round(result * 1000000000) / 1000000000);
}

function calculate() {
  if (!operator) return;
  const result = compute(previous, current, operator);
  addToHistory(previous + " " + operator + " " + current + " = " + result);
  current = result;
  previous = "";
  operator = null;
  justCalculated = true;
  updateScreen();
}

function clearAll() {
  current = "0";
  previous = "";
  operator = null;
  updateScreen();
}

function backspace() {
  if (justCalculated) return;
  current = current.length > 1 ? current.slice(0, -1) : "0";
  updateScreen();
}

function squareRoot() {
  const n = parseFloat(current);
  if (n < 0) {
    current = "Error";
  } else {
    const r = String(Math.round(Math.sqrt(n) * 1000000) / 1000000);
    addToHistory("√" + n + " = " + r);
    current = r;
  }
  justCalculated = true;
  updateScreen();
}

function square() {
  const n = parseFloat(current);
  const r = String(n * n);
  addToHistory(n + "² = " + r);
  current = r;
  justCalculated = true;
  updateScreen();
}

// ---------- history ----------
function addToHistory(text) {
  history.unshift(text);
  if (history.length > 20) history.pop();
  try {
    localStorage.setItem("calcHistory", JSON.stringify(history));
  } catch (e) {}
  showHistory();
}

function showHistory() {
  historyList.innerHTML = "";
  history.forEach(function (item) {
    const li = document.createElement("li");
    li.textContent = item;
    historyList.appendChild(li);
  });
}

document.getElementById("clearHistory").addEventListener("click", function () {
  history = [];
  try {
    localStorage.removeItem("calcHistory");
  } catch (e) {}
  showHistory();
});

// ---------- buttons ----------
document.querySelectorAll(".key").forEach(function (btn) {
  btn.addEventListener("click", function () {
    const num = btn.dataset.num;
    const op = btn.dataset.op;
    const action = btn.dataset.action;

    if (num !== undefined) addNumber(num);
    else if (op !== undefined) chooseOperator(op);
    else if (action === "equal") calculate();
    else if (action === "clear") clearAll();
    else if (action === "back") backspace();
    else if (action === "sqrt") squareRoot();
    else if (action === "square") square();
  });
});

// keyboard support (laptop pe kaam aayega)
document.addEventListener("keydown", function (e) {
  if ((e.key >= "0" && e.key <= "9") || e.key === ".") addNumber(e.key);
  else if (["+", "-", "*", "/", "%"].includes(e.key)) chooseOperator(e.key);
  else if (e.key === "Enter" || e.key === "=") calculate();
  else if (e.key === "Backspace") backspace();
  else if (e.key === "Escape") clearAll();
});

showHistory();
updateScreen();

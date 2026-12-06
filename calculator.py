"""
Python calculator (terminal wala)
Basic + advanced dono hain:
  - basic: + - * / % **
  - advanced: sqrt, sin, cos, tan, log, factorial, pi, e
  - history file mein save hoti hai (history.json)
Run karne ke liye:  python calculator.py
"""

import ast
import json
import math
import operator
import os

HISTORY_FILE = "history.json"

# ---------- BASIC FUNCTIONS ----------
def add(a, b):
    return a + b

def subtract(a, b):
    return a - b

def multiply(a, b):
    return a * b

def divide(a, b):
    if b == 0:
        raise ValueError("Zero se divide nahi kar sakte")
    return a / b


# ---------- ADVANCED PART ----------
# eval() use karna safe nahi hota, isliye ast se khud expression solve kar rahe hain
OPERATORS = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: divide,
    ast.Mod: operator.mod,
    ast.Pow: operator.pow,
    ast.USub: operator.neg,
}

FUNCTIONS = {
    "sqrt": math.sqrt,
    "sin": lambda x: math.sin(math.radians(x)),   # degree mein
    "cos": lambda x: math.cos(math.radians(x)),
    "tan": lambda x: math.tan(math.radians(x)),
    "log": math.log10,
    "ln": math.log,
    "fact": math.factorial,
    "abs": abs,
}

CONSTANTS = {"pi": math.pi, "e": math.e}


def solve(node):
    if isinstance(node, ast.Constant) and isinstance(node.value, (int, float)):
        return node.value

    if isinstance(node, ast.BinOp) and type(node.op) in OPERATORS:
        return OPERATORS[type(node.op)](solve(node.left), solve(node.right))

    if isinstance(node, ast.UnaryOp) and type(node.op) in OPERATORS:
        return OPERATORS[type(node.op)](solve(node.operand))

    if isinstance(node, ast.Name) and node.id in CONSTANTS:
        return CONSTANTS[node.id]

    if isinstance(node, ast.Call) and isinstance(node.func, ast.Name):
        name = node.func.id
        if name in FUNCTIONS and len(node.args) == 1:
            return FUNCTIONS[name](solve(node.args[0]))

    raise ValueError("Ye expression samajh nahi aaya")


def calculate(expression):
    tree = ast.parse(expression.strip(), mode="eval")
    result = solve(tree.body)
    # 5.0 ko 5 dikhane ke liye
    if isinstance(result, float) and result.is_integer():
        result = int(result)
    return round(result, 8) if isinstance(result, float) else result


# ---------- HISTORY ----------
def load_history():
    if not os.path.exists(HISTORY_FILE):
        return []
    try:
        with open(HISTORY_FILE, "r") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return []


def save_history(history):
    with open(HISTORY_FILE, "w") as f:
        json.dump(history[-30:], f, indent=2)   # last 30 hi rakhenge


def show_help():
    print("\nExamples:")
    print("  2 + 3 * 4")
    print("  (10 + 5) / 3")
    print("  sqrt(144)")
    print("  sin(30) + cos(60)")
    print("  fact(5)")
    print("  2 ** 10")
    print("  pi * 5 ** 2")
    print("\nCommands: history, clear, help, quit\n")


def main():
    history = load_history()
    print("=== Python Calculator ===")
    print("'help' likho examples dekhne ke liye\n")

    while True:
        text = input(">> ").strip()

        if text == "":
            continue
        if text.lower() in ("quit", "exit", "q"):
            print("Bye!")
            break
        if text.lower() == "help":
            show_help()
            continue
        if text.lower() == "history":
            if not history:
                print("Abhi history khaali hai")
            for line in history:
                print("  ", line)
            continue
        if text.lower() == "clear":
            history = []
            save_history(history)
            print("History clear ho gayi")
            continue

        try:
            answer = calculate(text)
            print("=", answer)
            history.append(f"{text} = {answer}")
            save_history(history)
        except ZeroDivisionError:
            print("Error: zero se divide nahi hota")
        except (ValueError, SyntaxError, OverflowError, TypeError) as err:
            print("Error:", err if str(err) else "kuch galat likha hai")


if __name__ == "__main__":
    main()

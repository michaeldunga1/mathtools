/**
 * MathTools Scientific Calculator — safe expression engine + UI.
 * Tokenizer + shunting-yard + RPN; never uses dynamic code execution.
 */
(function (root) {
  "use strict";

  const HISTORY_KEY = "mathtools.calculator.history.v1";
  const ANGLE_KEY = "mathtools.calculator.angle.v1";
  const MEMORY_KEY = "mathtools.calculator.memory.v1";
  const HISTORY_CAP = 30;
  const FACT_MAX = 170;

  class CalcError extends Error {
    constructor(message) {
      super(message);
      this.name = "CalcError";
    }
  }

  const CONSTANTS = {
    pi: Math.PI,
    π: Math.PI,
    e: Math.E,
  };

  const FUNCTIONS = {
    sin: (x, ctx) => Math.sin(toRad(x, ctx)),
    cos: (x, ctx) => Math.cos(toRad(x, ctx)),
    tan: (x, ctx) => {
      const r = toRad(x, ctx);
      const c = Math.cos(r);
      if (Math.abs(c) < 1e-15) throw new CalcError("Undefined (tan)");
      return Math.sin(r) / c;
    },
    asin: (x, ctx) => {
      if (x < -1 || x > 1) throw new CalcError("Domain error (asin)");
      return fromRad(Math.asin(x), ctx);
    },
    acos: (x, ctx) => {
      if (x < -1 || x > 1) throw new CalcError("Domain error (acos)");
      return fromRad(Math.acos(x), ctx);
    },
    atan: (x, ctx) => fromRad(Math.atan(x), ctx),
    sinh: (x) => Math.sinh(x),
    cosh: (x) => Math.cosh(x),
    tanh: (x) => Math.tanh(x),
    log: (x) => {
      if (x <= 0) throw new CalcError("Domain error (log)");
      return Math.log10(x);
    },
    ln: (x) => {
      if (x <= 0) throw new CalcError("Domain error (ln)");
      return Math.log(x);
    },
    exp: (x) => Math.exp(x),
    sqrt: (x) => {
      if (x < 0) throw new CalcError("Domain error (√)");
      return Math.sqrt(x);
    },
    cbrt: (x) => Math.cbrt(x),
    abs: (x) => Math.abs(x),
    root: (n, x) => {
      if (n === 0) throw new CalcError("Root index cannot be 0");
      if (x < 0 && n % 2 === 0) throw new CalcError("Domain error (root)");
      if (x < 0) return -Math.pow(-x, 1 / n);
      return Math.pow(x, 1 / n);
    },
  };

  function toRad(x, ctx) {
    return ctx.angleMode === "DEG" ? (x * Math.PI) / 180 : x;
  }

  function fromRad(x, ctx) {
    return ctx.angleMode === "DEG" ? (x * 180) / Math.PI : x;
  }

  function factorial(n) {
    if (!Number.isFinite(n) || n < 0) throw new CalcError("Factorial needs n ≥ 0");
    if (Math.abs(n - Math.round(n)) > 1e-10) throw new CalcError("Factorial needs an integer");
    const k = Math.round(n);
    if (k > FACT_MAX) throw new CalcError("Factorial too large");
    let r = 1;
    for (let i = 2; i <= k; i++) r *= i;
    return r;
  }

  function normalizeInput(input) {
    return String(input)
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/−/g, "-")
      .replace(/π/g, "pi")
      .replace(/√/g, "sqrt")
      .replace(/\u00b2/g, "^2")
      .replace(/\s+/g, "");
  }

  /**
   * @typedef {{ type: string, value?: string|number, name?: string }} Token
   */

  /** @param {string} input @returns {Token[]} */
  function tokenize(input) {
    const s = normalizeInput(input);
    /** @type {Token[]} */
    const tokens = [];
    let i = 0;

    function prevSignificant() {
      for (let j = tokens.length - 1; j >= 0; j--) {
        if (tokens[j].type !== "unary") return tokens[j];
      }
      return null;
    }

    function isUnaryContext() {
      const prev = prevSignificant();
      if (!prev) return true;
      return (
        prev.type === "op" ||
        prev.type === "lparen" ||
        prev.type === "comma" ||
        (prev.type === "op" && prev.value === "^")
      );
    }

    while (i < s.length) {
      const ch = s[i];

      if (/[0-9.]/.test(ch)) {
        let start = i;
        let seenDot = false;
        let seenDigit = false;
        while (
          i < s.length &&
          (/[0-9]/.test(s[i]) || (s[i] === "." && !seenDot))
        ) {
          if (s[i] === ".") seenDot = true;
          else seenDigit = true;
          i++;
        }
        if (i < s.length && (s[i] === "e" || s[i] === "E")) {
          i++;
          if (i < s.length && (s[i] === "+" || s[i] === "-")) i++;
          if (i >= s.length || !/[0-9]/.test(s[i])) {
            throw new CalcError("Incomplete scientific notation");
          }
          while (i < s.length && /[0-9]/.test(s[i])) i++;
        }
        const raw = s.slice(start, i);
        if (!seenDigit || raw === "." || Number.isNaN(Number(raw))) {
          throw new CalcError("Invalid number");
        }
        if ((raw.match(/\./g) || []).length > 1) throw new CalcError("Invalid number");
        tokens.push({ type: "number", value: Number(raw) });
        continue;
      }

      if (/[a-zA-Z]/.test(ch)) {
        let start = i;
        i++;
        while (i < s.length && /[a-zA-Z0-9]/.test(s[i])) i++;
        const name = s.slice(start, i).toLowerCase();
        if (name === "ans") {
          tokens.push({ type: "ans" });
        } else if (Object.prototype.hasOwnProperty.call(CONSTANTS, name)) {
          tokens.push({ type: "number", value: CONSTANTS[name] });
        } else if (Object.prototype.hasOwnProperty.call(FUNCTIONS, name)) {
          tokens.push({ type: "func", name });
        } else {
          throw new CalcError(`Unknown identifier: ${name}`);
        }
        continue;
      }

      if (ch === "(") {
        tokens.push({ type: "lparen" });
        i++;
        continue;
      }
      if (ch === ")") {
        tokens.push({ type: "rparen" });
        i++;
        continue;
      }
      if (ch === ",") {
        tokens.push({ type: "comma" });
        i++;
        continue;
      }
      if (ch === "!") {
        tokens.push({ type: "postfix", value: "!" });
        i++;
        continue;
      }
      if (ch === "%") {
        tokens.push({ type: "postfix", value: "%" });
        i++;
        continue;
      }

      if (ch === "+" || ch === "-" || ch === "*" || ch === "/" || ch === "^") {
        if (ch === "-" && isUnaryContext()) {
          tokens.push({ type: "unary", value: "neg" });
        } else if (ch === "+" && isUnaryContext()) {
          /* unary plus — skip */
        } else {
          tokens.push({ type: "op", value: ch });
        }
        i++;
        continue;
      }

      throw new CalcError(`Unexpected character: ${ch}`);
    }

    return tokens;
  }

  const PREC = {
    "+": 1,
    "-": 1,
    "*": 2,
    "/": 2,
    "^": 3,
    neg: 4,
  };

  const RIGHT_ASSOC = { "^": true, neg: true };

  /** @param {Token[]} tokens */
  function toRpn(tokens) {
    /** @type {Token[]} */
    const output = [];
    /** @type {Token[]} */
    const stack = [];

    for (let i = 0; i < tokens.length; i++) {
      const t = tokens[i];

      if (t.type === "number" || t.type === "ans") {
        output.push(t);
        continue;
      }

      if (t.type === "func") {
        stack.push(t);
        continue;
      }

      if (t.type === "comma") {
        while (stack.length && stack[stack.length - 1].type !== "lparen") {
          output.push(stack.pop());
        }
        if (!stack.length) throw new CalcError("Misplaced comma");
        continue;
      }

      if (t.type === "unary") {
        stack.push(t);
        continue;
      }

      if (t.type === "op") {
        while (stack.length) {
          const top = stack[stack.length - 1];
          if (top.type !== "op" && top.type !== "unary") break;
          const topVal = top.value;
          const o1 = t.value;
          const p1 = PREC[o1];
          const p2 = PREC[topVal];
          if (p2 > p1 || (p2 === p1 && !RIGHT_ASSOC[o1])) {
            output.push(stack.pop());
          } else break;
        }
        stack.push(t);
        continue;
      }

      if (t.type === "postfix") {
        output.push(t);
        continue;
      }

      if (t.type === "lparen") {
        stack.push(t);
        continue;
      }

      if (t.type === "rparen") {
        while (stack.length && stack[stack.length - 1].type !== "lparen") {
          output.push(stack.pop());
        }
        if (!stack.length) throw new CalcError("Mismatched parentheses");
        stack.pop();
        if (stack.length && stack[stack.length - 1].type === "func") {
          output.push(stack.pop());
        }
        continue;
      }

      throw new CalcError("Invalid expression");
    }

    while (stack.length) {
      const top = stack.pop();
      if (top.type === "lparen" || top.type === "rparen") {
        throw new CalcError("Mismatched parentheses");
      }
      output.push(top);
    }

    return output;
  }

  /** @param {Token[]} rpn @param {{ angleMode: string, ans: number }} ctx */
  function evalRpn(rpn, ctx) {
    /** @type {number[]} */
    const stack = [];

    for (const t of rpn) {
      if (t.type === "number") {
        stack.push(/** @type {number} */ (t.value));
        continue;
      }
      if (t.type === "ans") {
        stack.push(ctx.ans);
        continue;
      }
      if (t.type === "unary" && t.value === "neg") {
        if (stack.length < 1) throw new CalcError("Incomplete expression");
        stack.push(-stack.pop());
        continue;
      }
      if (t.type === "postfix") {
        if (stack.length < 1) throw new CalcError("Incomplete expression");
        const a = stack.pop();
        if (t.value === "!") stack.push(factorial(a));
        else if (t.value === "%") stack.push(a / 100);
        else throw new CalcError("Unknown operator");
        continue;
      }
      if (t.type === "op") {
        if (stack.length < 2) throw new CalcError("Incomplete expression");
        const b = stack.pop();
        const a = stack.pop();
        let r;
        switch (t.value) {
          case "+":
            r = a + b;
            break;
          case "-":
            r = a - b;
            break;
          case "*":
            r = a * b;
            break;
          case "/":
            if (b === 0) throw new CalcError("Division by zero");
            r = a / b;
            break;
          case "^":
            if (a === 0 && b < 0) throw new CalcError("Division by zero");
            if (a < 0 && Math.abs(b - Math.round(b)) > 1e-12) {
              throw new CalcError("Domain error (power)");
            }
            r = Math.pow(a, b);
            break;
          default:
            throw new CalcError("Unknown operator");
        }
        stack.push(r);
        continue;
      }
      if (t.type === "func") {
        const fn = FUNCTIONS[t.name];
        if (!fn) throw new CalcError(`Unknown function: ${t.name}`);
        const arity = t.name === "root" ? 2 : 1;
        if (stack.length < arity) throw new CalcError("Incomplete expression");
        if (arity === 2) {
          const x = stack.pop();
          const n = stack.pop();
          stack.push(fn(n, x, ctx));
        } else {
          stack.push(fn(stack.pop(), ctx));
        }
        continue;
      }
      throw new CalcError("Invalid expression");
    }

    if (stack.length !== 1) throw new CalcError("Incomplete expression");
    const result = stack[0];
    if (!Number.isFinite(result)) throw new CalcError("Result out of range");
    return result;
  }

  /**
   * @param {string} expression
   * @param {{ angleMode?: string, ans?: number }} [options]
   */
  function evaluate(expression, options) {
    const ctx = {
      angleMode: options && options.angleMode === "RAD" ? "RAD" : "DEG",
      ans: options && Number.isFinite(options.ans) ? options.ans : 0,
    };
    const trimmed = String(expression || "").trim();
    if (!trimmed) throw new CalcError("Enter an expression");
    const tokens = tokenize(trimmed);
    if (!tokens.length) throw new CalcError("Enter an expression");
    const rpn = toRpn(tokens);
    return evalRpn(rpn, ctx);
  }

  function formatResult(n) {
    if (!Number.isFinite(n)) return "Error";
    if (Object.is(n, -0)) n = 0;
    const abs = Math.abs(n);
    if (abs !== 0 && (abs >= 1e12 || abs < 1e-9)) {
      return trimSci(n.toExponential(10));
    }
    let s = n.toPrecision(12);
    if (s.includes("e") || s.includes("E")) return trimSci(s);
    if (s.includes(".")) {
      s = s.replace(/(\.\d*?)0+$/, "$1").replace(/\.$/, "");
    }
    return s;
  }

  function trimSci(s) {
    return s
      .replace(/(\.\d*?)0+(e)/i, "$1$2")
      .replace(/\.e/i, "e")
      .replace(/e\+/i, "e");
  }

  const engine = {
    evaluate,
    formatResult,
    tokenize,
    CalcError,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = engine;
  }
  root.MathToolsCalc = engine;

  /* ─── UI (browser only) ─── */
  if (typeof document === "undefined") return;

  const els = {
    expression: document.getElementById("calc-expression"),
    result: document.getElementById("calc-result"),
    angleBadge: document.getElementById("angle-badge"),
    memoryBadge: document.getElementById("memory-badge"),
    angleToggle: document.getElementById("angle-toggle"),
    secondToggle: document.getElementById("second-toggle"),
    keypad: document.getElementById("calc-keypad"),
    historyList: document.getElementById("history-list"),
    historyEmpty: document.getElementById("history-empty"),
    clearHistory: document.getElementById("clear-history"),
    errorLive: document.getElementById("calc-error"),
  };

  if (!els.keypad || !els.result) return;

  /** @type {{ expression: string, result: string, ans: number, angleMode: 'DEG'|'RAD', second: boolean, memory: number, justEvaluated: boolean, error: string|null, history: {expr: string, result: string, value: number}[] }} */
  const state = {
    expression: "",
    result: "0",
    ans: 0,
    angleMode: loadAngleMode(),
    second: false,
    memory: loadMemory(),
    justEvaluated: false,
    error: null,
    history: loadHistory(),
  };

  function loadAngleMode() {
    try {
      const v = localStorage.getItem(ANGLE_KEY);
      return v === "RAD" ? "RAD" : "DEG";
    } catch {
      return "DEG";
    }
  }

  function saveAngleMode() {
    try {
      localStorage.setItem(ANGLE_KEY, state.angleMode);
    } catch {
      /* ignore */
    }
  }

  function loadMemory() {
    try {
      const v = Number(localStorage.getItem(MEMORY_KEY));
      return Number.isFinite(v) ? v : 0;
    } catch {
      return 0;
    }
  }

  function saveMemory() {
    try {
      localStorage.setItem(MEMORY_KEY, String(state.memory));
    } catch {
      /* ignore */
    }
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(
          (h) =>
            h &&
            typeof h.expr === "string" &&
            typeof h.result === "string" &&
            Number.isFinite(h.value)
        )
        .slice(0, HISTORY_CAP);
    } catch {
      return [];
    }
  }

  function saveHistory() {
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(state.history.slice(0, HISTORY_CAP)));
    } catch {
      /* ignore */
    }
  }

  function setError(message) {
    state.error = message;
    if (els.errorLive) {
      els.errorLive.textContent = message || "";
      els.errorLive.hidden = !message;
    }
    els.result.classList.toggle("is-error", Boolean(message));
  }

  function clearError() {
    setError(null);
  }

  function updateReadout() {
    els.expression.textContent = state.expression || "\u00a0";
    els.result.textContent = state.error || state.result;
    els.angleBadge.textContent = state.angleMode;
    els.angleToggle.setAttribute("aria-pressed", state.angleMode === "RAD" ? "true" : "false");
    els.angleToggle.textContent = state.angleMode;
    els.secondToggle.setAttribute("aria-pressed", state.second ? "true" : "false");
    els.secondToggle.classList.toggle("is-active", state.second);
    document.body.classList.toggle("calc-second", state.second);
    const hasMem = state.memory !== 0;
    els.memoryBadge.hidden = !hasMem;
    els.memoryBadge.textContent = hasMem ? "M" : "";
  }

  function flashResult() {
    els.result.classList.remove("is-ticking");
    void els.result.offsetWidth;
    els.result.classList.add("is-ticking");
  }

  function renderHistory() {
    const list = els.historyList;
    list.innerHTML = "";
    const empty = state.history.length === 0;
    if (els.historyEmpty) els.historyEmpty.hidden = !empty;
    if (els.clearHistory) els.clearHistory.disabled = empty;

    state.history.forEach((item, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "history-item";
      btn.setAttribute("data-index", String(index));
      btn.innerHTML =
        `<span class="history-expr">${escapeHtml(item.expr)}</span>` +
        `<span class="history-result">${escapeHtml(item.result)}</span>`;
      btn.addEventListener("click", () => reuseHistory(index));
      list.appendChild(btn);
    });
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function reuseHistory(index) {
    const item = state.history[index];
    if (!item) return;
    clearError();
    state.expression = formatResult(item.value);
    state.result = item.result;
    state.ans = item.value;
    state.justEvaluated = true;
    updateReadout();
  }

  function pushHistory(expr, value) {
    const formatted = formatResult(value);
    state.history.unshift({ expr, result: formatted, value });
    if (state.history.length > HISTORY_CAP) state.history.length = HISTORY_CAP;
    saveHistory();
    renderHistory();
  }

  function currentValueForMemory() {
    if (state.error) return null;
    if (state.justEvaluated || !state.expression) {
      return state.ans;
    }
    try {
      return evaluate(state.expression, { angleMode: state.angleMode, ans: state.ans });
    } catch {
      return Number(state.result);
    }
  }

  function endsWithMantissa(expr) {
    return /(?:^|[+\-×÷^(,])(?:\d+\.?\d*|\.\d+)$/.test(expr) || /^(?:\d+\.?\d*|\.\d+)$/.test(expr);
  }

  function insertExp() {
    clearError();
    if (state.justEvaluated) {
      state.expression = formatResult(state.ans);
      state.justEvaluated = false;
    }
    const expr = state.expression;
    if (!expr) {
      setError("Enter a number before EXP");
      state.result = "Enter a number before EXP";
      updateReadout();
      return;
    }
    if (/[eE]$/.test(expr)) {
      updateReadout();
      return;
    }
    if (/(?:\d+\.?\d*|\.\d+)[eE][+\-]?\d+$/.test(expr)) {
      setError("Exponent already entered");
      state.result = "Exponent already entered";
      updateReadout();
      return;
    }
    if (!endsWithMantissa(expr)) {
      setError("Enter a number before EXP");
      state.result = "Enter a number before EXP";
      updateReadout();
      return;
    }
    state.expression += "E";
    state.result = state.expression;
    updateReadout();
  }

  function appendToken(token) {
    clearError();
    if (state.justEvaluated) {
      if (/^[0-9.]/.test(token) || token === "π" || token === "e" || token === "Ans") {
        state.expression = "";
      } else if (
        token === "+" ||
        token === "−" ||
        token === "×" ||
        token === "÷" ||
        token === "^" ||
        token === "!" ||
        token === "%"
      ) {
        state.expression = formatResult(state.ans);
      } else if (token.endsWith("(") || token === "√(" || token === "root(") {
        state.expression = "";
      }
      state.justEvaluated = false;
    }
    state.expression += token;
    state.result = state.expression || "0";
    updateReadout();
  }

  function backspace() {
    clearError();
    if (state.justEvaluated) {
      state.expression = "";
      state.result = "0";
      state.justEvaluated = false;
      updateReadout();
      return;
    }
    if (!state.expression) return;

    const fnEnds = [
      "asin(",
      "acos(",
      "atan(",
      "sinh(",
      "cosh(",
      "tanh(",
      "sin(",
      "cos(",
      "tan(",
      "log(",
      "ln(",
      "exp(",
      "sqrt(",
      "abs(",
      "root(",
      "Ans",
    ];
    for (const fn of fnEnds) {
      if (state.expression.endsWith(fn)) {
        state.expression = state.expression.slice(0, -fn.length);
        state.result = state.expression || "0";
        updateReadout();
        return;
      }
    }
    state.expression = state.expression.slice(0, -1);
    state.result = state.expression || "0";
    updateReadout();
  }

  function clearAll() {
    clearError();
    state.expression = "";
    state.result = "0";
    state.justEvaluated = false;
    updateReadout();
  }

  function toggleSign() {
    clearError();
    if (state.justEvaluated) {
      state.ans = -state.ans;
      state.expression = formatResult(state.ans);
      state.result = state.expression;
      state.justEvaluated = true;
      updateReadout();
      return;
    }
    if (!state.expression) {
      state.expression = "−";
      state.result = state.expression;
      updateReadout();
      return;
    }
    const m = state.expression.match(/^(.*?)([0-9.]+(?:[eE][+\-]?[0-9]+)?|π|e|Ans)$/);
    if (m) {
      const head = m[1];
      const num = m[2];
      if (head.endsWith("−") && (head.length === 1 || /[+\-×÷^(,]$/.test(head.slice(0, -1)) || head.slice(0, -1) === "")) {
        state.expression = head.slice(0, -1) + num;
      } else if (/[+\-×÷^(,]$/.test(head) || head === "") {
        state.expression = head + "−" + num;
      } else {
        state.expression = "−(" + state.expression + ")";
      }
    } else {
      state.expression = "−(" + state.expression + ")";
    }
    state.result = state.expression;
    updateReadout();
  }

  function equals() {
    const expr = state.expression.trim();
    if (!expr) return;
    try {
      const value = evaluate(expr, { angleMode: state.angleMode, ans: state.ans });
      const formatted = formatResult(value);
      pushHistory(expr, value);
      state.ans = value;
      state.result = formatted;
      state.expression = formatted;
      state.justEvaluated = true;
      clearError();
      flashResult();
      updateReadout();
    } catch (err) {
      const msg = err instanceof CalcError ? err.message : "Invalid expression";
      setError(msg);
      state.result = msg;
      updateReadout();
    }
  }

  function handleAction(action) {
    switch (action) {
      case "clear":
        clearAll();
        break;
      case "backspace":
        backspace();
        break;
      case "equals":
        equals();
        break;
      case "sign":
        toggleSign();
        break;
      case "angle":
        state.angleMode = state.angleMode === "DEG" ? "RAD" : "DEG";
        saveAngleMode();
        updateReadout();
        break;
      case "second":
        state.second = !state.second;
        updateReadout();
        break;
      case "mc":
        state.memory = 0;
        saveMemory();
        updateReadout();
        break;
      case "mr":
        appendToken(formatResult(state.memory));
        break;
      case "mplus": {
        const v = currentValueForMemory();
        if (v == null || !Number.isFinite(v)) {
          setError("Nothing to store");
          updateReadout();
          return;
        }
        state.memory += v;
        saveMemory();
        updateReadout();
        break;
      }
      case "mminus": {
        const v = currentValueForMemory();
        if (v == null || !Number.isFinite(v)) {
          setError("Nothing to store");
          updateReadout();
          return;
        }
        state.memory -= v;
        saveMemory();
        updateReadout();
        break;
      }
      case "square":
        appendToken("^2");
        break;
      case "pow":
        appendToken("^");
        break;
      case "tenx":
        appendToken("10^");
        break;
      case "exp":
        appendToken("exp(");
        break;
      case "sqrt":
        appendToken("sqrt(");
        break;
      case "cbrt":
        appendToken("cbrt(");
        break;
      case "recip":
        if (state.justEvaluated) {
          state.expression = "1/(" + formatResult(state.ans) + ")";
          state.justEvaluated = false;
          state.result = state.expression;
          clearError();
          updateReadout();
        } else if (state.expression) {
          state.expression = "1/(" + state.expression + ")";
          state.result = state.expression;
          clearError();
          updateReadout();
        } else {
          appendToken("1/(");
        }
        break;
      case "fact":
        appendToken("!");
        break;
      case "percent":
        appendToken("%");
        break;
      case "pi":
        appendToken("π");
        break;
      case "econst":
        appendToken("e");
        break;
      case "ans":
        appendToken("Ans");
        break;
      case "ee":
        insertExp();
        break;
      case "abs":
        appendToken("abs(");
        break;
      case "root":
        appendToken("root(");
        break;
      default:
        break;
    }
  }

  function onKeyClick(e) {
    const btn = e.target.closest("button[data-insert], button[data-action]");
    if (!btn || !els.keypad.contains(btn)) return;

    if (state.second) {
      const altAction = btn.getAttribute("data-action-2nd");
      if (altAction) {
        handleAction(altAction);
        return;
      }
      const altInsert = btn.getAttribute("data-insert-2nd");
      if (altInsert != null && altInsert !== "") {
        appendToken(altInsert);
        return;
      }
    }

    if (btn.hasAttribute("data-action")) {
      handleAction(btn.getAttribute("data-action"));
      return;
    }

    const insert = btn.getAttribute("data-insert") || "";
    if (insert) appendToken(insert);
  }

  function onKeydown(e) {
    const tag = (e.target && e.target.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    const key = e.key;

    if (key >= "0" && key <= "9") {
      e.preventDefault();
      appendToken(key);
      return;
    }

    const map = {
      ".": ".",
      "+": "+",
      "-": "−",
      "*": "×",
      "/": "÷",
      "^": "^",
      "(": "(",
      ")": ")",
      "%": "%",
      "!": "!",
    };

    if (map[key]) {
      e.preventDefault();
      appendToken(map[key]);
      return;
    }

    if (key === "Enter" || key === "=") {
      e.preventDefault();
      equals();
      return;
    }
    if (key === "Backspace") {
      e.preventDefault();
      backspace();
      return;
    }
    if (key === "Escape") {
      e.preventDefault();
      clearAll();
      return;
    }
  }

  els.keypad.addEventListener("click", onKeyClick);
  document.addEventListener("keydown", onKeydown);

  if (els.angleToggle) {
    els.angleToggle.addEventListener("click", () => handleAction("angle"));
  }
  if (els.secondToggle) {
    els.secondToggle.addEventListener("click", () => handleAction("second"));
  }
  if (els.clearHistory) {
    els.clearHistory.addEventListener("click", () => {
      state.history = [];
      saveHistory();
      renderHistory();
    });
  }

  updateReadout();
  renderHistory();
  document.body.classList.add("is-ready");
})(typeof window !== "undefined" ? window : globalThis);

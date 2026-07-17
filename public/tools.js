/**
 * MathTools Hub — tool definitions, safe math helpers, and UI renderer.
 * No eval / Function. Works in browser and under Node for tests.
 */
(function (root) {
  "use strict";

  const STORAGE_KEY = "mathtools.hub.filters.v1";
  const FACT_MAX = 170;

  class ToolError extends Error {
    constructor(message) {
      super(message);
      this.name = "ToolError";
    }
  }

  /* ── Formatting & parsing ── */

  function trimSci(s) {
    return s
      .replace(/(\.\d*?)0+(e)/i, "$1$2")
      .replace(/\.e/i, "e")
      .replace(/e\+/i, "e");
  }

  function formatNumber(n) {
    if (!Number.isFinite(n)) return "—";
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

  function parseNumber(raw, label) {
    if (raw == null || String(raw).trim() === "") {
      throw new ToolError(`${label || "Value"} is required`);
    }
    const s = String(raw).trim().replace(/,/g, "");
    const n = Number(s);
    if (!Number.isFinite(n)) {
      throw new ToolError(`Enter a valid number for ${label || "value"}`);
    }
    return n;
  }

  function parseOptionalNumber(raw, label) {
    if (raw == null || String(raw).trim() === "") return null;
    return parseNumber(raw, label);
  }

  function parseNumberList(raw, label) {
    if (raw == null || String(raw).trim() === "") {
      throw new ToolError(`${label || "List"} is required`);
    }
    const parts = String(raw)
      .trim()
      .split(/[\s,;]+/)
      .filter(Boolean);
    if (!parts.length) throw new ToolError(`${label || "List"} is required`);
    return parts.map((p, i) => parseNumber(p, `${label || "Item"} ${i + 1}`));
  }

  function parseInteger(raw, label, opts) {
    const n = parseNumber(raw, label);
    if (!Number.isInteger(n)) {
      throw new ToolError(`${label || "Value"} must be an integer`);
    }
    if (opts && opts.min != null && n < opts.min) {
      throw new ToolError(`${label || "Value"} must be ≥ ${opts.min}`);
    }
    if (opts && opts.max != null && n > opts.max) {
      throw new ToolError(`${label || "Value"} must be ≤ ${opts.max}`);
    }
    return n;
  }

  function parseFraction(raw, label) {
    if (raw == null || String(raw).trim() === "") {
      throw new ToolError(`${label || "Fraction"} is required`);
    }
    const s = String(raw).trim().replace(/\s+/g, "");
    const m = s.match(/^(-?\d+)(?:\/(-?\d+))?$/);
    if (!m) throw new ToolError(`Enter ${label || "a fraction"} like 3/4 or 5`);
    const num = Number(m[1]);
    const den = m[2] == null ? 1 : Number(m[2]);
    if (!Number.isFinite(num) || !Number.isFinite(den)) {
      throw new ToolError(`Invalid ${label || "fraction"}`);
    }
    if (den === 0) throw new ToolError("Denominator cannot be 0");
    return { num, den };
  }

  function gcd2(a, b) {
    a = Math.abs(Math.trunc(a));
    b = Math.abs(Math.trunc(b));
    while (b) {
      const t = b;
      b = a % b;
      a = t;
    }
    return a;
  }

  function lcm2(a, b) {
    a = Math.abs(Math.trunc(a));
    b = Math.abs(Math.trunc(b));
    if (a === 0 || b === 0) return 0;
    return Math.abs(a / gcd2(a, b) * b);
  }

  function simplifyFraction(num, den) {
    if (den === 0) throw new ToolError("Denominator cannot be 0");
    if (num === 0) return { num: 0, den: 1 };
    const sign = num * den < 0 ? -1 : 1;
    num = Math.abs(num);
    den = Math.abs(den);
    const g = gcd2(num, den);
    return { num: sign * (num / g), den: den / g };
  }

  function formatFraction(f) {
    if (f.den === 1) return String(f.num);
    return `${f.num}/${f.den}`;
  }

  function factorial(n) {
    if (!Number.isInteger(n) || n < 0) {
      throw new ToolError("Factorial needs a non-negative integer");
    }
    if (n > FACT_MAX) throw new ToolError(`Factorial limited to n ≤ ${FACT_MAX}`);
    let r = 1;
    for (let i = 2; i <= n; i++) r *= i;
    return r;
  }

  function permutations(n, r) {
    if (r < 0 || n < 0 || !Number.isInteger(n) || !Number.isInteger(r)) {
      throw new ToolError("n and r must be non-negative integers");
    }
    if (r > n) throw new ToolError("r cannot exceed n");
    let out = 1;
    for (let i = 0; i < r; i++) out *= n - i;
    return out;
  }

  function combinations(n, r) {
    if (r < 0 || n < 0 || !Number.isInteger(n) || !Number.isInteger(r)) {
      throw new ToolError("n and r must be non-negative integers");
    }
    if (r > n) throw new ToolError("r cannot exceed n");
    r = Math.min(r, n - r);
    let out = 1;
    for (let i = 1; i <= r; i++) {
      out = (out * (n - r + i)) / i;
    }
    return out;
  }

  function mean(arr) {
    return arr.reduce((a, b) => a + b, 0) / arr.length;
  }

  function median(arr) {
    const s = [...arr].sort((a, b) => a - b);
    const m = Math.floor(s.length / 2);
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }

  function mode(arr) {
    const freq = new Map();
    let best = 0;
    for (const v of arr) {
      const c = (freq.get(v) || 0) + 1;
      freq.set(v, c);
      if (c > best) best = c;
    }
    if (best <= 1) return [];
    return [...freq.entries()]
      .filter(([, c]) => c === best)
      .map(([v]) => v)
      .sort((a, b) => a - b);
  }

  function variance(arr, sample) {
    if (arr.length < (sample ? 2 : 1)) {
      throw new ToolError(sample ? "Need at least 2 values" : "Need at least 1 value");
    }
    const m = mean(arr);
    const sum = arr.reduce((a, x) => a + (x - m) ** 2, 0);
    return sum / (sample ? arr.length - 1 : arr.length);
  }

  function primeFactors(n) {
    n = Math.trunc(n);
    if (n === 0) throw new ToolError("Cannot factorize 0");
    const sign = n < 0 ? -1 : 1;
    n = Math.abs(n);
    if (n === 1) return { sign, factors: [[1, 1]] };
    const factors = [];
    let d = 2;
    while (d * d <= n) {
      let e = 0;
      while (n % d === 0) {
        n /= d;
        e += 1;
      }
      if (e) factors.push([d, e]);
      d += d === 2 ? 1 : 2;
    }
    if (n > 1) factors.push([n, 1]);
    return { sign, factors };
  }

  function formatPrimeFactors(pf) {
    const parts = pf.factors.map(([p, e]) => (e === 1 ? String(p) : `${p}^${e}`));
    const body = parts.join(" × ");
    return pf.sign < 0 ? `−(${body})` : body;
  }

  function ok(result, details, data) {
    return {
      ok: true,
      result: typeof result === "number" ? formatNumber(result) : String(result),
      details: details || "",
      data: data || null,
    };
  }

  function fail(message) {
    return { ok: false, error: message, result: "", details: "", data: null };
  }

  /* ── Tool definitions ── */

  const TOOLS = [
    /* Algebra */
    {
      id: "quadratic",
      category: "Algebra",
      name: "Quadratic equation",
      description: "Solve ax² + bx + c = 0",
      formula: "x = (−b ± √(b² − 4ac)) / (2a)",
      inputs: [
        { id: "a", label: "a", placeholder: "1" },
        { id: "b", label: "b", placeholder: "−3" },
        { id: "c", label: "c", placeholder: "2" },
      ],
      examples: [{ a: "1", b: "-3", c: "2" }],
      calculate(v) {
        const a = parseNumber(v.a, "a");
        const b = parseNumber(v.b, "b");
        const c = parseNumber(v.c, "c");
        if (a === 0) throw new ToolError("a cannot be 0 (not quadratic)");
        const disc = b * b - 4 * a * c;
        if (disc < 0) {
          const re = -b / (2 * a);
          const im = Math.sqrt(-disc) / (2 * a);
          return ok(
            `${formatNumber(re)} ± ${formatNumber(im)}i`,
            `Discriminant = ${formatNumber(disc)} (complex roots)`,
            { discriminant: disc, complex: true }
          );
        }
        const s = Math.sqrt(disc);
        const x1 = (-b + s) / (2 * a);
        const x2 = (-b - s) / (2 * a);
        const primary =
          disc === 0
            ? formatNumber(x1)
            : `${formatNumber(x1)} and ${formatNumber(x2)}`;
        return ok(primary, `Discriminant = ${formatNumber(disc)}`, {
          discriminant: disc,
          roots: disc === 0 ? [x1] : [x1, x2],
        });
      },
    },
    {
      id: "linear",
      category: "Algebra",
      name: "Linear equation",
      description: "Solve ax + b = c for x",
      formula: "x = (c − b) / a",
      inputs: [
        { id: "a", label: "a", placeholder: "2" },
        { id: "b", label: "b", placeholder: "3" },
        { id: "c", label: "c", placeholder: "11" },
      ],
      calculate(v) {
        const a = parseNumber(v.a, "a");
        const b = parseNumber(v.b, "b");
        const c = parseNumber(v.c, "c");
        if (a === 0) throw new ToolError("a cannot be 0 (division by zero)");
        const x = (c - b) / a;
        return ok(x, `${formatNumber(a)}x + ${formatNumber(b)} = ${formatNumber(c)}`, { x });
      },
    },
    {
      id: "slope",
      category: "Algebra",
      name: "Slope",
      description: "Slope between two points",
      formula: "m = (y₂ − y₁) / (x₂ − x₁)",
      inputs: [
        { id: "x1", label: "x₁", placeholder: "0" },
        { id: "y1", label: "y₁", placeholder: "0" },
        { id: "x2", label: "x₂", placeholder: "4" },
        { id: "y2", label: "y₂", placeholder: "6" },
      ],
      calculate(v) {
        const x1 = parseNumber(v.x1, "x₁");
        const y1 = parseNumber(v.y1, "y₁");
        const x2 = parseNumber(v.x2, "x₂");
        const y2 = parseNumber(v.y2, "y₂");
        if (x2 === x1) throw new ToolError("Vertical line (undefined slope)");
        const m = (y2 - y1) / (x2 - x1);
        return ok(m, null, { slope: m });
      },
    },
    {
      id: "line-equation",
      category: "Algebra",
      name: "Line from two points",
      description: "Point-slope / slope-intercept form",
      formula: "y − y₁ = m(x − x₁)",
      inputs: [
        { id: "x1", label: "x₁", placeholder: "1" },
        { id: "y1", label: "y₁", placeholder: "2" },
        { id: "x2", label: "x₂", placeholder: "3" },
        { id: "y2", label: "y₂", placeholder: "6" },
      ],
      calculate(v) {
        const x1 = parseNumber(v.x1, "x₁");
        const y1 = parseNumber(v.y1, "y₁");
        const x2 = parseNumber(v.x2, "x₂");
        const y2 = parseNumber(v.y2, "y₂");
        if (x2 === x1) {
          return ok(`x = ${formatNumber(x1)}`, "Vertical line", { vertical: true, x: x1 });
        }
        const m = (y2 - y1) / (x2 - x1);
        const b = y1 - m * x1;
        const eq = `y = ${formatNumber(m)}x ${b >= 0 ? "+" : "−"} ${formatNumber(Math.abs(b))}`;
        return ok(eq, `Slope m = ${formatNumber(m)}`, { m, b });
      },
    },
    {
      id: "distance",
      category: "Algebra",
      name: "Distance",
      description: "Distance between two points",
      formula: "d = √((x₂−x₁)² + (y₂−y₁)²)",
      inputs: [
        { id: "x1", label: "x₁", placeholder: "0" },
        { id: "y1", label: "y₁", placeholder: "0" },
        { id: "x2", label: "x₂", placeholder: "3" },
        { id: "y2", label: "y₂", placeholder: "4" },
      ],
      calculate(v) {
        const x1 = parseNumber(v.x1, "x₁");
        const y1 = parseNumber(v.y1, "y₁");
        const x2 = parseNumber(v.x2, "x₂");
        const y2 = parseNumber(v.y2, "y₂");
        const d = Math.hypot(x2 - x1, y2 - y1);
        return ok(d, null, { distance: d });
      },
    },
    {
      id: "midpoint",
      category: "Algebra",
      name: "Midpoint",
      description: "Midpoint between two points",
      formula: "M = ((x₁+x₂)/2, (y₁+y₂)/2)",
      inputs: [
        { id: "x1", label: "x₁", placeholder: "0" },
        { id: "y1", label: "y₁", placeholder: "0" },
        { id: "x2", label: "x₂", placeholder: "4" },
        { id: "y2", label: "y₂", placeholder: "6" },
      ],
      calculate(v) {
        const x1 = parseNumber(v.x1, "x₁");
        const y1 = parseNumber(v.y1, "y₁");
        const x2 = parseNumber(v.x2, "x₂");
        const y2 = parseNumber(v.y2, "y₂");
        const mx = (x1 + x2) / 2;
        const my = (y1 + y2) / 2;
        return ok(`(${formatNumber(mx)}, ${formatNumber(my)})`, null, { x: mx, y: my });
      },
    },
    {
      id: "exponent",
      category: "Algebra",
      name: "Exponent",
      description: "Compute base^exponent",
      formula: "aᵇ",
      inputs: [
        { id: "base", label: "Base", placeholder: "2" },
        { id: "exp", label: "Exponent", placeholder: "10" },
      ],
      calculate(v) {
        const base = parseNumber(v.base, "Base");
        const exp = parseNumber(v.exp, "Exponent");
        const r = Math.pow(base, exp);
        if (!Number.isFinite(r)) throw new ToolError("Result is not finite");
        return ok(r, `${formatNumber(base)}^${formatNumber(exp)}`, { value: r });
      },
    },
    {
      id: "logarithm",
      category: "Algebra",
      name: "Logarithm",
      description: "Log with custom base",
      formula: "log_b(x) = ln(x) / ln(b)",
      inputs: [
        { id: "x", label: "x", placeholder: "1000" },
        { id: "base", label: "Base", placeholder: "10" },
      ],
      calculate(v) {
        const x = parseNumber(v.x, "x");
        const base = parseNumber(v.base, "Base");
        if (x <= 0) throw new ToolError("x must be positive");
        if (base <= 0 || base === 1) throw new ToolError("Base must be > 0 and ≠ 1");
        const r = Math.log(x) / Math.log(base);
        return ok(r, null, { value: r });
      },
    },
    {
      id: "arith-seq",
      category: "Algebra",
      name: "Arithmetic sequence",
      description: "nth term of an arithmetic sequence",
      formula: "aₙ = a₁ + (n − 1)d",
      inputs: [
        { id: "a1", label: "First term a₁", placeholder: "3" },
        { id: "d", label: "Common difference d", placeholder: "5" },
        { id: "n", label: "n", placeholder: "10" },
      ],
      calculate(v) {
        const a1 = parseNumber(v.a1, "a₁");
        const d = parseNumber(v.d, "d");
        const n = parseInteger(v.n, "n", { min: 1 });
        const an = a1 + (n - 1) * d;
        return ok(an, null, { an });
      },
    },
    {
      id: "geo-seq",
      category: "Algebra",
      name: "Geometric sequence",
      description: "nth term of a geometric sequence",
      formula: "aₙ = a₁ · rⁿ⁻¹",
      inputs: [
        { id: "a1", label: "First term a₁", placeholder: "2" },
        { id: "r", label: "Common ratio r", placeholder: "3" },
        { id: "n", label: "n", placeholder: "5" },
      ],
      calculate(v) {
        const a1 = parseNumber(v.a1, "a₁");
        const r = parseNumber(v.r, "r");
        const n = parseInteger(v.n, "n", { min: 1 });
        const an = a1 * Math.pow(r, n - 1);
        if (!Number.isFinite(an)) throw new ToolError("Result is not finite");
        return ok(an, null, { an });
      },
    },

    /* Geometry */
    {
      id: "circle",
      category: "Geometry",
      name: "Circle",
      description: "Area and circumference from radius",
      formula: "A = πr² · C = 2πr",
      inputs: [{ id: "r", label: "Radius", placeholder: "3" }],
      calculate(v) {
        const r = parseNumber(v.r, "Radius");
        if (r < 0) throw new ToolError("Radius cannot be negative");
        const area = Math.PI * r * r;
        const circ = 2 * Math.PI * r;
        return ok(`Area ${formatNumber(area)}`, `Circumference ${formatNumber(circ)}`, {
          area,
          circumference: circ,
        });
      },
    },
    {
      id: "rectangle",
      category: "Geometry",
      name: "Rectangle",
      description: "Area and perimeter",
      formula: "A = lw · P = 2(l + w)",
      inputs: [
        { id: "l", label: "Length", placeholder: "5" },
        { id: "w", label: "Width", placeholder: "3" },
      ],
      calculate(v) {
        const l = parseNumber(v.l, "Length");
        const w = parseNumber(v.w, "Width");
        if (l < 0 || w < 0) throw new ToolError("Dimensions cannot be negative");
        const area = l * w;
        const peri = 2 * (l + w);
        return ok(`Area ${formatNumber(area)}`, `Perimeter ${formatNumber(peri)}`, {
          area,
          perimeter: peri,
        });
      },
    },
    {
      id: "triangle-bh",
      category: "Geometry",
      name: "Triangle (base/height)",
      description: "Area from base and height",
      formula: "A = ½ · base · height",
      inputs: [
        { id: "base", label: "Base", placeholder: "6" },
        { id: "height", label: "Height", placeholder: "4" },
      ],
      calculate(v) {
        const base = parseNumber(v.base, "Base");
        const height = parseNumber(v.height, "Height");
        if (base < 0 || height < 0) throw new ToolError("Dimensions cannot be negative");
        const area = 0.5 * base * height;
        return ok(area, null, { area });
      },
    },
    {
      id: "heron",
      category: "Geometry",
      name: "Triangle (Heron)",
      description: "Area from three sides",
      formula: "A = √[s(s−a)(s−b)(s−c)], s = (a+b+c)/2",
      inputs: [
        { id: "a", label: "Side a", placeholder: "3" },
        { id: "b", label: "Side b", placeholder: "4" },
        { id: "c", label: "Side c", placeholder: "5" },
      ],
      calculate(v) {
        const a = parseNumber(v.a, "a");
        const b = parseNumber(v.b, "b");
        const c = parseNumber(v.c, "c");
        if (a <= 0 || b <= 0 || c <= 0) throw new ToolError("Sides must be positive");
        if (a + b <= c || a + c <= b || b + c <= a) {
          throw new ToolError("Invalid triangle (triangle inequality)");
        }
        const s = (a + b + c) / 2;
        const area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
        return ok(area, `Semi-perimeter s = ${formatNumber(s)}`, { area, s });
      },
    },
    {
      id: "trapezoid",
      category: "Geometry",
      name: "Trapezoid",
      description: "Area of a trapezoid",
      formula: "A = ½(a + b)h",
      inputs: [
        { id: "a", label: "Base a", placeholder: "8" },
        { id: "b", label: "Base b", placeholder: "5" },
        { id: "h", label: "Height", placeholder: "4" },
      ],
      calculate(v) {
        const a = parseNumber(v.a, "Base a");
        const b = parseNumber(v.b, "Base b");
        const h = parseNumber(v.h, "Height");
        if (a < 0 || b < 0 || h < 0) throw new ToolError("Dimensions cannot be negative");
        const area = 0.5 * (a + b) * h;
        return ok(area, null, { area });
      },
    },
    {
      id: "ellipse",
      category: "Geometry",
      name: "Ellipse",
      description: "Area of an ellipse",
      formula: "A = πab",
      inputs: [
        { id: "a", label: "Semi-axis a", placeholder: "5" },
        { id: "b", label: "Semi-axis b", placeholder: "3" },
      ],
      calculate(v) {
        const a = parseNumber(v.a, "a");
        const b = parseNumber(v.b, "b");
        if (a < 0 || b < 0) throw new ToolError("Axes cannot be negative");
        const area = Math.PI * a * b;
        return ok(area, null, { area });
      },
    },
    {
      id: "sphere",
      category: "Geometry",
      name: "Sphere",
      description: "Volume and surface area",
      formula: "V = ⁴⁄₃πr³ · A = 4πr²",
      inputs: [{ id: "r", label: "Radius", placeholder: "3" }],
      calculate(v) {
        const r = parseNumber(v.r, "Radius");
        if (r < 0) throw new ToolError("Radius cannot be negative");
        const volume = (4 / 3) * Math.PI * r ** 3;
        const area = 4 * Math.PI * r * r;
        return ok(`Volume ${formatNumber(volume)}`, `Surface ${formatNumber(area)}`, {
          volume,
          surface: area,
        });
      },
    },
    {
      id: "cylinder",
      category: "Geometry",
      name: "Cylinder",
      description: "Volume and surface area",
      formula: "V = πr²h · A = 2πr(h + r)",
      inputs: [
        { id: "r", label: "Radius", placeholder: "2" },
        { id: "h", label: "Height", placeholder: "5" },
      ],
      calculate(v) {
        const r = parseNumber(v.r, "Radius");
        const h = parseNumber(v.h, "Height");
        if (r < 0 || h < 0) throw new ToolError("Dimensions cannot be negative");
        const volume = Math.PI * r * r * h;
        const area = 2 * Math.PI * r * (h + r);
        return ok(`Volume ${formatNumber(volume)}`, `Surface ${formatNumber(area)}`, {
          volume,
          surface: area,
        });
      },
    },
    {
      id: "cone",
      category: "Geometry",
      name: "Cone",
      description: "Volume and surface area",
      formula: "V = ⅓πr²h · A = πr(r + √(r²+h²))",
      inputs: [
        { id: "r", label: "Radius", placeholder: "3" },
        { id: "h", label: "Height", placeholder: "4" },
      ],
      calculate(v) {
        const r = parseNumber(v.r, "Radius");
        const h = parseNumber(v.h, "Height");
        if (r < 0 || h < 0) throw new ToolError("Dimensions cannot be negative");
        const volume = (1 / 3) * Math.PI * r * r * h;
        const slant = Math.hypot(r, h);
        const area = Math.PI * r * (r + slant);
        return ok(`Volume ${formatNumber(volume)}`, `Surface ${formatNumber(area)}`, {
          volume,
          surface: area,
          slant,
        });
      },
    },
    {
      id: "prism",
      category: "Geometry",
      name: "Rectangular prism",
      description: "Volume and surface area",
      formula: "V = lwh · A = 2(lw + lh + wh)",
      inputs: [
        { id: "l", label: "Length", placeholder: "4" },
        { id: "w", label: "Width", placeholder: "3" },
        { id: "h", label: "Height", placeholder: "2" },
      ],
      calculate(v) {
        const l = parseNumber(v.l, "Length");
        const w = parseNumber(v.w, "Width");
        const h = parseNumber(v.h, "Height");
        if (l < 0 || w < 0 || h < 0) throw new ToolError("Dimensions cannot be negative");
        const volume = l * w * h;
        const area = 2 * (l * w + l * h + w * h);
        return ok(`Volume ${formatNumber(volume)}`, `Surface ${formatNumber(area)}`, {
          volume,
          surface: area,
        });
      },
    },
    {
      id: "pythagorean",
      category: "Geometry",
      name: "Pythagorean theorem",
      description: "Find the missing side of a right triangle",
      formula: "a² + b² = c²",
      inputs: [
        { id: "a", label: "Leg a (blank if unknown)", placeholder: "3" },
        { id: "b", label: "Leg b (blank if unknown)", placeholder: "4" },
        { id: "c", label: "Hypotenuse c (blank if unknown)", placeholder: "" },
      ],
      calculate(v) {
        const a = parseOptionalNumber(v.a, "a");
        const b = parseOptionalNumber(v.b, "b");
        const c = parseOptionalNumber(v.c, "c");
        const known = [a, b, c].filter((x) => x != null).length;
        if (known !== 2) throw new ToolError("Provide exactly two of a, b, c");
        if (a != null && a <= 0) throw new ToolError("Sides must be positive");
        if (b != null && b <= 0) throw new ToolError("Sides must be positive");
        if (c != null && c <= 0) throw new ToolError("Sides must be positive");
        if (c == null) {
          const hyp = Math.hypot(a, b);
          return ok(hyp, "Solved for hypotenuse c", { a, b, c: hyp });
        }
        if (a == null) {
          if (c <= b) throw new ToolError("Hypotenuse must exceed the known leg");
          const leg = Math.sqrt(c * c - b * b);
          return ok(leg, "Solved for leg a", { a: leg, b, c });
        }
        if (c <= a) throw new ToolError("Hypotenuse must exceed the known leg");
        const leg = Math.sqrt(c * c - a * a);
        return ok(leg, "Solved for leg b", { a, b: leg, c });
      },
    },

    /* Trigonometry */
    {
      id: "deg-rad",
      category: "Trigonometry",
      name: "Degrees ↔ radians",
      description: "Convert between degrees and radians",
      formula: "rad = deg · π/180 · deg = rad · 180/π",
      inputs: [
        {
          id: "mode",
          label: "Convert",
          type: "select",
          options: [
            { value: "toRad", label: "Degrees → radians" },
            { value: "toDeg", label: "Radians → degrees" },
          ],
        },
        { id: "value", label: "Value", placeholder: "180" },
      ],
      calculate(v) {
        const value = parseNumber(v.value, "Value");
        const mode = v.mode || "toRad";
        if (mode === "toDeg") {
          const deg = (value * 180) / Math.PI;
          return ok(`${formatNumber(deg)}°`, null, { degrees: deg });
        }
        const rad = (value * Math.PI) / 180;
        return ok(`${formatNumber(rad)} rad`, null, { radians: rad });
      },
    },
    {
      id: "right-triangle",
      category: "Trigonometry",
      name: "Right triangle (two legs)",
      description: "Hypotenuse and acute angles from legs a, b",
      formula: "c = √(a²+b²) · θ = atan(opposite/adjacent)",
      inputs: [
        { id: "a", label: "Leg a", placeholder: "3" },
        { id: "b", label: "Leg b", placeholder: "4" },
      ],
      calculate(v) {
        const a = parseNumber(v.a, "a");
        const b = parseNumber(v.b, "b");
        if (a <= 0 || b <= 0) throw new ToolError("Legs must be positive");
        const c = Math.hypot(a, b);
        const angleA = (Math.atan2(a, b) * 180) / Math.PI;
        const angleB = (Math.atan2(b, a) * 180) / Math.PI;
        return ok(
          `c = ${formatNumber(c)}`,
          `∠A (opp a) = ${formatNumber(angleA)}° · ∠B (opp b) = ${formatNumber(angleB)}°`,
          { c, angleA, angleB }
        );
      },
    },
    {
      id: "law-cosines",
      category: "Trigonometry",
      name: "Law of cosines",
      description: "Find side c opposite angle C",
      formula: "c² = a² + b² − 2ab cos(C)",
      inputs: [
        { id: "a", label: "Side a", placeholder: "5" },
        { id: "b", label: "Side b", placeholder: "7" },
        { id: "C", label: "Angle C (degrees)", placeholder: "60" },
      ],
      calculate(v) {
        const a = parseNumber(v.a, "a");
        const b = parseNumber(v.b, "b");
        const C = parseNumber(v.C, "Angle C");
        if (a <= 0 || b <= 0) throw new ToolError("Sides must be positive");
        const rad = (C * Math.PI) / 180;
        const c2 = a * a + b * b - 2 * a * b * Math.cos(rad);
        if (c2 <= 0) throw new ToolError("No real side for these inputs");
        const c = Math.sqrt(c2);
        return ok(c, null, { c });
      },
    },
    {
      id: "law-sines",
      category: "Trigonometry",
      name: "Law of sines",
      description: "Find side a given A, B, and side b",
      formula: "a / sin(A) = b / sin(B)",
      inputs: [
        { id: "A", label: "Angle A (°)", placeholder: "40" },
        { id: "B", label: "Angle B (°)", placeholder: "60" },
        { id: "b", label: "Side b", placeholder: "10" },
      ],
      calculate(v) {
        const A = parseNumber(v.A, "Angle A");
        const B = parseNumber(v.B, "Angle B");
        const b = parseNumber(v.b, "Side b");
        if (b <= 0) throw new ToolError("Side b must be positive");
        const sinA = Math.sin((A * Math.PI) / 180);
        const sinB = Math.sin((B * Math.PI) / 180);
        if (Math.abs(sinB) < 1e-15) throw new ToolError("sin(B) is zero");
        if (Math.abs(sinA) < 1e-15) throw new ToolError("sin(A) is zero");
        const a = (b * sinA) / sinB;
        if (a <= 0) throw new ToolError("No positive side for these inputs");
        return ok(a, null, { a });
      },
    },

    /* Statistics */
    {
      id: "descriptive",
      category: "Statistics",
      name: "Mean / median / mode / range",
      description: "Basic descriptive stats for a list",
      formula: "mean = Σx / n",
      inputs: [
        {
          id: "list",
          label: "Numbers (comma or space separated)",
          placeholder: "1, 2, 3, 4",
          wide: true,
        },
      ],
      calculate(v) {
        const list = parseNumberList(v.list, "List");
        const mn = mean(list);
        const md = median(list);
        const modes = mode(list);
        const rng = Math.max(...list) - Math.min(...list);
        const modeStr = modes.length ? modes.map(formatNumber).join(", ") : "none";
        return ok(`Mean ${formatNumber(mn)}`, `Median ${formatNumber(md)} · Mode ${modeStr} · Range ${formatNumber(rng)}`, {
          mean: mn,
          median: md,
          mode: modes,
          range: rng,
        });
      },
    },
    {
      id: "pop-variance",
      category: "Statistics",
      name: "Population variance / σ",
      description: "Population variance and standard deviation",
      formula: "σ² = Σ(x−μ)² / N",
      inputs: [
        {
          id: "list",
          label: "Numbers",
          placeholder: "2, 4, 4, 4, 5, 5, 7, 9",
          wide: true,
        },
      ],
      calculate(v) {
        const list = parseNumberList(v.list, "List");
        const varp = variance(list, false);
        const sd = Math.sqrt(varp);
        return ok(`σ² = ${formatNumber(varp)}`, `σ = ${formatNumber(sd)}`, {
          variance: varp,
          stdDev: sd,
        });
      },
    },
    {
      id: "sample-variance",
      category: "Statistics",
      name: "Sample variance / s",
      description: "Sample variance and standard deviation",
      formula: "s² = Σ(x−x̄)² / (n − 1)",
      inputs: [
        {
          id: "list",
          label: "Numbers",
          placeholder: "2, 4, 4, 4, 5, 5, 7, 9",
          wide: true,
        },
      ],
      calculate(v) {
        const list = parseNumberList(v.list, "List");
        const vars = variance(list, true);
        const sd = Math.sqrt(vars);
        return ok(`s² = ${formatNumber(vars)}`, `s = ${formatNumber(sd)}`, {
          variance: vars,
          stdDev: sd,
        });
      },
    },
    {
      id: "weighted-avg",
      category: "Statistics",
      name: "Weighted average",
      description: "Average with paired weights",
      formula: "x̄ = Σ(wᵢxᵢ) / Σwᵢ",
      inputs: [
        {
          id: "values",
          label: "Values",
          placeholder: "80, 90, 70",
          wide: true,
        },
        {
          id: "weights",
          label: "Weights",
          placeholder: "0.2, 0.5, 0.3",
          wide: true,
        },
      ],
      calculate(v) {
        const values = parseNumberList(v.values, "Values");
        const weights = parseNumberList(v.weights, "Weights");
        if (values.length !== weights.length) {
          throw new ToolError("Values and weights must have the same length");
        }
        const wSum = weights.reduce((a, b) => a + b, 0);
        if (wSum === 0) throw new ToolError("Sum of weights cannot be 0");
        let sum = 0;
        for (let i = 0; i < values.length; i++) sum += values[i] * weights[i];
        const avg = sum / wSum;
        return ok(avg, null, { average: avg });
      },
    },
    {
      id: "z-score",
      category: "Statistics",
      name: "Z-score",
      description: "Standard score of a value",
      formula: "z = (x − μ) / σ",
      inputs: [
        { id: "x", label: "x", placeholder: "85" },
        { id: "mean", label: "Mean μ", placeholder: "70" },
        { id: "sd", label: "Std. deviation σ", placeholder: "10" },
      ],
      calculate(v) {
        const x = parseNumber(v.x, "x");
        const mu = parseNumber(v.mean, "Mean");
        const sd = parseNumber(v.sd, "Std. deviation");
        if (sd === 0) throw new ToolError("Standard deviation cannot be 0");
        const z = (x - mu) / sd;
        return ok(z, null, { z });
      },
    },

    /* Probability */
    {
      id: "factorial",
      category: "Probability",
      name: "Factorial",
      description: "Compute n!",
      formula: "n! = n · (n−1) · … · 1",
      inputs: [{ id: "n", label: "n", placeholder: "5" }],
      calculate(v) {
        const n = parseInteger(v.n, "n");
        const r = factorial(n);
        return ok(r, null, { value: r });
      },
    },
    {
      id: "permutations",
      category: "Probability",
      name: "Permutations nPr",
      description: "Ordered selections of r from n",
      formula: "P(n,r) = n! / (n−r)!",
      inputs: [
        { id: "n", label: "n", placeholder: "5" },
        { id: "r", label: "r", placeholder: "2" },
      ],
      calculate(v) {
        const n = parseInteger(v.n, "n", { min: 0 });
        const r = parseInteger(v.r, "r", { min: 0 });
        const p = permutations(n, r);
        return ok(p, null, { value: p });
      },
    },
    {
      id: "combinations",
      category: "Probability",
      name: "Combinations nCr",
      description: "Unordered selections of r from n",
      formula: "C(n,r) = n! / (r!(n−r)!)",
      inputs: [
        { id: "n", label: "n", placeholder: "5" },
        { id: "r", label: "r", placeholder: "2" },
      ],
      calculate(v) {
        const n = parseInteger(v.n, "n", { min: 0 });
        const r = parseInteger(v.r, "r", { min: 0 });
        const c = combinations(n, r);
        return ok(c, null, { value: c });
      },
    },
    {
      id: "probability",
      category: "Probability",
      name: "Simple probability",
      description: "Favorable over possible as a percentage",
      formula: "P = favorable / possible",
      inputs: [
        { id: "fav", label: "Favorable outcomes", placeholder: "3" },
        { id: "tot", label: "Possible outcomes", placeholder: "10" },
      ],
      calculate(v) {
        const fav = parseNumber(v.fav, "Favorable");
        const tot = parseNumber(v.tot, "Possible");
        if (tot === 0) throw new ToolError("Possible outcomes cannot be 0");
        if (fav < 0 || tot < 0) throw new ToolError("Counts cannot be negative");
        if (fav > tot) throw new ToolError("Favorable cannot exceed possible");
        const p = fav / tot;
        return ok(`${formatNumber(p * 100)}%`, `P = ${formatNumber(p)}`, { probability: p });
      },
    },

    /* Number theory */
    {
      id: "gcd",
      category: "Number theory",
      name: "GCD",
      description: "Greatest common divisor",
      formula: "Euclidean algorithm",
      inputs: [
        {
          id: "nums",
          label: "Integers (comma separated)",
          placeholder: "48, 18",
          wide: true,
        },
      ],
      calculate(v) {
        const nums = parseNumberList(v.nums, "Numbers").map((n, i) => {
          if (!Number.isInteger(n)) throw new ToolError(`Value ${i + 1} must be an integer`);
          return Math.trunc(n);
        });
        if (nums.length < 2) throw new ToolError("Enter at least two integers");
        let g = Math.abs(nums[0]);
        for (let i = 1; i < nums.length; i++) g = gcd2(g, nums[i]);
        return ok(g, null, { gcd: g });
      },
    },
    {
      id: "lcm",
      category: "Number theory",
      name: "LCM",
      description: "Least common multiple",
      formula: "lcm(a,b) = |ab| / gcd(a,b)",
      inputs: [
        {
          id: "nums",
          label: "Integers (comma separated)",
          placeholder: "12, 18",
          wide: true,
        },
      ],
      calculate(v) {
        const nums = parseNumberList(v.nums, "Numbers").map((n, i) => {
          if (!Number.isInteger(n)) throw new ToolError(`Value ${i + 1} must be an integer`);
          return Math.trunc(n);
        });
        if (nums.length < 2) throw new ToolError("Enter at least two integers");
        let l = Math.abs(nums[0]);
        for (let i = 1; i < nums.length; i++) l = lcm2(l, nums[i]);
        return ok(l, null, { lcm: l });
      },
    },
    {
      id: "prime-factors",
      category: "Number theory",
      name: "Prime factorization",
      description: "Factor an integer into primes",
      formula: "n = p₁ᵉ¹ · p₂ᵉ² · …",
      inputs: [{ id: "n", label: "Integer", placeholder: "60" }],
      calculate(v) {
        const n = parseInteger(v.n, "n");
        const pf = primeFactors(n);
        return ok(formatPrimeFactors(pf), null, { factors: pf.factors, sign: pf.sign });
      },
    },
    {
      id: "fraction-simplify",
      category: "Number theory",
      name: "Fraction simplifier",
      description: "Reduce a fraction to lowest terms",
      formula: "Divide numerator and denominator by gcd",
      inputs: [{ id: "frac", label: "Fraction", placeholder: "8/12", wide: true }],
      calculate(v) {
        const f = parseFraction(v.frac, "Fraction");
        const s = simplifyFraction(f.num, f.den);
        return ok(formatFraction(s), `${f.num}/${f.den} → ${formatFraction(s)}`, {
          num: s.num,
          den: s.den,
        });
      },
    },
    {
      id: "fraction-ops",
      category: "Number theory",
      name: "Fraction calculator",
      description: "Add, subtract, multiply, or divide fractions",
      formula: "a/b ± c/d · a/b × c/d · a/b ÷ c/d",
      inputs: [
        { id: "a", label: "First fraction", placeholder: "1/2" },
        {
          id: "op",
          label: "Operation",
          type: "select",
          options: [
            { value: "+", label: "+" },
            { value: "-", label: "−" },
            { value: "*", label: "×" },
            { value: "/", label: "÷" },
          ],
        },
        { id: "b", label: "Second fraction", placeholder: "1/3" },
      ],
      calculate(v) {
        const A = parseFraction(v.a, "First fraction");
        const B = parseFraction(v.b, "Second fraction");
        const op = v.op || "+";
        let num;
        let den;
        if (op === "+") {
          num = A.num * B.den + B.num * A.den;
          den = A.den * B.den;
        } else if (op === "-") {
          num = A.num * B.den - B.num * A.den;
          den = A.den * B.den;
        } else if (op === "*") {
          num = A.num * B.num;
          den = A.den * B.den;
        } else if (op === "/") {
          if (B.num === 0) throw new ToolError("Division by zero");
          num = A.num * B.den;
          den = A.den * B.num;
        } else {
          throw new ToolError("Unknown operation");
        }
        const s = simplifyFraction(num, den);
        return ok(formatFraction(s), null, { num: s.num, den: s.den });
      },
    },
    {
      id: "modulo",
      category: "Number theory",
      name: "Modulo / remainder",
      description: "Compute a mod b",
      formula: "a = bq + r",
      inputs: [
        { id: "a", label: "a", placeholder: "17" },
        { id: "b", label: "b", placeholder: "5" },
      ],
      calculate(v) {
        const a = parseNumber(v.a, "a");
        const b = parseNumber(v.b, "b");
        if (b === 0) throw new ToolError("Division by zero");
        const r = ((a % b) + b) % b;
        return ok(r, null, { remainder: r });
      },
    },
    {
      id: "percent-change",
      category: "Number theory",
      name: "Percentage change",
      description: "Increase or decrease from old to new",
      formula: "% = ((new − old) / old) · 100",
      inputs: [
        { id: "old", label: "Original value", placeholder: "80" },
        { id: "neu", label: "New value", placeholder: "100" },
      ],
      calculate(v) {
        const old = parseNumber(v.old, "Original");
        const neu = parseNumber(v.neu, "New");
        if (old === 0) throw new ToolError("Original value cannot be 0");
        const pct = ((neu - old) / old) * 100;
        const label = pct >= 0 ? "increase" : "decrease";
        return ok(`${formatNumber(Math.abs(pct))}% ${label}`, null, { percent: pct });
      },
    },
    {
      id: "ratio",
      category: "Number theory",
      name: "Ratio simplifier",
      description: "Reduce a:b to lowest terms",
      formula: "Divide both parts by gcd",
      inputs: [
        { id: "a", label: "a", placeholder: "8" },
        { id: "b", label: "b", placeholder: "12" },
      ],
      calculate(v) {
        const a = parseInteger(v.a, "a");
        const b = parseInteger(v.b, "b");
        if (a === 0 && b === 0) throw new ToolError("Both parts cannot be 0");
        const g = gcd2(a, b) || 1;
        const ra = a / g;
        const rb = b / g;
        return ok(`${ra}:${rb}`, `Divided by ${g}`, { a: ra, b: rb });
      },
    },

    /* Finance */
    {
      id: "simple-interest",
      category: "Finance",
      name: "Simple interest",
      description: "Interest = principal · rate · time",
      formula: "I = P · r · t (r as decimal from %)",
      inputs: [
        { id: "P", label: "Principal", placeholder: "1000" },
        { id: "rate", label: "Rate (%)", placeholder: "5" },
        { id: "t", label: "Time (years)", placeholder: "2" },
      ],
      calculate(v) {
        const P = parseNumber(v.P, "Principal");
        const rate = parseNumber(v.rate, "Rate");
        const t = parseNumber(v.t, "Time");
        const I = P * (rate / 100) * t;
        return ok(I, `Total = ${formatNumber(P + I)}`, { interest: I, total: P + I });
      },
    },
    {
      id: "compound-interest",
      category: "Finance",
      name: "Compound interest",
      description: "Future value with compounding",
      formula: "A = P(1 + r/n)^(nt)",
      inputs: [
        { id: "P", label: "Principal", placeholder: "1000" },
        { id: "rate", label: "Annual rate (%)", placeholder: "5" },
        { id: "t", label: "Years", placeholder: "2" },
        { id: "n", label: "Compounds / year", placeholder: "12" },
      ],
      calculate(v) {
        const P = parseNumber(v.P, "Principal");
        const rate = parseNumber(v.rate, "Rate");
        const t = parseNumber(v.t, "Years");
        const n = parseNumber(v.n, "Compounds / year");
        if (n === 0) throw new ToolError("Compounds per year cannot be 0");
        const A = P * Math.pow(1 + rate / 100 / n, n * t);
        const interest = A - P;
        return ok(`A = ${formatNumber(A)}`, `Interest = ${formatNumber(interest)}`, {
          amount: A,
          interest,
        });
      },
    },
    {
      id: "loan-payment",
      category: "Finance",
      name: "Loan payment",
      description: "Fixed monthly payment for an amortizing loan",
      formula: "M = P · r(1+r)ⁿ / ((1+r)ⁿ − 1)",
      inputs: [
        { id: "P", label: "Principal", placeholder: "200000" },
        { id: "rate", label: "Annual rate (%)", placeholder: "6" },
        { id: "years", label: "Years", placeholder: "30" },
      ],
      calculate(v) {
        const P = parseNumber(v.P, "Principal");
        const annual = parseNumber(v.rate, "Rate");
        const years = parseNumber(v.years, "Years");
        if (years <= 0) throw new ToolError("Years must be positive");
        const n = Math.round(years * 12);
        const r = annual / 100 / 12;
        let M;
        if (r === 0) M = P / n;
        else M = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        return ok(M, `${n} payments · total ${formatNumber(M * n)}`, {
          payment: M,
          payments: n,
        });
      },
    },
    {
      id: "discount",
      category: "Finance",
      name: "Discount / sale price",
      description: "Price after a percent off",
      formula: "sale = price · (1 − discount%)",
      inputs: [
        { id: "price", label: "Original price", placeholder: "80" },
        { id: "pct", label: "Discount (%)", placeholder: "25" },
      ],
      calculate(v) {
        const price = parseNumber(v.price, "Price");
        const pct = parseNumber(v.pct, "Discount");
        const sale = price * (1 - pct / 100);
        const saved = price - sale;
        return ok(sale, `You save ${formatNumber(saved)}`, { sale, saved });
      },
    },
    {
      id: "unit-rate",
      category: "Finance",
      name: "Unit rate",
      description: "Cost or quantity per single unit",
      formula: "rate = amount / quantity",
      inputs: [
        { id: "amount", label: "Amount", placeholder: "12.99" },
        { id: "qty", label: "Quantity", placeholder: "3" },
      ],
      calculate(v) {
        const amount = parseNumber(v.amount, "Amount");
        const qty = parseNumber(v.qty, "Quantity");
        if (qty === 0) throw new ToolError("Quantity cannot be 0");
        const rate = amount / qty;
        return ok(rate, "Per 1 unit", { rate });
      },
    },

    /* Matrices */
    {
      id: "det2",
      category: "Matrices",
      name: "2×2 determinant",
      description: "Determinant of a 2×2 matrix",
      formula: "det = ad − bc",
      inputs: [
        { id: "a", label: "a₁₁", placeholder: "1" },
        { id: "b", label: "a₁₂", placeholder: "2" },
        { id: "c", label: "a₂₁", placeholder: "3" },
        { id: "d", label: "a₂₂", placeholder: "4" },
      ],
      calculate(v) {
        const a = parseNumber(v.a, "a₁₁");
        const b = parseNumber(v.b, "a₁₂");
        const c = parseNumber(v.c, "a₂₁");
        const d = parseNumber(v.d, "a₂₂");
        const det = a * d - b * c;
        return ok(det, null, { det });
      },
    },
    {
      id: "inv2",
      category: "Matrices",
      name: "2×2 inverse",
      description: "Inverse of a 2×2 matrix",
      formula: "A⁻¹ = (1/det) [[d,−b],[−c,a]]",
      inputs: [
        { id: "a", label: "a₁₁", placeholder: "4" },
        { id: "b", label: "a₁₂", placeholder: "7" },
        { id: "c", label: "a₂₁", placeholder: "2" },
        { id: "d", label: "a₂₂", placeholder: "6" },
      ],
      calculate(v) {
        const a = parseNumber(v.a, "a₁₁");
        const b = parseNumber(v.b, "a₁₂");
        const c = parseNumber(v.c, "a₂₁");
        const d = parseNumber(v.d, "a₂₂");
        const det = a * d - b * c;
        if (det === 0) throw new ToolError("Matrix is singular (no inverse)");
        const inv = [
          [d / det, -b / det],
          [-c / det, a / det],
        ];
        const cell = (x) => formatNumber(x);
        const result = `[[${cell(inv[0][0])}, ${cell(inv[0][1])}], [${cell(inv[1][0])}, ${cell(inv[1][1])}]]`;
        return ok(result, `det = ${formatNumber(det)}`, { det, inverse: inv });
      },
    },
    {
      id: "system2",
      category: "Matrices",
      name: "2×2 linear system",
      description: "Solve ax+by=e, cx+dy=f",
      formula: "Cramer's rule / inverse",
      inputs: [
        { id: "a", label: "a", placeholder: "2" },
        { id: "b", label: "b", placeholder: "1" },
        { id: "e", label: "e", placeholder: "5" },
        { id: "c", label: "c", placeholder: "1" },
        { id: "d", label: "d", placeholder: "3" },
        { id: "f", label: "f", placeholder: "5" },
      ],
      calculate(v) {
        const a = parseNumber(v.a, "a");
        const b = parseNumber(v.b, "b");
        const e = parseNumber(v.e, "e");
        const c = parseNumber(v.c, "c");
        const d = parseNumber(v.d, "d");
        const f = parseNumber(v.f, "f");
        const det = a * d - b * c;
        if (det === 0) {
          throw new ToolError("Impossible or dependent system (determinant 0)");
        }
        const x = (e * d - b * f) / det;
        const y = (a * f - e * c) / det;
        return ok(`x = ${formatNumber(x)}, y = ${formatNumber(y)}`, `det = ${formatNumber(det)}`, {
          x,
          y,
          det,
        });
      },
    },
  ];

  const CATEGORIES = [...new Set(TOOLS.map((t) => t.category))];

  function getTool(id) {
    return TOOLS.find((t) => t.id === id) || null;
  }

  function calculateTool(id, rawValues) {
    const tool = getTool(id);
    if (!tool) return fail(`Unknown tool: ${id}`);
    try {
      return tool.calculate(rawValues || {});
    } catch (err) {
      if (err instanceof ToolError) return fail(err.message);
      return fail(err && err.message ? err.message : "Calculation failed");
    }
  }

  function filterTools(query, category) {
    const q = (query || "").trim().toLowerCase();
    return TOOLS.filter((t) => {
      if (category && category !== "All" && t.category !== category) return false;
      if (!q) return true;
      const hay = `${t.name} ${t.category} ${t.description} ${t.id}`.toLowerCase();
      return hay.includes(q);
    });
  }

  function categoryCounts(query) {
    const filtered = filterTools(query, "All");
    const counts = { All: filtered.length };
    for (const cat of CATEGORIES) {
      counts[cat] = filtered.filter((t) => t.category === cat).length;
    }
    return counts;
  }

  function categoryForSearchInput(nextQuery, currentCategory, previousQuery) {
    const next = String(nextQuery || "").trim();
    const previous = String(previousQuery || "").trim();
    if (next && next !== previous && currentCategory && currentCategory !== "All") {
      return "All";
    }
    return currentCategory || "All";
  }

  /* ── UI ── */

  function loadFilters() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { query: "", category: "All" };
      const parsed = JSON.parse(raw);
      return {
        query: typeof parsed.query === "string" ? parsed.query : "",
        category: typeof parsed.category === "string" ? parsed.category : "All",
      };
    } catch (_) {
      return { query: "", category: "All" };
    }
  }

  function saveFilters(query, category) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ query, category }));
    } catch (_) {
      /* ignore quota */
    }
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function buildInputHtml(tool, input) {
    const id = `tool-${tool.id}-${input.id}`;
    if (input.type === "select") {
      const opts = (input.options || [])
        .map(
          (o) =>
            `<option value="${escapeHtml(o.value)}">${escapeHtml(o.label)}</option>`
        )
        .join("");
      return `
        <label class="tool-field ${input.wide ? "is-wide" : ""}" for="${id}">
          <span class="tool-field-label">${escapeHtml(input.label)}</span>
          <select id="${id}" class="tool-input" data-input="${escapeHtml(input.id)}" name="${escapeHtml(input.id)}">${opts}</select>
        </label>`;
    }
    return `
      <label class="tool-field ${input.wide ? "is-wide" : ""}" for="${id}">
        <span class="tool-field-label">${escapeHtml(input.label)}</span>
        <input
          type="text"
          id="${id}"
          class="tool-input"
          data-input="${escapeHtml(input.id)}"
          name="${escapeHtml(input.id)}"
          inputmode="decimal"
          autocomplete="off"
          spellcheck="false"
          placeholder="${escapeHtml(input.placeholder || "")}"
        >
      </label>`;
  }

  function renderToolCard(tool) {
    const inputs = tool.inputs.map((inp) => buildInputHtml(tool, inp)).join("");
    return `
      <details class="tool-card" data-tool-id="${escapeHtml(tool.id)}" data-category="${escapeHtml(tool.category)}">
        <summary class="tool-summary">
          <span class="tool-summary-main">
            <span class="tool-name">${escapeHtml(tool.name)}</span>
            <span class="tool-cat">${escapeHtml(tool.category)}</span>
          </span>
          <span class="tool-blurb">${escapeHtml(tool.description)}</span>
        </summary>
        <div class="tool-body">
          <form class="tool-form" data-tool-id="${escapeHtml(tool.id)}" novalidate>
            <div class="tool-fields">${inputs}</div>
            <div class="tool-actions">
              <button type="submit" class="tool-btn tool-btn-primary">Calculate</button>
              <button type="button" class="tool-btn tool-btn-ghost" data-action="reset">Reset</button>
              <button type="button" class="tool-btn tool-btn-ghost" data-action="copy" disabled>Copy</button>
            </div>
          </form>
          <div class="tool-output" hidden>
            <p class="tool-result" data-role="result" aria-live="polite"></p>
            <p class="tool-details" data-role="details"></p>
            <p class="tool-error" data-role="error" role="alert" hidden></p>
          </div>
          <p class="tool-formula"><span>Formula</span> ${escapeHtml(tool.formula || "")}</p>
        </div>
      </details>`;
  }

  function readFormValues(form) {
    const values = {};
    form.querySelectorAll("[data-input]").forEach((el) => {
      values[el.getAttribute("data-input")] = el.value;
    });
    return values;
  }

  function applyResult(card, outcome) {
    const output = card.querySelector(".tool-output");
    const resultEl = card.querySelector('[data-role="result"]');
    const detailsEl = card.querySelector('[data-role="details"]');
    const errorEl = card.querySelector('[data-role="error"]');
    const copyBtn = card.querySelector('[data-action="copy"]');
    output.hidden = false;

    if (!outcome.ok) {
      resultEl.textContent = "";
      detailsEl.textContent = "";
      errorEl.hidden = false;
      errorEl.textContent = outcome.error;
      copyBtn.disabled = true;
      copyBtn.dataset.copyText = "";
      return;
    }

    errorEl.hidden = true;
    errorEl.textContent = "";
    resultEl.textContent = outcome.result;
    detailsEl.textContent = outcome.details || "";
    const copyText = [outcome.result, outcome.details].filter(Boolean).join("\n");
    copyBtn.disabled = !copyText;
    copyBtn.dataset.copyText = copyText;
  }

  function resetCard(card) {
    const form = card.querySelector(".tool-form");
    form.reset();
    const output = card.querySelector(".tool-output");
    output.hidden = true;
    card.querySelector('[data-role="result"]').textContent = "";
    card.querySelector('[data-role="details"]').textContent = "";
    card.querySelector('[data-role="error"]').hidden = true;
    const copyBtn = card.querySelector('[data-action="copy"]');
    copyBtn.disabled = true;
    copyBtn.dataset.copyText = "";
  }

  async function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.hidden = false;
    toast.classList.add("is-visible");
    clearTimeout(showToast._timer);
    showToast._timer = setTimeout(() => {
      toast.classList.remove("is-visible");
      toast.hidden = true;
    }, 1600);
  }

  function initUI() {
    const grid = document.getElementById("tools-grid");
    const search = document.getElementById("tool-search");
    const filters = document.getElementById("category-filters");
    const empty = document.getElementById("tools-empty");
    const countEl = document.getElementById("tools-count");
    if (!grid || !search || !filters) return;

    const saved = loadFilters();
    let query = saved.query;
    let category = CATEGORIES.includes(saved.category) ? saved.category : "All";
    search.value = query;

    grid.innerHTML = TOOLS.map(renderToolCard).join("");
    if (countEl) {
      countEl.textContent = String(TOOLS.length);
    }

    function renderFilters() {
      const counts = categoryCounts(query);
      const cats = ["All", ...CATEGORIES];
      filters.innerHTML = cats
        .map((cat) => {
          const active = cat === category ? "is-active" : "";
          const n = counts[cat] || 0;
          return `<button type="button" class="category-chip ${active}" data-category="${escapeHtml(cat)}" aria-pressed="${cat === category}">${escapeHtml(cat)} <span class="chip-count">${n}</span></button>`;
        })
        .join("");
    }

    function applyVisibility() {
      const visible = new Set(filterTools(query, category).map((t) => t.id));
      let shown = 0;
      grid.querySelectorAll(".tool-card").forEach((card) => {
        const id = card.getAttribute("data-tool-id");
        const show = visible.has(id);
        card.hidden = !show;
        if (show) shown += 1;
      });
      if (empty) empty.hidden = shown > 0;
      renderFilters();
      saveFilters(query, category);
    }

    search.addEventListener("input", () => {
      const nextQuery = search.value;
      category = categoryForSearchInput(nextQuery, category, query);
      query = nextQuery;
      applyVisibility();
    });

    filters.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-category]");
      if (!btn) return;
      category = btn.getAttribute("data-category");
      applyVisibility();
    });

    grid.addEventListener("submit", (ev) => {
      const form = ev.target.closest(".tool-form");
      if (!form) return;
      ev.preventDefault();
      const id = form.getAttribute("data-tool-id");
      const card = form.closest(".tool-card");
      const outcome = calculateTool(id, readFormValues(form));
      applyResult(card, outcome);
    });

    grid.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-action]");
      if (!btn) return;
      const card = btn.closest(".tool-card");
      const action = btn.getAttribute("data-action");
      if (action === "reset") {
        resetCard(card);
        return;
      }
      if (action === "copy") {
        const text = btn.dataset.copyText || "";
        if (!text) return;
        copyText(text)
          .then(() => showToast("Copied"))
          .catch(() => showToast("Copy failed"));
      }
    });

    applyVisibility();
    document.body.classList.add("is-ready");
  }

  const api = {
    TOOLS,
    CATEGORIES,
    ToolError,
    calculateTool,
    filterTools,
    categoryCounts,
    categoryForSearchInput,
    formatNumber,
    parseNumber,
    parseNumberList,
    parseFraction,
    getTool,
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }

  root.MathToolsHub = api;

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", initUI);
    } else if (document.getElementById("tools-grid")) {
      initUI();
    }
  }
})(typeof window !== "undefined" ? window : globalThis);

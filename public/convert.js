/**
 * MathTools conversion engine — SI-base factors + temperature formulas.
 * All math runs client-side; no network calls.
 */
(function (global) {
  "use strict";

  /** @typedef {{ id: string, label: string, symbol: string, toBase: number }} FactorUnit */
  /** @typedef {{ id: string, label: string, symbol: string, toBase: (n: number) => number, fromBase: (n: number) => number }} TempUnit */

  const CATEGORIES = [
    {
      id: "length",
      label: "Length",
      base: "m",
      units: [
        { id: "mm", label: "Millimeters", symbol: "mm", toBase: 0.001 },
        { id: "cm", label: "Centimeters", symbol: "cm", toBase: 0.01 },
        { id: "m", label: "Meters", symbol: "m", toBase: 1 },
        { id: "km", label: "Kilometers", symbol: "km", toBase: 1000 },
        { id: "in", label: "Inches", symbol: "in", toBase: 0.0254 },
        { id: "ft", label: "Feet", symbol: "ft", toBase: 0.3048 },
        { id: "yd", label: "Yards", symbol: "yd", toBase: 0.9144 },
        { id: "mi", label: "Miles", symbol: "mi", toBase: 1609.344 },
      ],
      defaults: { from: "km", to: "mi" },
    },
    {
      id: "mass",
      label: "Mass",
      base: "kg",
      units: [
        { id: "mg", label: "Milligrams", symbol: "mg", toBase: 1e-6 },
        { id: "g", label: "Grams", symbol: "g", toBase: 0.001 },
        { id: "kg", label: "Kilograms", symbol: "kg", toBase: 1 },
        { id: "t", label: "Metric tons", symbol: "t", toBase: 1000 },
        { id: "oz", label: "Ounces", symbol: "oz", toBase: 0.028349523125 },
        { id: "lb", label: "Pounds", symbol: "lb", toBase: 0.45359237 },
        { id: "st", label: "Stone", symbol: "st", toBase: 6.35029318 },
      ],
      defaults: { from: "kg", to: "lb" },
    },
    {
      id: "temperature",
      label: "Temperature",
      base: "K",
      temperature: true,
      units: [
        {
          id: "C",
          label: "Celsius",
          symbol: "°C",
          toBase: (n) => n + 273.15,
          fromBase: (n) => n - 273.15,
        },
        {
          id: "F",
          label: "Fahrenheit",
          symbol: "°F",
          toBase: (n) => ((n - 32) * 5) / 9 + 273.15,
          fromBase: (n) => ((n - 273.15) * 9) / 5 + 32,
        },
        {
          id: "K",
          label: "Kelvin",
          symbol: "K",
          toBase: (n) => n,
          fromBase: (n) => n,
        },
      ],
      defaults: { from: "C", to: "F" },
    },
    {
      id: "volume",
      label: "Volume",
      base: "m3",
      units: [
        { id: "mL", label: "Milliliters", symbol: "mL", toBase: 1e-6 },
        { id: "L", label: "Liters", symbol: "L", toBase: 0.001 },
        { id: "tsp", label: "Teaspoons (US)", symbol: "tsp", toBase: 4.92892159375e-6 },
        { id: "tbsp", label: "Tablespoons (US)", symbol: "tbsp", toBase: 1.478676478125e-5 },
        { id: "cup", label: "Cups (US)", symbol: "cup", toBase: 0.0002365882365 },
        { id: "floz", label: "Fluid ounces (US)", symbol: "fl oz", toBase: 2.95735295625e-5 },
        { id: "pt", label: "Pints (US)", symbol: "pt", toBase: 0.000473176473 },
        { id: "qt", label: "Quarts (US)", symbol: "qt", toBase: 0.000946352946 },
        { id: "gal", label: "Gallons (US)", symbol: "gal", toBase: 0.003785411784 },
      ],
      defaults: { from: "L", to: "gal" },
    },
    {
      id: "area",
      label: "Area",
      base: "m2",
      units: [
        { id: "mm2", label: "Square millimeters", symbol: "mm²", toBase: 1e-6 },
        { id: "cm2", label: "Square centimeters", symbol: "cm²", toBase: 1e-4 },
        { id: "m2", label: "Square meters", symbol: "m²", toBase: 1 },
        { id: "km2", label: "Square kilometers", symbol: "km²", toBase: 1e6 },
        { id: "in2", label: "Square inches", symbol: "in²", toBase: 0.00064516 },
        { id: "ft2", label: "Square feet", symbol: "ft²", toBase: 0.09290304 },
        { id: "yd2", label: "Square yards", symbol: "yd²", toBase: 0.83612736 },
        { id: "acre", label: "Acres", symbol: "acre", toBase: 4046.8564224 },
        { id: "ha", label: "Hectares", symbol: "ha", toBase: 10000 },
      ],
      defaults: { from: "m2", to: "ft2" },
    },
    {
      id: "speed",
      label: "Speed",
      base: "m_s",
      units: [
        { id: "mps", label: "Meters per second", symbol: "m/s", toBase: 1 },
        { id: "kmh", label: "Kilometers per hour", symbol: "km/h", toBase: 1000 / 3600 },
        { id: "mph", label: "Miles per hour", symbol: "mph", toBase: 1609.344 / 3600 },
        { id: "knot", label: "Knots", symbol: "knot", toBase: 1852 / 3600 },
        { id: "fps", label: "Feet per second", symbol: "ft/s", toBase: 0.3048 },
      ],
      defaults: { from: "kmh", to: "mph" },
    },
    {
      id: "time",
      label: "Time",
      base: "s",
      units: [
        { id: "ms", label: "Milliseconds", symbol: "ms", toBase: 0.001 },
        { id: "s", label: "Seconds", symbol: "s", toBase: 1 },
        { id: "min", label: "Minutes", symbol: "min", toBase: 60 },
        { id: "h", label: "Hours", symbol: "h", toBase: 3600 },
        { id: "day", label: "Days", symbol: "day", toBase: 86400 },
        { id: "week", label: "Weeks", symbol: "week", toBase: 604800 },
      ],
      defaults: { from: "h", to: "min" },
    },
    {
      id: "data",
      label: "Digital Storage",
      base: "B",
      note: "KB/MB/GB/TB use decimal (1000ⁿ). KiB/MiB/GiB/TiB use binary (1024ⁿ).",
      units: [
        { id: "B", label: "Bytes", symbol: "B", toBase: 1 },
        { id: "KB", label: "Kilobytes (decimal)", symbol: "KB", toBase: 1000 },
        { id: "MB", label: "Megabytes (decimal)", symbol: "MB", toBase: 1e6 },
        { id: "GB", label: "Gigabytes (decimal)", symbol: "GB", toBase: 1e9 },
        { id: "TB", label: "Terabytes (decimal)", symbol: "TB", toBase: 1e12 },
        { id: "KiB", label: "Kibibytes (binary)", symbol: "KiB", toBase: 1024 },
        { id: "MiB", label: "Mebibytes (binary)", symbol: "MiB", toBase: 1048576 },
        { id: "GiB", label: "Gibibytes (binary)", symbol: "GiB", toBase: 1073741824 },
        { id: "TiB", label: "Tebibytes (binary)", symbol: "TiB", toBase: 1099511627776 },
      ],
      defaults: { from: "GB", to: "GiB" },
    },
    {
      id: "energy",
      label: "Energy",
      base: "J",
      units: [
        { id: "J", label: "Joules", symbol: "J", toBase: 1 },
        { id: "kJ", label: "Kilojoules", symbol: "kJ", toBase: 1000 },
        { id: "cal", label: "Calories", symbol: "cal", toBase: 4.184 },
        { id: "kcal", label: "Kilocalories", symbol: "kcal", toBase: 4184 },
        { id: "Wh", label: "Watt-hours", symbol: "Wh", toBase: 3600 },
        { id: "kWh", label: "Kilowatt-hours", symbol: "kWh", toBase: 3.6e6 },
        { id: "BTU", label: "British thermal units", symbol: "BTU", toBase: 1055.05585262 },
      ],
      defaults: { from: "kWh", to: "J" },
    },
    {
      id: "pressure",
      label: "Pressure",
      base: "Pa",
      units: [
        { id: "Pa", label: "Pascals", symbol: "Pa", toBase: 1 },
        { id: "kPa", label: "Kilopascals", symbol: "kPa", toBase: 1000 },
        { id: "bar", label: "Bar", symbol: "bar", toBase: 1e5 },
        { id: "psi", label: "Pounds per square inch", symbol: "psi", toBase: 6894.757293168 },
        { id: "atm", label: "Atmospheres", symbol: "atm", toBase: 101325 },
        { id: "mmHg", label: "Millimeters of mercury", symbol: "mmHg", toBase: 133.322387415 },
      ],
      defaults: { from: "psi", to: "kPa" },
    },
    {
      id: "angle",
      label: "Angle",
      base: "rad",
      units: [
        { id: "deg", label: "Degrees", symbol: "deg", toBase: Math.PI / 180 },
        { id: "rad", label: "Radians", symbol: "rad", toBase: 1 },
        { id: "grad", label: "Gradians", symbol: "grad", toBase: Math.PI / 200 },
      ],
      defaults: { from: "deg", to: "rad" },
    },
  ];

  const POPULAR = [
    { category: "length", from: "km", to: "mi", label: "km → mi", value: "1" },
    { category: "length", from: "mi", to: "km", label: "mi → km", value: "1" },
    { category: "temperature", from: "C", to: "F", label: "°C → °F", value: "20" },
    { category: "temperature", from: "F", to: "C", label: "°F → °C", value: "68" },
    { category: "mass", from: "kg", to: "lb", label: "kg → lb", value: "1" },
    { category: "mass", from: "lb", to: "kg", label: "lb → kg", value: "1" },
    { category: "volume", from: "L", to: "gal", label: "L → gal", value: "1" },
    { category: "speed", from: "kmh", to: "mph", label: "km/h → mph", value: "100" },
  ];

  function getCategory(id) {
    return CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];
  }

  function getUnit(category, unitId) {
    return category.units.find((u) => u.id === unitId) || category.units[0];
  }

  /**
   * Parse a user number string. Accepts commas as thousand separators,
   * leading/trailing whitespace, and scientific notation.
   * @returns {number|null}
   */
  function parseInput(raw) {
    if (raw == null) return null;
    let s = String(raw).trim().replace(/\s+/g, "");
    if (s === "" || s === "-" || s === "+" || s === "." || s === "-." || s === "+.") {
      return null;
    }
    if (s.includes(",") && !s.includes(".")) {
      s = s.replace(",", ".");
    } else {
      s = s.replace(/,/g, "");
    }
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/.test(s)) {
      return null;
    }
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }

  /**
   * Smart display formatting: trim trailing zeros; scientific for extremes.
   */
  function formatNumber(n) {
    if (!Number.isFinite(n)) return "—";
    if (Object.is(n, -0)) n = 0;

    const abs = Math.abs(n);
    if (n === 0) return "0";

    if (abs >= 1e12 || (abs > 0 && abs < 1e-6)) {
      return n.toExponential(6).replace(/\.?0+e/, "e").replace(/e\+?/, "e");
    }

    let digits;
    if (abs >= 1000) digits = 4;
    else if (abs >= 1) digits = 8;
    else digits = 10;

    let s = n.toPrecision(digits);
    if (s.includes("e") || s.includes("E")) {
      return Number(s)
        .toExponential(6)
        .replace(/\.?0+e/, "e")
        .replace(/e\+?/, "e");
    }

    if (s.includes(".")) {
      s = s.replace(/(\.\d*?[1-9])0+$/, "$1").replace(/\.0+$/, "").replace(/\.$/, "");
    }
    return s;
  }

  function convert(value, fromUnit, toUnit, category) {
    if (!Number.isFinite(value)) return NaN;
    if (category.temperature) {
      const base = fromUnit.toBase(value);
      return toUnit.fromBase(base);
    }
    const base = value * fromUnit.toBase;
    return base / toUnit.toBase;
  }

  /**
   * Human-readable conversion factor / formula for the current pair.
   */
  function describeConversion(fromUnit, toUnit, category) {
    if (category.temperature) {
      const pair = `${fromUnit.id}->${toUnit.id}`;
      const formulas = {
        "C->F": "°F = °C × 9/5 + 32",
        "F->C": "°C = (°F − 32) × 5/9",
        "C->K": "K = °C + 273.15",
        "K->C": "°C = K − 273.15",
        "F->K": "K = (°F − 32) × 5/9 + 273.15",
        "K->F": "°F = (K − 273.15) × 9/5 + 32",
        "C->C": "Same unit",
        "F->F": "Same unit",
        "K->K": "Same unit",
      };
      return formulas[pair] || `${fromUnit.symbol} → ${toUnit.symbol} via Kelvin`;
    }

    if (fromUnit.id === toUnit.id) {
      return `1 ${fromUnit.symbol} = 1 ${toUnit.symbol}`;
    }

    const factor = fromUnit.toBase / toUnit.toBase;
    const formatted = formatNumber(factor);
    let note = `1 ${fromUnit.symbol} = ${formatted} ${toUnit.symbol}`;
    if (category.note) {
      note += ` · ${category.note}`;
    }
    return note;
  }

  function equivalents(value, fromId, category) {
    const from = getUnit(category, fromId);
    return category.units.map((unit) => ({
      id: unit.id,
      symbol: unit.symbol,
      label: unit.label,
      value: convert(value, from, unit, category),
    }));
  }

  global.MathToolsConvert = {
    CATEGORIES,
    POPULAR,
    getCategory,
    getUnit,
    parseInput,
    formatNumber,
    convert,
    describeConversion,
    equivalents,
  };
})(typeof window !== "undefined" ? window : globalThis);

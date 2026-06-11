"use client";

import { useCallback, useEffect, useState } from "react";

const MAX_DIGITS = 12;

function operate(a, b, op) {
  switch (op) {
    case "+":
      return a + b;
    case "−":
      return a - b;
    case "×":
      return a * b;
    case "÷":
      return b === 0 ? null : a / b;
    default:
      return b;
  }
}

function formatNumber(value) {
  if (value === null || value === undefined) return "Error";
  if (!isFinite(value)) return "Error";
  // Round to avoid floating point noise, then trim to a sane length.
  const rounded = Math.round((value + Number.EPSILON) * 1e10) / 1e10;
  let str = String(rounded);
  if (str.replace("-", "").replace(".", "").length > MAX_DIGITS) {
    str = rounded.toPrecision(MAX_DIGITS - 2);
    // Drop trailing zeros from toPrecision output.
    if (str.indexOf("e") === -1 && str.indexOf(".") !== -1) {
      str = str.replace(/\.?0+$/, "");
    }
  }
  return str;
}

export default function Calculator() {
  const [current, setCurrent] = useState("0");
  const [previous, setPrevious] = useState(null);
  const [operator, setOperator] = useState(null);
  const [overwrite, setOverwrite] = useState(true);

  const clearAll = useCallback(() => {
    setCurrent("0");
    setPrevious(null);
    setOperator(null);
    setOverwrite(true);
  }, []);

  const inputDigit = useCallback(
    (digit) => {
      setCurrent((prev) => {
        if (overwrite) {
          setOverwrite(false);
          return digit;
        }
        if (prev.replace("-", "").replace(".", "").length >= MAX_DIGITS) {
          return prev;
        }
        return prev === "0" ? digit : prev + digit;
      });
    },
    [overwrite]
  );

  const inputDecimal = useCallback(() => {
    setCurrent((prev) => {
      if (overwrite) {
        setOverwrite(false);
        return "0.";
      }
      return prev.includes(".") ? prev : prev + ".";
    });
  }, [overwrite]);

  const toggleSign = useCallback(() => {
    setCurrent((prev) => {
      if (prev === "0" || prev === "Error") return prev;
      return prev.startsWith("-") ? prev.slice(1) : "-" + prev;
    });
  }, []);

  const percent = useCallback(() => {
    setCurrent((prev) => formatNumber(parseFloat(prev) / 100));
    setOverwrite(true);
  }, []);

  const backspace = useCallback(() => {
    if (overwrite) return;
    setCurrent((prev) => {
      if (prev.length <= 1 || (prev.length === 2 && prev.startsWith("-"))) {
        return "0";
      }
      return prev.slice(0, -1);
    });
  }, [overwrite]);

  const chooseOperator = useCallback(
    (nextOp) => {
      const currentValue = parseFloat(current);

      if (previous !== null && operator && !overwrite) {
        const result = operate(previous, currentValue, operator);
        if (result === null) {
          clearAll();
          setCurrent("Error");
          return;
        }
        setPrevious(result);
        setCurrent(formatNumber(result));
      } else {
        setPrevious(currentValue);
      }
      setOperator(nextOp);
      setOverwrite(true);
    },
    [current, previous, operator, overwrite, clearAll]
  );

  const equals = useCallback(() => {
    if (operator === null || previous === null) return;
    const currentValue = parseFloat(current);
    const result = operate(previous, currentValue, operator);
    if (result === null) {
      clearAll();
      setCurrent("Error");
      return;
    }
    setCurrent(formatNumber(result));
    setPrevious(null);
    setOperator(null);
    setOverwrite(true);
  }, [current, previous, operator, clearAll]);

  // Keyboard support.
  useEffect(() => {
    const handler = (e) => {
      const { key } = e;
      if (key >= "0" && key <= "9") inputDigit(key);
      else if (key === ".") inputDecimal();
      else if (key === "+") chooseOperator("+");
      else if (key === "-") chooseOperator("−");
      else if (key === "*") chooseOperator("×");
      else if (key === "/") {
        e.preventDefault();
        chooseOperator("÷");
      } else if (key === "Enter" || key === "=") {
        e.preventDefault();
        equals();
      } else if (key === "Backspace") backspace();
      else if (key === "Escape") clearAll();
      else if (key === "%") percent();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [
    inputDigit,
    inputDecimal,
    chooseOperator,
    equals,
    backspace,
    clearAll,
    percent,
  ]);

  const expression =
    previous !== null && operator
      ? `${formatNumber(previous)} ${operator}`
      : "";

  return (
    <div className="calculator">
      <div className="display">
        <div className="expression">{expression}&nbsp;</div>
        <div className="current">{current}</div>
      </div>
      <div className="keys">
        <button className="function" onClick={clearAll}>
          AC
        </button>
        <button className="function" onClick={toggleSign}>
          +/−
        </button>
        <button className="function" onClick={percent}>
          %
        </button>
        <button className="accent" onClick={() => chooseOperator("÷")}>
          ÷
        </button>

        <button onClick={() => inputDigit("7")}>7</button>
        <button onClick={() => inputDigit("8")}>8</button>
        <button onClick={() => inputDigit("9")}>9</button>
        <button className="accent" onClick={() => chooseOperator("×")}>
          ×
        </button>

        <button onClick={() => inputDigit("4")}>4</button>
        <button onClick={() => inputDigit("5")}>5</button>
        <button onClick={() => inputDigit("6")}>6</button>
        <button className="accent" onClick={() => chooseOperator("−")}>
          −
        </button>

        <button onClick={() => inputDigit("1")}>1</button>
        <button onClick={() => inputDigit("2")}>2</button>
        <button onClick={() => inputDigit("3")}>3</button>
        <button className="accent" onClick={() => chooseOperator("+")}>
          +
        </button>

        <button className="span-two" onClick={() => inputDigit("0")}>
          0
        </button>
        <button onClick={inputDecimal}>.</button>
        <button className="accent" onClick={equals}>
          =
        </button>
      </div>
    </div>
  );
}

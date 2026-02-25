st    (function() {
        // ---------- DOM elements ----------
        const resultField = document.getElementById('result');
        const historyDiv = document.getElementById('history');

        // ---------- state ----------
        let currentInput = '0';            // what's displayed
        let previousInput = '';            // for pending operations
        let operator = null;
        let lastResult = null;             // after equals
        let memory = 0;                    // simple memory store
        let invMode = false;                // inverse toggle for trig (inv + sin => asin etc)

        // ---------- helper: update display ----------
        function updateDisplay(value) {
            resultField.value = value;
        }

        function setHistory(str) {
            historyDiv.innerText = str || ' ';
        }

        // ---------- format number (avoid huge decimals) ----------
        function formatNumber(value) {
            if (value === null || value === undefined || isNaN(value)) return 'NaN';
            if (!isFinite(value)) return value > 0 ? '∞' : '-∞';
            if (Number.isInteger(value)) return value.toString();
            return parseFloat(value.toFixed(12)).toString();
        }

        // ---------- evaluate current expression (basic two-operand) ----------
        function compute(x, y, op) {
            const a = parseFloat(x);
            const b = parseFloat(y);
            if (isNaN(a) || isNaN(b)) return NaN;
            switch (op) {
                case '+': return a + b;
                case '-': return a - b;
                case '*': return a * b;
                case '/': return a / b;
                case '^': return Math.pow(a, b);
                default: return b;
            }
        }

        // ---------- handle numbers and dot ----------
        function inputDigit(digit) {
            if (currentInput === '0' && digit !== '.') {
                currentInput = digit;
            } else if (digit === '.') {
                if (!currentInput.includes('.')) {
                    currentInput += '.';
                }
            } else {
                currentInput += digit;
            }
            updateDisplay(currentInput);
        }

        // ---------- operator pressed ----------
        function handleOperator(nextOp) {
            if (operator && previousInput !== '' && currentInput !== '') {
                const result = compute(previousInput, currentInput, operator);
                if (!isNaN(result) && isFinite(result)) {
                    previousInput = formatNumber(result);
                    currentInput = previousInput;
                    operator = null;
                    updateDisplay(currentInput);
                } else {
                    currentInput = 'Error';
                    updateDisplay(currentInput);
                    operator = null;
                    previousInput = '';
                    return;
                }
            }
            if (currentInput !== '' && previousInput === '') {
                previousInput = currentInput;
                operator = nextOp;
                currentInput = '';
                setHistory(previousInput + ' ' + operator);
            } else if (previousInput !== '' && currentInput === '') {
                operator = nextOp;
                setHistory(previousInput + ' ' + operator);
            }
        }

        // ---------- equals ----------
        function handleEquals() {
            if (operator && previousInput !== '' && currentInput !== '') {
                const result = compute(previousInput, currentInput, operator);
                if (!isNaN(result) && isFinite(result)) {
                    const formatted = formatNumber(result);
                    setHistory(previousInput + ' ' + operator + ' ' + currentInput + ' =');
                    currentInput = formatted;
                    previousInput = '';
                    operator = null;
                    updateDisplay(currentInput);
                } else {
                    currentInput = 'Error';
                    updateDisplay(currentInput);
                    operator = null;
                    previousInput = '';
                }
            } else if (!operator && previousInput === '') {
                // just show current
            } else {
                // incomplete expression
            }
        }

        // ---------- scientific functions (unary) ----------
        function applyFunction(func) {
            let value = parseFloat(currentInput);
            if (isNaN(value)) {
                if (currentInput === 'Error') currentInput = '0';
                value = 0;
            }

            const rad = value;
            let result;
            try {
                switch (func) {
                    case 'sin': result = invMode ? Math.asin(rad) : Math.sin(rad); break;
                    case 'cos': result = invMode ? Math.acos(rad) : Math.cos(rad); break;
                    case 'tan': result = invMode ? Math.atan(rad) : Math.tan(rad); break;
                    case 'sinh': result = invMode ? Math.asinh(rad) : Math.sinh(rad); break;
                    case 'cosh': result = invMode ? Math.acosh(rad) : Math.cosh(rad); break;
                    case 'tanh': result = invMode ? Math.atanh(rad) : Math.tanh(rad); break;
                    case 'ln': result = Math.log(rad); break;
                    case 'log': result = Math.log10(rad); break;
                    case '√': result = Math.sqrt(rad); break;
                    case '!': result = factorial(rad); break;
                    case '1/x': result = 1 / rad; break;
                    case '%': result = rad / 100; break;
                    case 'π': result = Math.PI; break;
                    case 'e': result = Math.E; break;
                    default: result = rad;
                }
            } catch (e) {
                result = NaN;
            }

            if (!isNaN(result) && isFinite(result)) {
                currentInput = formatNumber(result);
                previousInput = '';
                operator = null;
                setHistory(func + (invMode ? '⁻¹' : '') + '(' + value + ')');
            } else {
                currentInput = 'Error';
            }
            updateDisplay(currentInput);
            invMode = false;
        }

        function factorial(n) {
            if (n < 0 || !Number.isInteger(n)) return NaN;
            if (n === 0 || n === 1) return 1;
            let res = 1;
            for (let i = 2; i <= n; i++) res *= i;
            return res;
        }

        // ---------- memory functions ----------
        function memoryAction(cmd) {
            const val = parseFloat(currentInput) || 0;
            switch (cmd) {
                case 'mc': memory = 0; break;
                case 'mr': currentInput = formatNumber(memory); updateDisplay(currentInput); break;
                case 'm+': memory += val; break;
                case 'm-': memory -= val; break;
                case 'ms': memory = val; break;
                default: break;
            }
            setHistory(`mem: ${formatNumber(memory)}`);
        }

        // ---------- clear all ----------
        function clearAll() {
            currentInput = '0';
            previousInput = '';
            operator = null;
            invMode = false;
            setHistory('');
            updateDisplay(currentInput);
        }

        // ---------- delete last char ----------
        function backspace() {
            if (currentInput.length > 1 && currentInput !== '0') {
                currentInput = currentInput.slice(0, -1);
            } else {
                currentInput = '0';
            }
            updateDisplay(currentInput);
        }

        // ---------- main event handler ----------
        function onButtonClick(action, buttonText) {
            const cmd = action || buttonText;

            // numbers and dot
            if (!isNaN(parseFloat(cmd)) && cmd.length === 1 && cmd >= '0' && cmd <= '9') {
                inputDigit(cmd);
            } else if (cmd === '.') {
                inputDigit('.');
            }
            else if (cmd === '+' || cmd === '-' || cmd === '*' || cmd === '/' || cmd === '^') {
                handleOperator(cmd);
            }
            else if (cmd === '(' || cmd === ')') {
                if (currentInput === '0' && cmd === '(') currentInput = '(';
                else currentInput += cmd;
                updateDisplay(currentInput);
            }
            else if (cmd === '=') {
                handleEquals();
            }
            else if (cmd === 'ac') {
                clearAll();
            }
            else if (cmd === 'del') {
                currentInput = '0';
                updateDisplay(currentInput);
            }
            else if (cmd === 'back') {
                backspace();
            }
            else if (cmd === 'inv') {
                invMode = !invMode;
                setHistory(invMode ? 'inv ON' : 'inv OFF');
            }
            else if (['mc', 'mr', 'm+', 'm-', 'ms'].includes(cmd)) {
                memoryAction(cmd);
            }
            else if (['sin','cos','tan','sinh','cosh','tanh','ln','log','√','!','%','1/x','π','e'].includes(cmd)) {
                applyFunction(cmd);
            }
            else if (cmd === 'x^y') {
                handleOperator('^');
            }
        }

        // ---------- attach listeners ----------
        const container = document.getElementById('keysContainer');
        container.addEventListener('click', (e) => {
            const btn = e.target.closest('.btn');
            if (!btn) return;
            e.preventDefault();
            const action = btn.getAttribute('data-action');
            const buttonText = btn.innerText.trim();
            onButtonClick(action, buttonText);
        });

        // optional keyboard support
        window.addEventListener('keydown', (e) => {
            const key = e.key;
            if (key >= '0' && key <= '9') onButtonClick(null, key);
            else if (key === '.') onButtonClick(null, '.');
            else if (key === '+') onButtonClick(null, '+');
            else if (key === '-') onButtonClick(null, '-');
            else if (key === '*') onButtonClick(null, '*');
            else if (key === '/') onButtonClick(null, '/');
            else if (key === '^') onButtonClick(null, '^');
            else if (key === 'Enter' || key === '=') onButtonClick('=', null);
            else if (key === 'Backspace') onButtonClick('back', null);
            else if (key === 'Escape') onButtonClick('ac', null);
        });

        // initial
        updateDisplay('0');
        setHistory('✨ scientific');
    })();
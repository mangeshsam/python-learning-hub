// ===== DOM Elements =====
const themeToggle = document.getElementById('themeToggle');
const body = document.body;
const navbarMenu = document.getElementById('navbarMenu');
const hamburger = document.querySelector('.hamburger');
const searchBox = document.getElementById('searchBox');
const progressFill = document.getElementById('progressFill');
const progressText = document.getElementById('progressText');
const codeEditor = document.getElementById('codeEditor');
const runBtn = document.getElementById('runBtn');
const codeOutput = document.getElementById('codeOutput');
const pythonStatus = document.getElementById('pythonStatus');
const sidebar = document.getElementById('sidebar');

// ===== State Variables =====
let pyodide = null;
let pythonReady = false;

// Quick example code snippets
const exampleCodes = {
    example1: 'print("Hello World")',
    example2: 'name = "Python"\nage = 3\nprint(name)\nprint(age)',
    example3: 'x = 10\ny = 20\nprint("Sum:", x + y)\nprint("Product:", x * y)',
    example4: 'print("Python", "SQL", "Power BI", sep=" | ")',
    example5: 'print("Hello", end=" ")\nprint("Python")',
    example6: 'name = "Mangesh"\nage = 25\nprint(f"Name: {name}, Age: {age}")'
};

// ===== Initialize =====
document.addEventListener('DOMContentLoaded', function() {
    initTheme();
    initEventListeners();
    initPython();
    loadProgress();
    attachMarkCompleteButtons();
});

// ===== Theme Management =====
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    if (savedTheme === 'dark') {
        body.classList.add('dark-mode');
        themeToggle.textContent = '☀️';
    } else {
        body.classList.remove('dark-mode');
        themeToggle.textContent = '🌙';
    }
}

themeToggle.addEventListener('click', function() {
    body.classList.toggle('dark-mode');
    const isDarkMode = body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
    themeToggle.textContent = isDarkMode ? '☀️' : '🌙';
});

// ===== Hamburger Menu =====
hamburger.addEventListener('click', function() {
    navbarMenu.style.display = navbarMenu.style.display === 'flex' ? 'none' : 'flex';
});

// Close menu when a link is clicked
document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', function() {
        navbarMenu.style.display = 'none';
    });
});

// ===== Event Listeners =====
function initEventListeners() {
    // Close sidebar on sidebar link click (mobile)
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.addEventListener('click', function() {
            if (window.innerWidth <= 1024) {
                sidebar.style.display = 'none';
            }
        });
    });

    // Search functionality
    searchBox.addEventListener('input', function(e) {
        const query = e.target.value.toLowerCase();
        if (query.length > 0) {
            searchTopics(query);
        }
    });

    // Copy code buttons
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const codeBlock = this.parentElement.nextElementSibling;
            const code = codeBlock.textContent;
            copyToClipboard(code, this);
        });
    });

    // Hint toggle buttons
    document.querySelectorAll('.btn-hint').forEach(btn => {
        btn.addEventListener('click', function() {
            toggleHint(this);
        });
    });
}

// ===== Copy to Clipboard =====
function copyToClipboard(text, button) {
    navigator.clipboard.writeText(text).then(() => {
        button.textContent = '✓ Copied!';
        button.classList.add('copied');
        setTimeout(() => {
            button.textContent = 'Copy Code';
            button.classList.remove('copied');
        }, 2000);
    }).catch(() => {
        alert('Failed to copy');
    });
}

// Create copyCode function for onclick attribute
function copyCode(button) {
    const codeBlock = button.parentElement.nextElementSibling;
    const code = codeBlock.textContent;
    copyToClipboard(code, button);
}

// ===== Hint Toggle =====
function toggleHint(button) {
    const hint = button.nextElementSibling;
    if (hint && hint.classList.contains('hint')) {
        hint.style.display = hint.style.display === 'none' ? 'block' : 'none';
        button.textContent = hint.style.display === 'none' ? '💡 Show Hint' : '👁️ Hide Hint';
    }
}

// ===== Search Functionality =====
function searchTopics(query) {
    const sections = document.querySelectorAll('.content-section, .learning-cards');
    let foundCount = 0;

    sections.forEach(section => {
        const text = section.textContent.toLowerCase();
        if (text.includes(query)) {
            section.style.display = '';
            foundCount++;
            // Highlight the section
            section.style.backgroundColor = body.classList.contains('dark-mode') 
                ? 'rgba(55, 118, 171, 0.2)' 
                : 'rgba(55, 118, 171, 0.1)';
        } else {
            section.style.display = 'none';
        }
    });

    if (foundCount === 0) {
        console.log(`No results found for "${query}"`);
    }
}

// Clear search results and show all sections
function clearSearch() {
    document.querySelectorAll('.content-section, .learning-cards').forEach(section => {
        section.style.display = '';
        section.style.backgroundColor = '';
    });
}

// Clear search on escape key
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        searchBox.value = '';
        clearSearch();
    }
});

// ===== Python Simulator =====
// Load Pyodide from CDN
async function initPython() {
    try {
        // Load Pyodide from official CDN
        const script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/pyodide/v0.24.1/full/pyodide.js';
        
        script.onload = async function() {
            // Initialize Pyodide
            pyodide = await loadPyodide();
            pythonReady = true;
            
            // Update status
            pythonStatus.textContent = '✓ Python engine ready';
            pythonStatus.classList.add('ready');
            runBtn.disabled = false;
            
            console.log('Pyodide loaded successfully');
        };
        
        script.onerror = function() {
            console.warn('Failed to load Pyodide, using simplified simulator');
            pythonReady = 'simplified';
            pythonStatus.textContent = '⚠️ Simplified mode (limited features)';
            pythonStatus.classList.add('ready');
            runBtn.disabled = false;
        };
        
        document.head.appendChild(script);
    } catch (error) {
        console.error('Error initializing Python:', error);
        pythonReady = 'simplified';
        pythonStatus.textContent = '⚠️ Simplified mode (limited features)';
        pythonStatus.classList.add('ready');
        runBtn.disabled = false;
    }
}

// Run Python code
async function runPythonCode() {
    const code = codeEditor.value;
    codeOutput.innerHTML = '';
    codeOutput.textContent = '>>> Running Python code...\n';

    try {
        if (pythonReady === true && pyodide) {
            // Use actual Python with Pyodide
            runWithPyodide(code);
        } else {
            // Use simplified simulator
            runSimplifiedPython(code);
        }
    } catch (error) {
        codeOutput.innerHTML = `<span style="color: #ff6b6b;">❌ Python Error\n${error.message}</span>`;
    }
}

// Run code with Pyodide (actual Python)
async function runWithPyodide(code) {
    try {
        // Redirect stdout to capture print output
        pyodide.runPython(`
import sys
from io import StringIO

# Redirect stdout
old_stdout = sys.stdout
sys.stdout = StringIO()
`);

        // Run the user's code
        pyodide.runPython(code);

        // Get the output
        const output = pyodide.runPython('sys.stdout.getvalue()');
        const stderr = pyodide.runPython('sys.stderr.getvalue() if hasattr(sys, "stderr") else ""');

        // Restore stdout
        pyodide.runPython('sys.stdout = old_stdout');

        // Display output
        codeOutput.textContent = output || '(no output)';
    } catch (error) {
        codeOutput.textContent = `Python Error:\n${error.message}`;
        codeOutput.classList.add('error');
    }
}

// Simplified Python simulator (for when Pyodide is not available)
function runSimplifiedPython(code) {
    let output = '';
    
    try {
        // Create a custom environment for executing code
        const environment = {};
        
        // Override console.log to capture output
        const originalLog = console.log;
        const logs = [];
        
        // Intercept print() function
        const printFunc = (...args) => {
            let result = args.map(arg => {
                if (typeof arg === 'string') return arg;
                if (typeof arg === 'object') return JSON.stringify(arg);
                return String(arg);
            }).join(' ');
            logs.push(result);
        };
        
        // Parse and execute simplified Python
        const lines = code.split('\n');
        let variables = {};
        
        for (let line of lines) {
            line = line.trim();
            
            if (!line || line.startsWith('#')) continue;
            
            // Handle variable assignment: name = "value"
            const assignMatch = line.match(/^(\w+)\s*=\s*(.*?)$/);
            if (assignMatch) {
                const varName = assignMatch[1];
                let value = assignMatch[2];
                
                // Evaluate the value
                value = evaluateExpression(value, variables);
                variables[varName] = value;
                continue;
            }
            
            // Handle print statements
            if (line.startsWith('print(')) {
                const args = extractPrintArgs(line, variables);
                logs.push(args.join(' '));
                continue;
            }
        }
        
        output = logs.length > 0 ? logs.join('\n') : '(no output)';
        codeOutput.textContent = output;
        
    } catch (error) {
        codeOutput.textContent = `Error: ${error.message}`;
        codeOutput.classList.add('error');
    }
}

// Helper function to evaluate expressions
function evaluateExpression(expr, variables) {
    expr = expr.trim();
    
    // Handle f-strings
    if (expr.startsWith('f"') || expr.startsWith("f'")) {
        return evalFString(expr, variables);
    }
    
    // Handle regular strings
    if ((expr.startsWith('"') && expr.endsWith('"')) || 
        (expr.startsWith("'") && expr.endsWith("'"))) {
        return expr.slice(1, -1);
    }
    
    // Handle numbers
    if (!isNaN(expr) && expr !== '') {
        return parseFloat(expr);
    }
    
    // Handle variables
    if (variables[expr] !== undefined) {
        return variables[expr];
    }
    
    // Handle arithmetic
    try {
        return Function('"use strict"; return (' + expr + ')')();
    } catch (e) {
        return expr;
    }
}

// Helper function for f-string evaluation
function evalFString(fstring, variables) {
    const quote = fstring[1];
    let str = fstring.slice(2, -1);
    
    // Replace {var_name} with variable values
    str = str.replace(/{([^}]+)}/g, (match, expr) => {
        expr = expr.trim();
        
        // Handle simple variable names
        if (variables[expr] !== undefined) {
            return variables[expr];
        }
        
        // Handle expressions like 10 + 20
        try {
            return Function('"use strict"; return (' + expr + ')')();
        } catch (e) {
            return match;
        }
    });
    
    return str;
}

// Helper function to extract print arguments
function extractPrintArgs(printLine, variables) {
    // Remove 'print(' and trailing ')'
    let content = printLine.replace(/^print\s*\(\s*/, '').replace(/\s*\)$/, '');
    
    // Handle sep and end parameters
    let sep = ' ';
    let end = '';
    
    // Check for sep parameter
    const sepMatch = content.match(/,\s*sep\s*=\s*['"]([^'"]*)['"]/);
    if (sepMatch) {
        sep = sepMatch[1];
        content = content.replace(sepMatch[0], '');
    }
    
    // Check for end parameter
    const endMatch = content.match(/,\s*end\s*=\s*['"]([^'"]*)['"]/);
    if (endMatch) {
        end = endMatch[1];
        content = content.replace(endMatch[0], '');
    }
    
    // Split by comma for multiple values
    let args = content.split(',').map(arg => {
        arg = arg.trim();
        return evaluateExpression(arg, variables);
    });
    
    // Join with separator
    return [args.join(sep) + end];
}

// Clear output
function clearOutput() {
    codeOutput.textContent = '';
}

// Reset code to default
function resetSimulator() {
    codeEditor.value = exampleCodes.example1;
    clearOutput();
    codeEditor.focus();
}

// Load quick example code
function loadExample(exampleKey) {
    if (exampleCodes[exampleKey]) {
        codeEditor.value = exampleCodes[exampleKey];
        clearOutput();
        codeEditor.focus();
    }
}

// ===== Simplified Example Runner (for interactive examples in content) =====
function runSimplifiedExample(button) {
    const textarea = button.previousElementSibling;
    const outputDiv = button.nextElementSibling;
    
    if (!outputDiv || !outputDiv.classList.contains('example-output')) {
        return;
    }
    
    const code = textarea.value;
    let output = '';
    
    try {
        const environment = {};
        const logs = [];
        
        const lines = code.split('\n');
        
        for (let line of lines) {
            line = line.trim();
            
            if (!line || line.startsWith('#')) continue;
            
            // Handle variable assignment
            const assignMatch = line.match(/^(\w+)\s*=\s*(.*?)$/);
            if (assignMatch) {
                const varName = assignMatch[1];
                let value = assignMatch[2];
                value = evaluateExpression(value, environment);
                environment[varName] = value;
                continue;
            }
            
            // Handle print statements
            if (line.startsWith('print(')) {
                const args = extractPrintArgs(line, environment);
                logs.push(args[0]);
                continue;
            }
        }
        
        output = logs.length > 0 ? logs.join('\n') : '(no output)';
        outputDiv.textContent = output;
        outputDiv.classList.add('active');
        
    } catch (error) {
        outputDiv.textContent = `Error: ${error.message}`;
        outputDiv.classList.add('active', 'error');
    }
}

// ===== Progress Tracking =====
const completedSections = new Set();

function attachMarkCompleteButtons() {
    document.querySelectorAll('.mark-complete').forEach(btn => {
        btn.addEventListener('click', function() {
            const section = this.dataset.section;
            completedSections.add(section);
            localStorage.setItem('completedSections', JSON.stringify([...completedSections]));
            updateProgress();
            
            // Change button text
            this.textContent = '✓ Completed';
            this.style.opacity = '0.6';
            this.disabled = true;
        });
    });
}

function loadProgress() {
    const saved = localStorage.getItem('completedSections');
    if (saved) {
        const sections = JSON.parse(saved);
        sections.forEach(section => {
            completedSections.add(section);
            const btn = document.querySelector(`[data-section="${section}"]`);
            if (btn) {
                btn.textContent = '✓ Completed';
                btn.style.opacity = '0.6';
                btn.disabled = true;
            }
        });
    }
    updateProgress();
}

function updateProgress() {
    const totalSections = 11; // Total number of sections
    const completedCount = completedSections.size;
    const percentage = Math.round((completedCount / totalSections) * 100);
    
    progressFill.style.width = percentage + '%';
    progressText.textContent = percentage + '%';
}

// ===== Responsive Design =====
let resizeTimer;
window.addEventListener('resize', function() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function() {
        if (window.innerWidth > 1024) {
            navbarMenu.style.display = '';
            sidebar.style.display = '';
        } else {
            navbarMenu.style.display = 'none';
            sidebar.style.display = 'none';
        }
    }, 250);
});

// Initialize responsive state
window.addEventListener('load', function() {
    if (window.innerWidth <= 1024) {
        navbarMenu.style.display = 'none';
        sidebar.style.display = 'none';
    }
});

// ===== Keyboard Shortcuts =====
document.addEventListener('keydown', function(e) {
    // Ctrl/Cmd + K to focus search
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchBox.focus();
    }
    
    // Ctrl/Cmd + Enter to run code in simulator
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && document.activeElement === codeEditor) {
        e.preventDefault();
        runPythonCode();
    }
});

// ===== Scroll to Top Button (Optional Enhancement) =====
window.addEventListener('scroll', function() {
    // Could add a scroll-to-top button here if needed
});

console.log('Python Learning Hub - JavaScript initialized');

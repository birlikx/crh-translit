(function () {
    'use strict';

    const { convertCyrToLat, convertLatToCyr, MAPPING_SECTIONS } = window.CrhTransliterator;

    const ACTIVE_TAB_CLASS =
        'flex-1 sm:flex-none px-6 py-2 rounded-lg text-sm font-semibold transition-all bg-blue-600 text-white shadow-sm';
    const INACTIVE_TAB_CLASS =
        'flex-1 sm:flex-none px-6 py-2 rounded-lg text-sm font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700 transition-all';

    const COPY_ICON_SVG =
        '<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" /><path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" /></svg>';
    const CHECK_ICON_SVG =
        '<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" /></svg>';

    const MODE_CONFIG = {
        'cyr-to-lat': {
            inputLabel: 'Cyrillic Input',
            inputBadge: 'Къырымтатар',
            outputLabel: 'Latin Output',
            outputBadge: 'Qırımtatar',
            convert: convertCyrToLat,
            downloadSuffix: 'latin',
        },
        'lat-to-cyr': {
            inputLabel: 'Latin Input',
            inputBadge: 'Qırımtatar',
            outputLabel: 'Cyrillic Output',
            outputBadge: 'Къырымтатар',
            convert: convertLatToCyr,
            downloadSuffix: 'cyrillic',
        },
    };

    let currentMode = 'cyr-to-lat';

    const inputEl = document.getElementById('input-text');
    const outputEl = document.getElementById('output-text');
    const charCountEl = document.getElementById('char-count');
    const loadingEl = document.getElementById('loading-overlay');
    const btnC2L = document.getElementById('btn-c2l');
    const btnL2C = document.getElementById('btn-l2c');
    const inLbl = document.getElementById('input-label');
    const outLbl = document.getElementById('output-label');
    const inBdg = document.getElementById('input-badge');
    const outBdg = document.getElementById('output-badge');
    const copyBtn = document.getElementById('copy-btn');
    const clearBtn = document.getElementById('clear-btn');
    const downloadBtn = document.getElementById('download-btn');
    const fileInput = document.getElementById('file-upload');
    const themeToggleBtn = document.getElementById('theme-toggle');
    const darkIcon = document.getElementById('theme-toggle-dark-icon');
    const lightIcon = document.getElementById('theme-toggle-light-icon');

    function debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func(...args), wait);
        };
    }

    function initThemeToggle() {
        if (document.documentElement.classList.contains('dark')) {
            lightIcon.classList.remove('hidden');
        } else {
            darkIcon.classList.remove('hidden');
        }

        themeToggleBtn.addEventListener('click', () => {
            darkIcon.classList.toggle('hidden');
            lightIcon.classList.toggle('hidden');
            const isDark = document.documentElement.classList.toggle('dark');
            localStorage.setItem('color-theme', isDark ? 'dark' : 'light');
        });
    }

    function renderSimpleList(items) {
        return items
            .map(
                ([cyr, lat]) =>
                    `<li class="flex justify-between border-b border-slate-50 dark:border-slate-700 pb-1"><span>${cyr}</span> <b>${lat}</b></li>`
            )
            .join('');
    }

    function renderMappingTable() {
        const container = document.getElementById('mapping-rules-grid');
        if (!container) return;

        const contextualHtml = MAPPING_SECTIONS.contextualVowels
            .map(
                ({ cyr, lat, note }) =>
                    `<li class="border-b border-slate-50 dark:border-slate-700 pb-1">
                        <div class="flex justify-between"><span>${cyr}</span> <b>${lat}</b></div>
                        <div class="text-[10px] text-slate-400 dark:text-slate-500">${note}</div>
                    </li>`
            )
            .join('');

        container.innerHTML = `
            <div class="space-y-6">
                <div>
                    <h4 class="font-bold text-[10px] uppercase text-blue-600 dark:text-blue-400 mb-2 tracking-wider bg-blue-50 dark:bg-blue-900/30 inline-block px-2 py-0.5 rounded">Digraphs</h4>
                    <ul class="text-sm font-mono text-slate-600 dark:text-slate-300 space-y-1">${renderSimpleList(MAPPING_SECTIONS.digraphs)}</ul>
                </div>
                <div>
                    <h4 class="font-bold text-[10px] uppercase text-blue-600 dark:text-blue-400 mb-2 tracking-wider bg-blue-50 dark:bg-blue-900/30 inline-block px-2 py-0.5 rounded">Vowels</h4>
                    <ul class="text-sm font-mono text-slate-600 dark:text-slate-300 space-y-1">${renderSimpleList(MAPPING_SECTIONS.vowels)}</ul>
                </div>
            </div>
            <div>
                <h4 class="font-bold text-[10px] uppercase text-blue-600 dark:text-blue-400 mb-2 tracking-wider bg-blue-50 dark:bg-blue-900/30 inline-block px-2 py-0.5 rounded">Contextual Vowels</h4>
                <ul class="text-sm font-mono text-slate-600 dark:text-slate-300 space-y-2">${contextualHtml}</ul>
            </div>
            <div>
                <h4 class="font-bold text-[10px] uppercase text-slate-400 dark:text-slate-500 mb-2 tracking-wider">Consonants A-M</h4>
                <ul class="text-sm font-mono text-slate-600 dark:text-slate-300 space-y-1">${renderSimpleList(MAPPING_SECTIONS.consonantsAtoM)}</ul>
            </div>
            <div>
                <h4 class="font-bold text-[10px] uppercase text-slate-400 dark:text-slate-500 mb-2 tracking-wider">Consonants N-Z</h4>
                <ul class="text-sm font-mono text-slate-600 dark:text-slate-300 space-y-1">${renderSimpleList(MAPPING_SECTIONS.consonantsNtoZ)}</ul>
            </div>
        `;
    }

    const processText = debounce((text) => {
        const count = text.length;
        charCountEl.textContent = `${count.toLocaleString()} chars`;
        const convert = MODE_CONFIG[currentMode].convert;

        if (count > 100000) {
            loadingEl.classList.remove('hidden');
            setTimeout(() => {
                outputEl.value = convert(text);
                loadingEl.classList.add('hidden');
            }, 50);
        } else {
            outputEl.value = convert(text);
        }
    }, 300);

    function setMode(mode) {
        if (!MODE_CONFIG[mode]) return;
        currentMode = mode;
        const cfg = MODE_CONFIG[mode];

        const isC2L = mode === 'cyr-to-lat';
        btnC2L.className = isC2L ? ACTIVE_TAB_CLASS : INACTIVE_TAB_CLASS;
        btnL2C.className = isC2L ? INACTIVE_TAB_CLASS : ACTIVE_TAB_CLASS;
        btnC2L.setAttribute('aria-pressed', String(isC2L));
        btnL2C.setAttribute('aria-pressed', String(!isC2L));

        inLbl.textContent = cfg.inputLabel;
        inBdg.textContent = cfg.inputBadge;
        outLbl.textContent = cfg.outputLabel;
        outBdg.textContent = cfg.outputBadge;

        if (inputEl.value.length > 0) {
            processText(inputEl.value);
        }
    }

    function clearText() {
        inputEl.value = '';
        outputEl.value = '';
        charCountEl.textContent = '0 chars';
        inputEl.focus();
    }

    function showCopyFeedback() {
        const swapColors = [
            ['bg-blue-600', 'bg-green-600'],
            ['hover:bg-blue-700', 'hover:bg-green-700'],
            ['dark:bg-blue-600', 'dark:bg-green-600'],
            ['dark:hover:bg-blue-500', 'dark:hover:bg-green-500'],
        ];

        copyBtn.innerHTML = `${CHECK_ICON_SVG} Copied!`;
        for (const [from, to] of swapColors) copyBtn.classList.replace(from, to);

        setTimeout(() => {
            copyBtn.innerHTML = `${COPY_ICON_SVG} Copy Result`;
            for (const [from, to] of swapColors) copyBtn.classList.replace(to, from);
        }, 2000);
    }

    async function copyToClipboard() {
        const text = outputEl.value;
        if (!text) return;

        try {
            if (navigator.clipboard?.writeText) {
                await navigator.clipboard.writeText(text);
            } else {
                outputEl.select();
                outputEl.setSelectionRange(0, text.length);
                document.execCommand('copy');
                window.getSelection?.()?.removeAllRanges();
            }
            showCopyFeedback();
        } catch (err) {
            console.error('Unable to copy result', err);
        }
    }

    function downloadOutput() {
        const text = outputEl.value;
        if (!text) return;

        const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `converted-${MODE_CONFIG[currentMode].downloadSuffix}.txt`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    function handleFileUpload(event) {
        const file = event.target.files?.[0];
        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            alert('File is larger than 5MB. It may slow down the browser.');
        }

        const reader = new FileReader();
        reader.onload = (ev) => {
            const text = String(ev.target?.result ?? '');
            inputEl.value = text;
            processText(text);
        };
        reader.readAsText(file);
    }

    // Initialize UI
    initThemeToggle();
    renderMappingTable();

    btnC2L.addEventListener('click', () => setMode('cyr-to-lat'));
    btnL2C.addEventListener('click', () => setMode('lat-to-cyr'));
    inputEl.addEventListener('input', (e) => processText(e.target.value));
    clearBtn.addEventListener('click', clearText);
    copyBtn.addEventListener('click', copyToClipboard);
    downloadBtn.addEventListener('click', downloadOutput);
    fileInput.addEventListener('change', handleFileUpload);
})();

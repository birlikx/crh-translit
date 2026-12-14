(function (root, factory) {
    const api = factory();
    if (typeof module === 'object' && module.exports) {
        module.exports = api;
    } else {
        root.CrhTransliterator = api;
    }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
    'use strict';

    const VOWEL_RE = /[аеёиоуыэюяАЕЁИОУЫЭЮЯaäeıioöuüâAÄEİIOÖUÜÂ]/;
    const CYR_LETTER_RE = /[а-яА-ЯёЁ]/;
    const CYR_BOUNDARY_RE = /[\s\n\r\tъьЪЬ\-]/;
    const LAT_BOUNDARY_RE = /[\s\n\r\t\-]/;
    const FRONT_VOWELS_CYR_RE = /[еиёюяэЕИЁЮЯЭ]/;

    function buildCaseMap(lowerMap, upperOverrides = {}) {
        const map = {};
        for (const [lower, value] of Object.entries(lowerMap)) {
            map[lower] = value;
            const upperKey = upperOverrides.keys?.[lower] ?? lower.toUpperCase();
            const upperVal =
                upperOverrides.values?.[lower] ??
                (value.length > 0 ? value[0].toUpperCase() + value.slice(1) : '');
            map[upperKey] = upperVal;
        }
        return map;
    }

    // --- Data: Cyrillic -> Latin ---
    const CYR_TO_LAT_MAP = buildCaseMap(
        {
            'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd',
            'ж': 'j', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k',
            'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p',
            'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f',
            'х': 'h', 'ц': 'ts', 'ч': 'ç', 'ш': 'ş', 'щ': 'şç',
            'ы': 'ı', 'э': 'e', 'ъ': '', 'ь': '',
        },
        {
            values: { 'и': 'İ', 'ы': 'I' },
        }
    );

    const CYR_DIGRAPHS = [
        { cyr: 'Гъ', lat: 'Ğ' }, { cyr: 'гъ', lat: 'ğ' },
        { cyr: 'Къ', lat: 'Q' }, { cyr: 'къ', lat: 'q' },
        { cyr: 'Нъ', lat: 'Ñ' }, { cyr: 'нъ', lat: 'ñ' },
        { cyr: 'Дж', lat: 'C' }, { cyr: 'дж', lat: 'c' },
    ];

    // Latin homoglyphs commonly typed by mistake inside Cyrillic words
    const HOMOGLYPH_TO_CYR = {
        'c': 'с', 'C': 'С',
        'e': 'е', 'E': 'Е',
        'p': 'р', 'P': 'Р',
        'y': 'у', 'Y': 'У',
        'x': 'х', 'X': 'Х',
    };

    // Contextual Cyrillic soft vowels: [initialLower, initialUpper, medialLower, medialUpper]
    const CYR_CONTEXTUAL_VOWELS = {
        'е': ['ye', 'Ye', 'e', 'E'],
        'ё': ['yo', 'Yo', 'ö', 'Ö'],
        'ю': ['yu', 'Yu', 'ü', 'Ü'],
    };

    // --- Data: Latin -> Cyrillic ---
    const LAT_TO_CYR_MAP = buildCaseMap(
        {
            'a': 'а', 'b': 'б', 'c': 'дж', 'ç': 'ч', 'd': 'д',
            'e': 'е', 'f': 'ф', 'g': 'г', 'ğ': 'гъ', 'h': 'х',
            'ı': 'ы', 'i': 'и', 'j': 'ж', 'k': 'к', 'l': 'л',
            'm': 'м', 'n': 'н', 'ñ': 'нъ', 'o': 'о', 'ö': 'ё',
            'p': 'п', 'q': 'къ', 'r': 'р', 's': 'с', 'ş': 'ш',
            't': 'т', 'u': 'у', 'ü': 'ю', 'v': 'в', 'y': 'й',
            'z': 'з', 'â': 'я',
        },
        {
            keys: { 'i': 'İ', 'ı': 'I' },
        }
    );

    const LAT_DIGRAPHS = [
        { lat: 'ya', cyr: 'я' }, { lat: 'Ya', cyr: 'Я' }, { lat: 'YA', cyr: 'Я' },
        { lat: 'yu', cyr: 'ю' }, { lat: 'Yu', cyr: 'Ю' }, { lat: 'YU', cyr: 'Ю' },
        { lat: 'yo', cyr: 'ё' }, { lat: 'Yo', cyr: 'Ё' }, { lat: 'YO', cyr: 'Ё' },
        { lat: 'ye', cyr: 'е' }, { lat: 'Ye', cyr: 'Е' }, { lat: 'YE', cyr: 'Е' },
        { lat: 'ts', cyr: 'ц' }, { lat: 'Ts', cyr: 'Ц' }, { lat: 'TS', cyr: 'Ц' },
        { lat: 'şç', cyr: 'щ' }, { lat: 'Şç', cyr: 'Щ' }, { lat: 'ŞÇ', cyr: 'Щ' },
    ];

    // Reference mapping sections rendered in the UI
    const MAPPING_SECTIONS = {
        digraphs: [
            ['Гъ', 'Ğ'], ['Къ', 'Q'], ['Нъ', 'Ñ'], ['Дж', 'C'],
        ],
        vowels: [
            ['А', 'A'], ['Э', 'E'], ['И', 'İ'], ['Ы', 'I'], ['О', 'O'], ['У', 'U'],
        ],
        contextualVowels: [
            { cyr: 'Е', lat: 'E / Ye', note: 'Ye (initial), E (medial)' },
            { cyr: 'Ё', lat: 'Ö / Yo', note: 'Yo (initial), Ö (medial)' },
            { cyr: 'Ю', lat: 'Ü / Yu', note: 'Yu (initial), Ü (medial)' },
            { cyr: 'Я', lat: 'Â / Ya', note: 'Ya (initial), Â (soft)' },
        ],
        consonantsAtoM: [
            ['Б', 'B'], ['В', 'V'], ['Г', 'G'], ['Д', 'D'], ['Ж', 'J'],
            ['З', 'Z'], ['Й', 'Y'], ['К', 'K'], ['Л', 'L'], ['М', 'M'],
        ],
        consonantsNtoZ: [
            ['Н', 'N'], ['П', 'P'], ['Р', 'R'], ['С', 'S'], ['Т', 'T'],
            ['Ф', 'F'], ['Х', 'H'], ['Ц', 'Ts'], ['Ч', 'Ç'], ['Ш', 'Ş'], ['Щ', 'Şç'],
        ],
    };

    function isVowel(char) {
        return VOWEL_RE.test(char);
    }

    function convertCyrToLat(text) {
        let result = '';
        let i = 0;
        const len = text.length;

        while (i < len) {
            let handled = false;

            for (const d of CYR_DIGRAPHS) {
                if (text.startsWith(d.cyr, i)) {
                    result += d.lat;
                    i += d.cyr.length;
                    handled = true;
                    break;
                }
                if (text.startsWith(d.cyr.toUpperCase(), i)) {
                    result += d.lat.toUpperCase();
                    i += d.cyr.length;
                    handled = true;
                    break;
                }
            }
            if (handled) continue;

            let char = text[i];
            const prevChar = i > 0 ? text[i - 1] : ' ';

            // Normalize common Latin homoglyphs when immediately followed by a Cyrillic letter
            if (i + 1 < len && HOMOGLYPH_TO_CYR[char] && CYR_LETTER_RE.test(text[i + 1])) {
                char = HOMOGLYPH_TO_CYR[char];
            }

            const lower = char.toLowerCase();
            if (CYR_CONTEXTUAL_VOWELS[lower]) {
                const isUpper = char !== lower;
                const isInitial = i === 0 || isVowel(prevChar) || CYR_BOUNDARY_RE.test(prevChar);
                const [initLow, initUp, medLow, medUp] = CYR_CONTEXTUAL_VOWELS[lower];
                result += isInitial ? (isUpper ? initUp : initLow) : (isUpper ? medUp : medLow);
                i++;
                continue;
            }

            if (lower === 'я') {
                result += char === 'Я' ? 'Ya' : 'ya';
                i++;
                continue;
            }

            result += CYR_TO_LAT_MAP[char] ?? char;
            i++;
        }

        // Post-process palatalized lya/kya/gya -> lâ/kâ/gâ
        return result
            .replace(/lya/g, 'lâ').replace(/Lya/g, 'Lâ').replace(/LYA/g, 'LÂ')
            .replace(/kya/g, 'kâ').replace(/Kya/g, 'Kâ').replace(/KYA/g, 'KÂ')
            .replace(/gya/g, 'gâ').replace(/Gya/g, 'Gâ').replace(/GYA/g, 'GÂ');
    }

    function convertLatToCyr(text) {
        let result = '';
        let i = 0;
        const len = text.length;

        while (i < len) {
            let handled = false;

            for (const d of LAT_DIGRAPHS) {
                if (text.startsWith(d.lat, i)) {
                    result += d.cyr;
                    i += d.lat.length;
                    handled = true;
                    break;
                }
            }
            if (handled) continue;

            const char = text[i];
            const prevChar = i > 0 ? text[i - 1] : ' ';

            if (char === 'e' || char === 'E') {
                const isInitial = i === 0 || LAT_BOUNDARY_RE.test(prevChar) || isVowel(prevChar);
                if (isInitial) {
                    result += char === 'E' ? 'Э' : 'э';
                } else {
                    result += char === 'E' ? 'Е' : 'е';
                }
                i++;
                continue;
            }

            result += LAT_TO_CYR_MAP[char] ?? char;
            i++;
        }

        let softResult = '';
        for (let j = 0; j < result.length; j++) {
            const ch = result[j];
            softResult += ch;
            if ((ch === 'л' || ch === 'Л') && j > 0) {
                const prev = result[j - 1];
                const next = j < result.length - 1 ? result[j + 1] : ' ';
                if (FRONT_VOWELS_CYR_RE.test(prev) && !isVowel(next) && next !== 'ь' && next !== 'ъ') {
                    softResult += 'ь';
                }
            }
        }

        return softResult;
    }

    return {
        isVowel,
        convertCyrToLat,
        convertLatToCyr,
        MAPPING_SECTIONS,
    };
});

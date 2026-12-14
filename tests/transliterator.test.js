const test = require('node:test');
const assert = require('node:assert/strict');
const {
    isVowel,
    convertCyrToLat,
    convertLatToCyr,
    MAPPING_SECTIONS,
} = require('../src/transliterator.js');

test('isVowel matches Cyrillic and Latin vowels and excludes consonant J', () => {
    for (const v of ['а', 'е', 'ё', 'и', 'о', 'у', 'ы', 'э', 'ю', 'я', 'a', 'e', 'ı', 'i', 'İ', 'I', 'o', 'ö', 'u', 'ü', 'â']) {
        assert.equal(isVowel(v), true, `Expected ${v} to be a vowel`);
    }
    for (const c of ['J', 'j', 'q', 'ğ', 'к', 'л', ' ']) {
        assert.equal(isVowel(c), false, `Expected ${c} not to be a vowel`);
    }
});

test('convertCyrToLat handles digraphs, contextual vowels, palatalization, and homoglyphs', () => {
    assert.equal(convertCyrToLat('Гъалебе'), 'Ğalebe');
    assert.equal(convertCyrToLat('Къырымтатарджа'), 'Qırımtatarca');
    assert.equal(convertCyrToLat('КЪЫРЫМ'), 'QIRIM');
    assert.equal(convertCyrToLat('Ер ве девлет'), 'Yer ve devlet');
    assert.equal(convertCyrToLat('Аля ве Ислям'), 'Alâ ve İslâm');
    assert.equal(convertCyrToLat('Юрт ве гюль'), 'Yurt ve gül');
    // Latin homoglyphs c/e/p/y/x immediately before Cyrillic
    assert.equal(convertCyrToLat('cёз'), 'söz');
    assert.equal(convertCyrToLat('eр'), 'yer');
});

test('convertLatToCyr handles digraphs, ALL-CAPS digraphs, initial e -> э, and soft l', () => {
    assert.equal(convertLatToCyr('Qırımtatarca'), 'Къырымтатарджа');
    assert.equal(convertLatToCyr('Yaşasın'), 'Яшасын');
    assert.equal(convertLatToCyr('YAŞASIN'), 'ЯШАСЫН');
    assert.equal(convertLatToCyr('elbet'), 'эльбет');
    assert.equal(convertLatToCyr('gül'), 'гюль');
    assert.equal(convertLatToCyr('tsar'), 'цар');
    assert.equal(convertLatToCyr('TSAR'), 'ЦАР');
});

test('MAPPING_SECTIONS exports complete reference groups', () => {
    assert.equal(MAPPING_SECTIONS.digraphs.length, 4);
    assert.equal(MAPPING_SECTIONS.vowels.length, 6);
    assert.equal(MAPPING_SECTIONS.contextualVowels.length, 4);
    assert.equal(MAPPING_SECTIONS.consonantsAtoM.length, 10);
    assert.equal(MAPPING_SECTIONS.consonantsNtoZ.length, 11);
});

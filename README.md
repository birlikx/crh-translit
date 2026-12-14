# **Qırımtatar Script Converter (crh-translit)**

A fast, client-side, bidirectional transliteration tool for the Crimean Tatar language (`ISO 639-3: crh`). Converts text between Crimean Tatar Cyrillic (`crh-Cyrl`) and Crimean Tatar Latin (`crh-Latn`, 1992/2021 standard orthography) entirely in the browser.

[**Live Demo**](https://birlikx.github.io/crh-translit)

## **Features**

* **Bidirectional Conversion:** Instantly switch between Cyrillic (`crh-Cyrl`) → Latin (`crh-Latn`) and Latin → Cyrillic.
* **Smart Digraphs:** Automatically handles multi-character phonemes like `гъ` (`ğ`), `къ` (`q`), `нъ` (`ñ`), and `дж` (`c`).
* **Context-Aware Logic:**
  * Handles contextual vowels: `е` → `ye` (initial) vs `e` (medial).
  * Softness rules: `ля` → `lâ`, `кя` → `kâ`.
* **Large File Support:** Processes `.txt` files up to ~5MB using a debounced input stream to keep the UI responsive.
* **Privacy First:** No server-side processing. All text conversion runs locally in the browser.

## **Technical Details**

This project uses a deterministic state-machine approach rather than naive single-character replacement.

### **Digraph-First Priority**

The converter prioritizes digraphs before single characters to prevent collisions:

* *Input:* `гъалебе`
* *Logic:* Detects `гъ` before `г`.
* *Output:* `ğalebe` (instead of `g + ъ + alebe`).

### **Soft Vowel Heuristics**

Cyrillic often encodes two sounds (yotated vowels) or palatalization in a single letter, whereas Latin marks them explicitly:

* **Initial Position:** `Я` → `Ya` (e.g., `Ярым` → `Yarım`)
* **Post-Consonant:** `Я` → `Â` (e.g., `Аля` → `Alâ`)

## **Usage**

Since this is a static web application, no build step is required:

1. **Clone the repo**
   `git clone https://github.com/birlikx/crh-translit.git`

2. **Run locally**
   * Open `index.html` in any web browser, or
   * Serve locally with `python3 -m http.server`

3. **Run unit tests** (Node.js 18+)
   `node --test tests/*.test.js`

### **Project Structure**

```
├── index.html              # Semantic page markup & SEO metadata
├── styles.css              # Custom scrollbar & typography styles
├── src/
│   ├── transliterator.js   # Pure bidirectional crh-Cyrl <-> crh-Latn engine
│   └── app.js              # DOM bindings, theme toggle, file I/O & reference grid
└── tests/
    └── transliterator.test.js
```

## **Related Projects**

* [**birlikx/miras-quran**](https://github.com/birlikx/miras-quran) ([Live Demo](https://birlikx.github.io/miras-quran/)) — Open-source semantic Quranic study tool and dual-script (`crh-Latn` / `crh-Cyrl`) Crimean Tatar Quran dataset.

## **Contributing**

Contributions are welcome.

1. Fork the project.
2. Create a feature branch (`git checkout -b feature/your-change`).
3. Commit your changes.
4. Push to the branch and open a Pull Request.

## **License**

Distributed under the MIT License. See `LICENSE` for more information.

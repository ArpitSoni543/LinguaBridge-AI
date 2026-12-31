# LinguaBridge AI

A mobile-friendly speech and text translator with English and Hindi controls. Switch languages, tap the microphone to dictate, or select a sentence from the phrasebook. Press Enter or **Translate** to submit a new sentence. Use **Listen** to hear the result.

## Try it

- **Translate** — choose from 40 languages. Search by English name, native name or language code. The phrasebook contains 13 built-in expressions for every pair and 50 additional Hindi–English sentences. These examples run locally.
- **Conversation** — take turns on a shared device. Select the speaker, review the draft and translate. To try the quantity check, choose Hindi and English, select the blue denim request from **Phrasebook → Shopping**, then select the 50-metre reply in the other direction.
- **Order check** — enter both item names, quantity, unit and price in rupees. Listen in English or Hindi. Each edit resets the two review checks. Both are required to share. The example is a draft. No purchase, identity verification or legal approval takes place.
- **Settings** — change speech speed, enlarge text, enable automatic playback, or restrict text translation to local features. Alt+M toggles dictation. Shift+Enter adds a new line.
- **Writing assistant** — offers on-device formal rewrites if a supported browser already has the Rewriter model. A few English and Hindi phrases have labelled rule-based suggestions. Other drafts can be edited manually.

## Run locally

Use a current browser. From this directory, run `python -m http.server 8000 --bind 127.0.0.1` then open http://127.0.0.1:8000/. No installation or build step is necessary. Node 20+ can run the checks with `node --test tests/*.test.js`. For GitHub Pages, publish the root of the `gh-pages` branch. Paths are relative.

## Data and limitations

For text outside the phrasebook, the app tries the [browser Translator API](https://developer.chrome.com/docs/ai/translator-api) when present. Some browsers may offer a language pack download. Otherwise, with session permission, it can query [MyMemory](https://mymemory.translated.net/doc/spec.php) using a GET request. The provider may log or retain query text. Its [anonymous quota and supported languages](https://mymemory.translated.net/doc/usagelimits.php) limit usage. The app never calls the contribution endpoint. Avoid personal or sensitive information. No API keys are bundled. Local examples work without a translation server once the page has loaded.

Microphone access requires a secure origin and browser support. Speech recognition or playback may use browser or operating system services. Some voices and languages may be unavailable. Voice typing and playback are controlled by the device. Get both speakers' permission. The app does not store audio. Saved bookmarks and preferences are local to the browser. Other drafts and in-memory history clear on reload or after ten minutes of inactivity.

Check critical details yourself. Automatic detection compares digits and a few Hindi and English number words, and flags different lengths in adjacent turns using metres. It cannot guarantee correct numbers, units, prices, dates, negation or names. Order totals use fixed-point calculations rounded to the nearest paisa. No app has access to your private chats or phone calls through this website.

## Credits

[DM Sans](assets/font-license.txt) and [Lucide icons](assets/icon-license.txt) retain their respective licences. The application is released under the [MIT licence](LICENSE).

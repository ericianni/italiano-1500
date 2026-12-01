# What Italiano 1500 does

A phone-first study app for frequent Italian, with an optional Dante pack. Progress stays on the device (`localStorage` key `italiano1500.v1`). There is no account and no server. You mark answers right or wrong only.

## Cards

Each word has two cards: Italian to English, then English to Italian. On the second card you can type the Italian; the box says “Type Italian (optional).” Nouns are shown with their article. The rank shows as #12. Right and wrong follow a Leitner schedule: a right answer waits longer each time (1, 3, 7, 14, 30, 60, then 120 days); a wrong answer comes back soon. New words arrive in frequency order, 10 a day unless you change that. A session stops at 30 cards. The button says “Start (30 cards)” when more than 30 are waiting. You can stop anytime; the line reads “Stop whenever you like — every answer is saved.” During a session it reads “Stop — progress is saved.”

A Quick quiz link sits on the progress card while flashcards are still due, and a Quick quiz button sits beside “Learn 5 more words” when they are done. It asks for the English meaning of ten words drawn from the most frequent 100, 250, 500, or the whole list. The result does not move a card or change the schedule. When the day’s cards are done, the screen is the done card (with Learn 5 more words and Quick quiz), then Today’s goals, then the progress card.

## Today’s goals

The Cards tab shows two daily counts: new words, and drill answers as N / 20. Both keep counting past the goal and show a check once it is met (8 / 5 ✓, 27 / 20 ✓). The drill count is the same on Drills. Each bar fills and then stays full. The drill line is only a count. It is not a link.

## Learn

Eleven short grammar lessons. Tables are built by the same morphology engine that grades drills. A lesson can send you into a matching drill set.

With the Dante pack on, Learn adds “Dante’s Italian,” then “Reading Dante’s word order,” then one reading for each canto of the Inferno. Each canto has a sentence or two of plot, then two or three tercets quoted from the stored text, with a word-by-word gloss, a prose-order line (the same words in ordinary Italian order), and a plain English line. An underlined word opens that card. These readings have no quick check. The page uses the Descent theme: parchment, a dark header, and a moderate ember glow.

## Drills

Free practice, separate from the card schedule.

- **Type:** you type the form.
- **Identify:** you tap tense and person, or gender and number.
- **Mix:** half of each.

Questions lean toward forms you miss, have not tried, or have not seen lately. A miss can come back once later in the same set, with another word. Weak spots lists the lowest recent accuracy (under 85%).

**Sentences in drills** stay off until you turn them on. Then about one question in seven is a short Rome-trip sentence made only from words you have already seen. The sentence is never followed by another sentence.

**Ask “And…?”** lives on the How to answer card, under the Type / Identify / Mix choice, and it stays visible. Some forms have more than one reading (*sono*: io or loro). Any one is right. If the setting is on, you can name the others; skipping is free.

What to drill shows how many words and forms you have seen so far. Opening it lists the form chips, then sentences, then how many questions are in a set, then Done. The line under Done says the choices are saved automatically. The cheat-sheet button reads “Cheat sheet — verb and noun tables,” and the sheet opened from a drill closes with “Back to drill ✕.”

**Accents** are a setting on About. With Accents count, *citta* for *città* is wrong. You can still tap Count as correct.

**Audio** uses the device’s own Italian voice. Nothing is downloaded. A speaker button sits beside Italian that is already on the screen: the Italian side of a card, a word in the list and its detail, the Italian headword in a drill and the form shown after you check, example words in a lesson, and a Dante line or its prose order. It does not sit on an English prompt before you have answered, so it cannot speak the hidden Italian. Tap to play. It never plays by itself. Audio is on unless you turn it off under Settings. If this device has no Italian voice, the tap says to add one in the device’s text-to-speech settings. The cheat sheet has no speakers. Latin will get the same buttons once Latin audio is approved. Audio is web-only for now: the Android app’s web view has no speech engine, so the Android app hides the Audio setting and every speaker button.

## Cheat sheet

The same tables as the lessons, in one place: articles, plurals, adjectives, verb groups, and irregulars. Each table shows the whole form. The line at the top says “Tap a heading to open it.” The section chips sit inside the card, and each heading has its own arrow.

## Words

Search Italian or English. Filter by type, including Articles (*il*, *un*, and the other articles). Sort by frequency or A–Z. On a narrow screen the type filter and the sort each take their own row, so they stay inside the card. The list shows 200 rows at a time, then “Show more (N left).” Tap a word to test it without saving. With the Dante pack on, those words sit under a Dante: Inferno heading, names under Names, and you can sort by canto (first appearance).

## Settings

The tab subtitle is “About & settings.” The page is Settings, then Your progress (Export progress, Import, Reset), then How it works, Word packs, credits, and Your privacy (the same order as Latin 1400).

Your progress is stored only on this device. Export a copy to back it up or move it to another device. The file is named italiano1500-progress-YYYY-MM-DD.json and is marked as an Italiano 1500 export. The date is the calendar day on this device, not UTC. If the device can share a file, Export opens the share sheet with a .txt copy of that same file. Otherwise it downloads the .json file. A cancelled or failed share downloads the file instead. Import accepts .json and .txt. It replaces the progress on this device only after you confirm, and only if the file is an Italiano 1500 export with cards. A Latin file, a file with no app name, or a file that is not progress is turned away. Reset erases progress and forgets the date of the last saved copy. When a copy is recent, the card shows “Last saved copy:” and the date. After 14 days, or if you have progress and have never saved a copy, it asks you to export one. On the web, under the buttons, a short note explains how to add the app to the home screen. The installed Android app hides that note. After the word list loads, the app asks the browser to keep the saved data. There is no extra message for that.

Your privacy says the app has no accounts, ads, or tracking. Progress stays on this device and leaves only if you export or share a copy. Under that note are a “Privacy policy” link to privacy.html, a short public page that says the same in more detail (no data collected, no accounts or analytics, progress only on the device, the feedback form is Google’s, contact through GitHub issues), and “Send feedback or report a mistake,” which opens a Google Form in a new tab. The form is run by Google. The service worker precaches privacy.html, so it opens offline. The credits card ends with “Free to use and share.” just above “Made by Eric Ianni.”

Settings follows Latin 1400’s order: a Pack menu, then Appearance, then “New words per day,” then the accent switch and its note, then Audio (web only; hidden in the Android app). Under the pack menu: “The core word list is always included. One added pack can be on at a time.”

Appearance is Auto, Light, or Dark. Auto is the default and follows the device. Light keeps the parchment or the ordinary page. Dark uses Espresso for the core list and Inferno night while Dante is on. The choice is saved with the rest of the settings, including in an exported copy. The browser bar color changes with the look. Right and wrong answers that fill a button use dark ink in a dark look, so the words stay readable.

**Pack** is one choice, not a switch per pack:

- Modern Italian (core only). This is the default, including for anyone who already has progress.
- Dante: Inferno.

Choosing a pack loads it immediately and stays on About. Core stays on either way. The Word packs card below still lists what is installed. A future pack such as Rome would be another choice in the same menu.

## Dante pack

When that choice is on, cards add lemmas from the Inferno that are not already in the core 1,500 and that occur at least three times, plus names (Virgilio, Caronte, and the rest) in their own group. Each card has an English gloss in Dante’s sense, the Inferno count, and the first canto and line. An archaic spelling can carry a short modern note (*disio* = desiderio).

Drills use a Dante word only when the morphology engine can build the form. Other Dante words are marked not in form drills, instead of showing a made-up form. Names are not drilled.

About shows the Dante text and dictionary credits, and the line “Dante: Inferno adds words from the poem, and a short reading for each canto,” only while the pack is on.

Learn, while the pack is on, adds Dante’s Italian, a word-order lesson, and cantos I–XXXIV. The lines are quoted from the stored Inferno text, and each tercet has a prose-order line. The Descent theme (parchment page, dark header, moderate ember glow, Inferno tab icons) is on only then. With the pack off, the app keeps its ordinary look.

Lemmas that occur once or twice, and are not in the core list, are written out in `docs/dante-excluded.md`. They are not cards.

## Offline and the installed site

The site is a PWA. A service worker precaches the app, including the Dante pack files, so it opens with no network. The cache name changes when the app changes, and the new copy takes over on the next open. The live site is https://ericianni.github.io/italiano-1500/.

On a wide screen the layout matches Latin 1400. From 720px the tabs move to a bar across the top. From 1180px they sit in a left sidebar, and the cheat sheet and the word list use two columns. Below 720px the phone layout is unchanged.

## Android

The same files can be wrapped as an Android app (`com.ianni.italiano1500`). The Play Store bundle is versionCode 3, versionName `1.0`. The already-released sideload APKs used the old package `io.github.ericianni.italiano1500` (versionCode 2, versionName `v30-android-2`, release v30-android-2, cache v30). Because the package ID changed, the Play app is a separate app from those sideload APKs and cannot update them in place. Anyone who wants to keep progress should export a backup from the old app and import it in the new one. About shows Version 1.0, the same number as the Android version name; later releases use 1.1, 1.2, and so on. The Play version code must rise with each Play upload. The service worker cache name (currently italiano1500-v31) is internal and is not shown to users. The APK is built and signed on the maintainer’s computer. This web release does not build a new APK. Inside the wrapper the service worker is not used, because the pages are already in the app. The Android app has no audio: the Audio setting and speaker buttons are hidden there.

## Intended differences from Latin 1400

The layout, daily counters, Pack menu, Quick quiz, And…? placement, and the 1180px sidebar match Latin 1400. The differences below are on purpose.

**Language.** The forms are Italian. Accents count unless Settings says Accents optional. Latin’s macrons are optional unless Require macrons is on. Noun cards show the article. Drills practice verb forms, articles, and adjective agreement. Tables show the whole form. The cheat sheet says “Tap a heading to open it,” and the Drills button says “Cheat sheet — verb and noun tables.” There is no “And…? across parts of speech” switch, and a typed alternate is not marked as an accepted alternate. Sentences in drills use the Rome-trip lexicon. There is no separate Sentences page.

**Dante: Inferno.** This is the added pack. It adds Inferno lemmas and names, a reading for each canto with a prose-order line, and a By canto sort. While it is on, the Descent theme is on: parchment, a dark header, a moderate ember glow, and the Inferno tab icons. New Dante words come after the core list. They are not woven into the day’s new words the way Church Latin words are.

**Audio.** Italian has speaker buttons on the web (device voice). Latin has no audio yet; its voice is still being chosen.

**Flashcard time estimate.** “Today’s flashcards · about N min” uses 12 seconds per card in Italian. Latin uses 8 seconds per review and 15 per new word, so the same 10 new words read “about 2 min” here and “about 3 min” in Latin.

**Look.** The wordmark stays “Italiano 1500,” in Georgia and green. Both apps have Appearance: Auto, Light, or Dark. The Italian dark looks are Espresso for the core list and Inferno night for Dante. There is no frame around the page. The Dante header is a bar, and its contents sit below the screen’s safe area.

## Known gaps

- The Inferno text is Project Gutenberg eBook #997, public domain in the United States, checked against the standard 4,720-line numbering. It is not Petrocchi’s critical edition.
- 204 Dante words are marked not in form drills. Those are names, adjectives, and spellings the morphology engine would grade with a modern pattern the line does not use.
- A few cards still mix two uses. *scorta* is both “escort” and “seen.” *lasso* is both “weary” and “alas.” *latino* also includes the surname Latino. The title Count occurs only twice, so it is not a card. *là ’ve* is *dove*, “where,” and is not a separate card.
- The Android app has no audio. It needs a native text-to-speech add-on, which is not built.
- Sentence drills use the Rome-trip lexicon only. They do not draw Dante pack words.
- Words that occur only once or twice in the Inferno are listed, not taught.

## Not built yet

- Audio in the Android app
- Purgatorio and Paradiso
- A Rome pack

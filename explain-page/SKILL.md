---
name: explain-page
description: Explains anything as one easy, picture-filled HTML page that opens in a browser. Use whenever the user asks to explain, teach, break down, walk through, compare or summarize something, asks "how does this work" or "what is this", asks for a page, a document or an HTML about a topic, a codebase, a ticket, a tool or research results, or says "explain page". Do not use for code changes or for a quick one-line answer.
---

# Explain page

Make one HTML file that teaches the subject so well that the reader can explain it to someone else. It opens with a double click and works without internet.

The look is finished. You write the words and the drawings. `example.html` in this folder is the bar: open it and read it before your first page, and match its tone, length and drawings.

## Steps

1. **Learn the subject first.** Read the real code, files, tickets or documents. For outside facts use official sources and link them. Could not look something up? Say on the page that it is from memory and unchecked. Never invent a source.
2. **Find the answer.** Ask: what is the one thing the reader must walk away with? That becomes the headline.
3. **Plan 6 to 9 sections.** One idea each, in the order a beginner needs them. Give each section one picture.
4. **Make the file:** `node <this folder>/page.js new <name>.html`. No Node? Copy `template.html`. Save it where the user asked, or in the current folder. Do not add it to git.
5. **Fill it.** Change only the `<title>` and what is between `PAGE START` and `PAGE END`. Never touch the styles or scripts.
6. **Check it:** `node <this folder>/page.js check <name>.html`. Fix every line that says FIX. Rewrite the weak part, never cheat the check. Without Node, go through the numbers under "Limits" by hand.
7. **Look at it** in a browser if you can, in light and dark. Does any text touch a line, leave its box or sit on other text? Fix it. If you could not look, say so.
8. **Read it once more as a beginner.** Would they stop anywhere and think "what does that mean"? Finish that thought.
9. **Answer in chat** with two lines: where the file is, and the main point. Never repeat the page in chat.

## How it sounds

Write like a smart friend who explains something across a table to a person who has never heard of it. Think of a curious 10-year-old: tiny words, short sentences, one idea at a time. Never childish, never "let me teach you".

- **Start from zero.** Say what the thing is and why it exists before anything else.
- **Every new thing gets a comparison** from daily life. "A cache is like keeping milk in your fridge instead of driving to the store each time."
- **Explain a hard word the moment it shows up**, in brackets: "an API (a way for two programs to talk to each other)". Do it even when it feels like too much.
- **After each fact, say what it means for the reader.** Not "the limit is 50 requests". Write "the limit is 50 requests, so a busy page can hit it in a minute".
- **Use a small made-up story** with real numbers when something is abstract. Say that you made it up.
- **Headings carry the story.** Reading only the headings should give the whole answer. "Writing code got quick. Nothing else did", never "Overview".
- **Be honest.** Say what you checked, what is your own opinion, and what you could not find out. Give the weak sides too.
- **Bold one short phrase** in a paragraph at most.
- Use everyday contractions (it's, don't). No long dashes, no emoji, no office words, no hype.

## Order of the page

1. The small top line: subject and date.
2. `h1`: the answer in plain words. One part may be green with `<em>`.
3. `deck`: the whole answer in two or three short sentences.
4. Sections. Each one: `h2`, two or three short sentences, one picture.
5. If the subject is something people do (set up, repair, cook): numbered steps, one action each.
6. What to watch out for, and what you could not check.
7. `bottom`: the one thing to remember. Under it `src`: the sources as links, if you used any.

The page only explains. It is not a message or a report to the person who asked: no to-do box, no "nothing to do", no "what I need from you", no questions to answer, no answer buttons, no progress news. A question for them belongs in the chat.

## Limits

| What | Limit |
|---|---|
| Average sentence | 12 words |
| One paragraph | 45 words |
| Whole page | aim under 600 words, never over 900 |
| Pictures | at least 8 |
| Text inside a drawing | font-size 16 or more in a drawing 640 wide |

Too long? Cover fewer things. Never cut an explanation to fit. If the user asks for a long or deep page, add `--long` to the check: only the word total goes away, the other limits stay.

## Pictures

Every picture must show something words can't: an order, a size, a before and after, a choice, a loop. A drawing that only repeats the sentence above it gets cut.

- **Show the real thing when it exists**: a screenshot of the actual screen, page or result. Put it inside the file as `data:image/jpeg;base64,...`, about 1000 pixels wide.
- **Draw the rest** as SVG with `viewBox="0 0 640 HEIGHT"`. Copy the patterns from `example.html`: steps in a list, boxes with arrows, before and after bars, two things side by side, a table of cards, a sample document.
- **Colors only from the page**, so light and dark both work: `var(--tx)` text, `var(--mut)` quiet text, `var(--card)` box fill, `var(--line2)` quiet lines, `var(--blu)` normal, `var(--grn)` good, `var(--amb)` careful, `var(--red)` bad.
- Boxes have `rx="14"` and `stroke-width="3"`. Few words per box, with air around them. About 50 letters at size 18 fill the full width.
- Each drawing has an `aria-label`. Each picture has a caption that says what it proves.

## Parts you may use

```html
<div class="nums"><div class="num g"><div class="n">84%</div><div class="l">what this number means</div></div></div>
<div class="fig"><svg viewBox="0 0 640 200" role="img" aria-label="..." style="width:100%;height:auto;display:block">...</svg><div class="cap">...</div></div>
<div class="fig"><img src="data:image/jpeg;base64,..." alt="..."><div class="cap">...</div></div>
<div class="sowhat"><h4><span class="chip ok">Proven</span> ...</h4><p>...</p></div>
<div class="bottom"><h3>The bottom line</h3><p>...</p></div>
<p class="src">Sources: <a href="https://...">name of the page</a></p>
```

`num` takes `b` blue, `g` green, `a` amber or `r` red, four numbers at most. `sowhat` can add `warn` or `bad`. Chips: `ok` for Proven (you saw the evidence), `mb` for Likely or My take, `no` for Not true. Normal `h2`, `h3`, `p`, `ul`, `ol`, `table` and `code` are styled too.

## Private things stay private

The page is one file on this computer. Do not upload, publish or commit it, and do not send its content to an online tool, unless the user asks for exactly that. Never put passwords, keys or customers' personal data in a page.

# Explain page

A skill for Claude Code, Devin and other coding agents that read `SKILL.md` folders. Ask it to explain something, and it writes one easy, picture-filled page that opens in your browser.

See how a page looks: download [`explain-page/example.html`](explain-page/example.html) and double-click it.

## Put it on your computer

**The easy way.** Paste this to your agent:

> Download https://github.com/jonwhitmer/explain-page and copy its explain-page folder into the folder in my home folder where you look for skills (.claude/skills for Claude Code, .agents/skills for Devin). Then tell me if you can see the skill.

**By hand.**

1. Press the green **Code** button on this page, then **Download ZIP**. Unpack it.
2. Copy the inner `explain-page` folder (the one with `SKILL.md` in it) to:
   - Claude Code: `.claude/skills/explain-page` in your home folder
   - Devin: `.agents/skills/explain-page` in your home folder
   - Your home folder is `~` on a Mac and `C:\Users\YOUR-NAME` on Windows
3. Start a new chat.

## Use it

Just ask: "Explain how our login works." Or name it: `/explain-page how our login works`.

You get one HTML file. It has a light and a dark look and a Listen button that reads it aloud. It needs no internet and no other program.

## What is inside

| File | What it does |
|---|---|
| `SKILL.md` | Tells the agent how to write and draw |
| `template.html` | The finished look. Never changed by the agent |
| `example.html` | A finished page the agent copies the style from |
| `page.js` | Makes a new page and checks it. Needs Node, a free program many developers already have. Without it the skill still works, but the agent checks by hand |

## Good to know

- The page stays on your computer. The skill uploads nothing. The agent you use still reads what you give it, so follow your company's rules.
- The Listen button only uses voices that are on your own computer.

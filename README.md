# SafeNotes

Locked notes. No login. Any PC.

**Live site: https://notesafe.vercel.app/**

SafeNotes is a simple, private notes app. There is no account, no email, no signup. You enter one code, and that code opens your notes — on any PC, from anywhere.

## How to use it

1. Open https://notesafe.vercel.app/
2. Enter a code. It can be a word, a phrase, anything you can remember — for example `whati'mhavingfordinnertonight33344456`
3. Press **Open**.
   - If the code is new, you get an empty notes space. That is how you start.
   - If the code was used before, your notes saved under that code load.
4. Write a note and press **Save**. Add more notes with **New note**.
5. Press **Lock** when you are done, to forget everything on that device and go back to the code screen.

To open the same notes on another PC, just open the site there and enter the same code.

## One rule to remember

**Forgot the code = notes lost.**

There is no password reset, no recovery email, and nobody — not even the site owner — can recover a note if the code is forgotten. Pick a code you will remember, and do not use an obvious one: anyone who knows or guesses your exact code can open those notes. That is how password-only notes work — the code is both the key and the address.

## How it works

### The code is the key

- The code you type is never sent to the server. The browser computes `SHA-256(code)` and only that hash is used to find your notes.
- Your notes are encrypted **in your browser** before anything leaves your device:
  - **AES-GCM-256** encryption
  - Key made from your code with **PBKDF2-SHA-256, 200,000 rounds**
  - A fresh random salt and IV for every save
- Only the encrypted text (`{v, salt, iv, ct}`) is saved online. The server never sees your code or your notes. Titles are encrypted together with the note body — nothing is stored in plain text.

### The server only stores locked boxes

- Hosting: **Vercel** (static site + serverless functions)
- Storage: **Vercel Blob**
- `api/save.js` — saves your encrypted notes under your code's hash
- `api/open.js` — loads the encrypted notes for your code's hash

Every save writes a new vault file (`vaults/<hash>/<timestamp>-<random>.json`) holding your full note list. Nothing is ever overwritten or deleted, so a save can never wipe your notes — the newest vault is always complete.

### What the server can and cannot do

- It can: store encrypted notes and return them when the right code hash is given.
- It cannot: read your notes, recover a forgotten code, or tell who wrote a note. There are no accounts, so there is nothing to look up.

## Run it yourself

This project is a plain static site plus two Vercel serverless functions. No build step.

```bash
# 1. Clone it
git clone https://github.com/ant4ricksh/Safenotes.git
cd Safenotes

# 2. Install the one dependency (@vercel/blob, used by the API functions)
npm install

# 3. Deploy to Vercel
vercel deploy --prod
```

You will need a Vercel Blob store connected to the project — Vercel creates the `BLOB_READ_WRITE_TOKEN` environment variable for you when you connect one. The token stays on the server only; it must never be put in the client code.

### Files

| File | What it does |
| --- | --- |
| `index.html` | The whole UI: one code box, then the notes space |
| `style.css` | White theme, clean and readable on phone and PC |
| `app.js` | Encryption, save/open, notes list and editing — all in the browser |
| `api/save.js` | Serverless function: stores the encrypted notes in Vercel Blob |
| `api/open.js` | Serverless function: returns the encrypted notes for a code hash |
| `package.json` | `@vercel/blob` dependency, ES modules |

## Security notes

- Use a long, unique code. Short or common codes (`1234`, `password`, your name) can be guessed.
- Do not share your code with anyone you do not want reading your notes.
- Your notes are as safe as your code. If someone learns the code, change it by copying your notes to a new code and deleting the old ones.
- The site uses HTTPS. Your code and notes are encrypted before they leave your browser, and the connection itself is encrypted too.

## Built by

Antaricksh Dev — B.Tech CSE (AI & ML), Presidency University.

## License

MIT — see [LICENSE](LICENSE).

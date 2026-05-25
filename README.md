# Script Length

Estimate how long a video script will take to read aloud, based on word count and words per minute (wpm).

## Run locally

```bash
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080).

Or open `index.html` directly in your browser.

## How it works

- **Words** — non-empty tokens separated by whitespace; `[notes]` and `---` divider lines are excluded from the count
- **Clean script** — removes those lines from the editor
- **Render to markdown** — preview the script as markdown (notes → blockquotes), copy, or download
- **Duration** — `words ÷ wpm`, shown as minutes and seconds
- **WPM** — default 120 (conversational). Use 130–140 for slower delivery, 160+ for faster.

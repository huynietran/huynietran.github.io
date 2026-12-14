# Pixel trainer portfolio

A handheld-RPG-menu personal site. No build step and no dependencies apart from two Google Fonts.

## Edit your content
Everything lives in **`js/data.js`**: name, school, major, links, experience, projects, skills, badges and about text.
All sprites are generated, so you never need to draw anything.

- **Experience** (`experience`): `level` shows as *Lv.* (months in the role, say). `current: true` adds a NOW tag. `moves` are your accomplishments.
- **Projects** (`projects`): any `status` containing "Shipped" counts as *owned* (gets the ball icon). To use a screenshot instead of a sprite, add `image: "img/myproject.png"`.
- **Skills** (`pockets`): `level` runs from 1 to 5. Icons: `disc`, `potion`, `gear`, `key`, `medal`, `berry`, `chip`, `scroll`.
- **Badges**: up to 8. Shapes: `star`, `shield`, `diamond`, `hex`, `circle`, `drop`, `bolt`, `leaf`.
- **Résumé**: set `links.resume`, or drop a `resume.pdf` next to `index.html` and use `"resume.pdf"`.

- **Title card**: `titleTop`, `titleMain`, `titleSub`. `partnerSeed` is any word; each one generates a different glowing creature.
- **Music**: original chiptune in `js/music.js`, written as note names (one token = one 8th note, `~` holds, `-` rests). Browsers only start audio after the visitor clicks or presses a key, so it begins at Press Start. Visitors can toggle it with the ♪ button, in Options, or with the M key.

## Run locally
```
python -m http.server 8000
```
Then open http://localhost:8000.

## Deploy
Push the folder to a GitHub repo and turn on **Settings → Pages**. Netlify, Vercel and Cloudflare Pages also work.

## Controls
Arrow keys move, Enter or Z selects, Esc or X goes back. Mouse and touch work too. URLs: `#menu`, `#experience`, `#projects`, `#skills`, `#about`, `#save`, `#options`.

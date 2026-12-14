# CHEM-1000 Final Exam Study Site

Step-by-step, visual study lessons for every CHEM-1000 topic (Chemistry for the Built Environment, Prof. Y. Poya): Topics 1–6 and 8–12. Plain HTML, CSS, and JavaScript, with no build step needed.

## Put it on GitHub Pages

1. Create a new repository on GitHub (for example `chem-final`).
2. Upload **everything in this folder** to the root of the repo: all the `.html` files, the `assets/` folder, and `.nojekyll`.
   - On github.com: **Add file → Upload files**, then drag in the files and the `assets` folder.
   - `.nojekyll` is a hidden file. If your computer hides it, it's safe to skip.
3. Go to **Settings → Pages**. Set **Source: Deploy from a branch**, **Branch: main**, folder **/ (root)**, then press **Save**.
4. After about a minute, the site is live at `https://<your-username>.github.io/chem-final/`.

## What's inside

| Page | What it is |
|---|---|
| `index.html` | Home: all 11 topics with saved progress |
| `unit1.html` … `unit12.html` | Step-by-step lessons (there's no Topic 7 in the course) |
| `final.html` | 77-question practice exam, filterable by topic (`final.html#u4` = Topic 4 only) |
| `tools.html` | Periodic table with a shell diagram for every element, plus molar mass, sig fig, and pH calculators |
| `cheatsheet.html` | Every key fact on one printable page |
| `assets/` | Shared styles, scripts, and element data |

Progress is saved in the browser (localStorage), so each device keeps its own.

## Editing

The lesson pages are generated from `src/uN.html` by `build.py` (`python3 build.py`). You can also just edit the `unitN.html` files directly.

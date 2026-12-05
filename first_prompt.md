# First prompt for Claude Code

Setup (once):
1. Create a new folder, e.g. `the-rail`, and open it in VS Code.
2. Put `CLAUDE.md` in the project root.
3. Create `/reference` and save the two reel screenshots there.
4. Create `/assets/raw` and put your 18 images there, named `01-trousers.png`, `01-shirt-front.png`, `01-shirt-back.png`, then `02-...` to `06-...`.
5. Open the Claude Code panel in VS Code, switch to Plan mode, and paste the prompt below.

---

Read CLAUDE.md fully, then look at the screenshots in /reference and the images in /assets/raw.

Do build-order step 0 and step 1 only:

Step 0: write scripts/cutout.py and scripts/contact-sheet.py as described in CLAUDE.md, run them, and show me the contact sheet. Tell me which cut-outs have bad edges. Stop and wait for my OK before step 1.

Step 1 (after I approve): scaffold the Next.js app (App Router, TypeScript strict, Tailwind, Framer Motion) and build a static rail with the 6 shirts using the cut-outs. Use CSS 3D perspective, drag/scroll and arrow-key browsing, the counter, and the hint line. Hardcode the 6 outfits from the seed table in CLAUDE.md for now. No Supabase yet.

Before writing code, give me a short plan: the files you will create, the component structure, and anything in CLAUDE.md that is unclear or that you want to change. Then wait for my approval.

Do not copy the look of the reference screenshots. Use their mechanics and build the original identity described in CLAUDE.md.
---
name: pr-evidence
description: "Show in a pull request description that a screen change works, with captioned screenshots and a sharp, subtitled recording. Use when a PR changes a screen, or for /pr-evidence."
---

# PR evidence

A change to a screen needs captioned screenshots in the PR description itself. If it has steps, such as a click, a form or a save, it also needs a recording with subtitles. A change with no screen says "No screen change."

## Prepare the page

- Use made-up data that looks real, and reset it before each take. Never show customer data.
- Log in and open the page before you record, so the recording starts at the change.
- Hide developer toolbars. Add the hiding style on `DOMContentLoaded` from `page.addInitScript`, which survives reloads.

## Take screenshots

- Use a 1440 x 900 window at `deviceScaleFactor: 2`.
- Show before and after at the same size with the same data. Add the empty, error, narrow and dark views that the change affects.
- Crop to the part that changed when a full page hides it.

## Record with subtitles

[`scripts/record.cjs`](scripts/record.cjs) records at double resolution, shows the pointer and each click, and puts subtitles in a bar below the page. It needs `ffmpeg` with libass and a Playwright that has `page.screencast`.

```js
const { chromium } = require("playwright");
const { record } = require("<this skill's folder>/scripts/record.cjs");
(async () => {
    const browser = await chromium.launch({ args: ["--force-device-scale-factor=2"] });
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
    const page = await context.newPage();
    await page.goto(url);
    await record(page, "/tmp/evidence/move-delivery", async (say) => {
        await say("A manager moves the delivery to 9 January");
        await page.getByRole("button", { name: "Move" }).click();
        await say("The new date stays after a reload");
        await page.reload();
    });
    await browser.close();
})();
```

Run the script where `playwright` resolves, or set `NODE_PATH` to the folder that holds it. Create the output folder first. You get an `.mp4`, a `.gif`, and one `-check` picture per subtitle.

- Keep the launch flag. Without it, the page fills a quarter of the video.
- Write each subtitle as one sentence of up to 12 words that says who does what, or what to notice.
- Record one flow in under 30 seconds. Type with `pressSequentially(text, { delay: 120 })`.

Then open every `-check` picture. The text must be easy to read, the subtitle must match the page, and the change must be visible.

## Host the files

If `gh pr edit --attach` works, use it. Otherwise commit the files to a branch that holds only pictures, which keeps them out of the PR's diff. `--orphan` needs git 2.42 or later:

```bash
git worktree add --orphan -b <topic>-media /tmp/<topic>-media
cp /tmp/evidence/*.png /tmp/evidence/*.gif /tmp/evidence/*.mp4 /tmp/<topic>-media/
cd /tmp/<topic>-media && rm -f *-check*.png && git add . && git commit -m "Add evidence for <topic>"
git push -u origin <topic>-media
git rev-parse HEAD
```

Link to that commit. Add new takes as new commits, and never delete or force-push the branch, because the PR's pictures would break.

## Add them to the description

Put a caption in italics right after each picture and say what to look at. Alt text and table headers don't count as captions. End a recording's caption with "Has subtitles." GitHub shows an `.mp4` from a branch only as a link, so embed the gif and link the mp4.

```markdown
| Before | After |
| --- | --- |
| ![Old list](https://github.com/<owner>/<repo>/blob/<commit>/before.png?raw=true)<br>*The list shows no due date.* | ![New list](https://github.com/<owner>/<repo>/blob/<commit>/after.png?raw=true)<br>*Each kit now shows its due date.* |

![Moving a delivery](https://github.com/<owner>/<repo>/blob/<commit>/move-delivery.gif?raw=true)
*A manager moves a delivery, and the new date stays. Has subtitles. [Sharper video](https://github.com/<owner>/<repo>/blob/<commit>/move-delivery.mp4)*
```

Open the PR afterwards and check that every picture loads.

---
name: pr-evidence
description: "Write a short pull request description that opens with why the change is needed and proves that it works, with captioned screenshots and a sharp, subtitled recording for screens. Use when opening or updating a PR, or for /pr-evidence."
---

# PR evidence

## Write the description

Someone new to the work should understand it in one read, in under a minute. If the repo has a template, keep its headings and put the why first under the first one.

```markdown
**Why:** Library members only learn that a book is due by logging in. In March, 40 of 90 late members told the desk they had forgotten. [Request](link).

**What changes:** Members get an email two days before a book is due. It is off until we turn on the flag.

**How do you know this works?** Pictures or a before and after first, then up to four results.

**Not checked:** members with two email addresses.

<details><summary>More detail</summary>

Edge cases, commands, and links to long tables and design docs.

</details>
```

- **Open with why.** Say in 1 to 3 sentences who has the problem, what happens today and what it costs. Use one real number or event if there is one, never an invented one, and link the request.
- "Needed for the next part" is not a why. For one part of a stack, give the why of the whole feature, then what this part does for it.
- If you can't find a convincing why, don't dress it up. Recommend to the owner that you close or park the PR, and say why.
- Report results, such as "40 of 40 old loans got the right date", not the names of tests. Say plainly what was not checked. Never include customer data.
- Keep it to 200 words outside `<details>`, not counting pictures and captions. A migration, flag, merge order or risk that a reviewer must know stays in view.
- Leave out notes on your process and approvals. Name a merge order or a merge blocker only when a reviewer must act on it.

Then give only the title and description, with its pictures, to a fresh agent that knows nothing about the work. Ask why the change is needed, what changes, and what convinces it. If it can't answer, fix the description. If the why itself is weak, recommend closing or parking the PR.

## Show the evidence

A change to a screen needs captioned screenshots in the PR description itself. If it has steps, such as a click, a form or a save, it also needs a recording with subtitles. A change with no screen says "No screen change." next to its results.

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

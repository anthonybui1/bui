// Records a page at double resolution, with a subtitle for each step burned in below the page.
// Launch with chromium.launch({ args: ["--force-device-scale-factor=2"] }) and open a context with deviceScaleFactor: 2.
// record(page, "out/name", async (say) => { await say("What happens in this step"); await page.click(...); })
const run = require("util").promisify(require("child_process").execFile);
const fs = require("fs");
const stamp = (ms) => new Date(ms).toISOString().slice(11, 22);

async function record(page, out, steps) {
    const { width, height } = page.viewportSize();
    const lines = [];
    await page.screencast.start({ path: `${out}.webm`, size: { width: width * 2, height: height * 2 }, quality: 100 });
    await page.screencast.showActions({ cursor: "pointer", fontSize: 1, duration: 700 });
    const start = Date.now();
    // Shows a subtitle, and waits long enough for people to read it before the step runs.
    const say = async (text) => {
        lines.push({ at: Date.now() - start, text });
        await page.waitForTimeout(Math.max(2000, text.split(" ").length * 330));
    };
    await steps(say);
    await page.waitForTimeout(2000);
    const end = Date.now() - start;
    await page.screencast.stop();

    // The subtitles sit in a dark strip below the page, so they never cover it.
    const strip = 160, w = width * 2, h = height * 2 + strip;
    const events = lines.map((line, i) => `Dialogue: 0,${stamp(line.at).slice(1)},${stamp(lines[i + 1]?.at ?? end + 5000).slice(1)},S,,0,0,0,,${line.text}`);
    fs.writeFileSync(`${out}.ass`, `[Script Info]\nPlayResX: ${w}\nPlayResY: ${h}\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,Alignment,MarginL,MarginR,MarginV\nStyle: S,Inter,60,&H00FFFFFF,2,60,60,46\n\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n${events.join("\n")}\n`);
    const ff = (...args) => run("ffmpeg", ["-v", "error", "-y", ...args]);
    const subtitled = `pad=${w}:${h}:0:0:0x111827,ass=${out}.ass`;
    await Promise.all([
        ff("-i", `${out}.webm`, "-vf", subtitled, "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${out}.mp4`),
        ff("-i", `${out}.webm`, "-vf", `fps=6,${subtitled},scale=1280:-1:flags=lanczos,split[a][b];[a]palettegen=max_colors=128:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle`, `${out}.gif`),
    ]);
    // One still per subtitle, taken as it ends, for checking the result.
    await Promise.all(lines.map((line, i) => ff("-ss", String(((lines[i + 1]?.at ?? end) - 300) / 1000), "-i", `${out}.mp4`, "-frames:v", "1", "-update", "1", "-vf", "scale=1440:-1", `${out}-check${i + 1}.png`)));
    for (const ext of ["mp4", "gif"]) console.log(`${out}.${ext}`, (fs.statSync(`${out}.${ext}`).size / 1e6).toFixed(1), "MB");
}
module.exports = { record };

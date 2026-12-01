import fs from "node:fs/promises";
import path from "node:path";
import vm from "node:vm";
import { spawn } from "node:child_process";

const root = path.resolve(import.meta.dirname, "..");
const appPath = path.join(root, "dist", "app.js");
const outRoot = path.join(root, "dist", "assets", "voice");
const edgeHelper = path.join(root, "scripts", "edge-tts-one.py");

const lineKeys = [
  "alert1", "alert2", "alertQuestion",
  "whyTitle", "whyIntro", "buoyRoleTitle", "buoyRoleBody", "musselRoleTitle", "musselRoleBody", "roleRule",
  "lensHint",
  "briefTargetTitle", "briefTargetBody", "briefCollectTitle", "briefCollectBody",
  "filePbTitle", "filePbDefinition", "filePbKey",
  "fileHgTitle", "fileHgDefinition", "fileHgKey",
  "fileCdTitle", "fileCdDefinition", "fileCdKey",
  "fileRadTitle", "fileRadDefinition", "fileRadKey",
  "buildTitle", "buildLead",
  "flowTitle", "flowWater", "flowCapture", "flowWait", "flowNoPower", "flowDone",
  "deployRiver", "deployReserve", "deployThird", "allDeployed",
  "timeObservation0", "timeObservation2", "timeObservation4", "timeObservation6", "timeObservation8",
  "stormTitle", "stormChoiceHint",
  "labTitle", "evidenceTitle", "chooseHighest",
  "priorityTitle", "priorityPrompt", "followupTitle",
  "expandTitle", "expandLead",
  "plumeTitle", "plumeLead", "plumeGood", "plumeWrong",
  "coopTitle", "coopLead", "coopGood", "coopWrong",
  "puzzleTitle", "puzzleLead", "puzzleGood", "puzzleBad",
  "completeTitle", "completeLead",
  "wrongPart", "wrongSite", "deployed",
  "stormEarlyFeedback", "stormMoveFeedback", "stormGood",
  "labResult", "allResults", "highestWrong", "highestGood",
  "priorityCorrect", "priorityWrong", "priorityDone",
  "decisionWrongDeclare", "decisionWrongStop", "decisionGood"
];

const voiceConfigs = {
  "zh-CN": {
    source: "HANT",
    voice: "zh-CN-XiaoxiaoNeural"
  },
  "zh-HK": {
    source: "HANT",
    voice: "zh-HK-HiuGaaiNeural"
  },
  "en-US": {
    source: "EN",
    voice: "en-US-JennyNeural"
  }
};

function extractObjectLiteral(source, startAt) {
  const start = source.indexOf("{", startAt);
  if (start < 0) throw new Error("Object start not found");
  let depth = 0;
  let quote = "";
  let escaped = false;
  for (let i = start; i < source.length; i += 1) {
    const ch = source[i];
    if (quote) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === "\"" || ch === "'" || ch === "`") { quote = ch; continue; }
    if (ch === "{") depth += 1;
    if (ch === "}") {
      depth -= 1;
      if (depth === 0) return source.slice(start, i + 1);
    }
  }
  throw new Error("Object end not found");
}

function readCopyObject(source, name) {
  const declaration = source.indexOf(`const ${name} =`);
  if (declaration < 0) throw new Error(`${name} declaration not found`);
  const result = vm.runInNewContext(`(${extractObjectLiteral(source, declaration)})`, Object.create(null));
  let cursor = 0;
  const marker = `Object.assign(${name},`;
  while ((cursor = source.indexOf(marker, cursor)) >= 0) {
    Object.assign(result, vm.runInNewContext(`(${extractObjectLiteral(source, cursor + marker.length)})`, Object.create(null)));
    cursor += marker.length;
  }
  return result;
}

const forceKeys = new Set([
  ...(process.argv.includes("--refresh-ending") ? ["completeTitle", "completeLead"] : []),
  ...(process.argv.includes("--refresh-expansion") ? [
    "plumeTitle", "plumeLead", "plumeGood", "plumeWrong",
    "coopTitle", "coopLead", "coopGood", "coopWrong",
    "puzzleTitle", "puzzleLead", "puzzleGood", "puzzleBad"
  ] : [])
]);

async function generateOne(locale, key, text, voice) {
  const folder = path.join(outRoot, locale);
  const target = path.join(folder, `${key}.mp3`);
  await fs.mkdir(folder, { recursive: true });
  try {
    const stat = await fs.stat(target);
    if (stat.size > 1024 && !forceKeys.has(key)) return { key, skipped: true };
  } catch {}

  let result;
  let lastError;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      result = await new Promise((resolve, reject) => {
        const child = spawn("python", [path.relative(root, edgeHelper)], { cwd: root, stdio: ["pipe", "pipe", "pipe"] });
        let stderr = "";
        child.stderr.on("data", chunk => { stderr += String(chunk); });
        child.on("error", reject);
        child.on("close", code => code === 0 ? resolve() : reject(new Error(`${locale}/${key}: ${stderr.slice(-2000)}`)));
        child.stdin.end(JSON.stringify({ text, voice, target: path.relative(root, target), rate: "+0%" }));
      });
      lastError = null;
      break;
    } catch (error) {
      lastError = error;
      if (attempt < 4) await new Promise(resolve => setTimeout(resolve, attempt * 1200));
    }
  }
  if (lastError) throw lastError;
  const stat = await fs.stat(target);
  return { key, skipped: false, bytes: stat.size, result };
}

async function runPool(items, concurrency, worker) {
  let cursor = 0;
  const runners = Array.from({ length: concurrency }, async () => {
    while (cursor < items.length) {
      const item = items[cursor++];
      const result = await worker(item);
      process.stdout.write(`${result.locale}/${result.key}${result.skipped ? " (kept)" : ""}\n`);
    }
  });
  await Promise.all(runners);
}

const source = await fs.readFile(appPath, "utf8");
const copies = { HANT: readCopyObject(source, "HANT"), EN: readCopyObject(source, "EN") };
const jobs = [];
const manifest = {};

for (const [locale, config] of Object.entries(voiceConfigs)) {
  manifest[locale] = {};
  for (const key of lineKeys) {
    const text = copies[config.source][key];
    if (!text) throw new Error(`Missing ${config.source}.${key}`);
    manifest[locale][key] = `assets/voice/${locale}/${key}.mp3`;
    jobs.push({ locale, key, text, voice: config.voice });
  }
}

await runPool(jobs, 4, async job => ({ ...job, ...(await generateOne(job.locale, job.key, job.text, job.voice)) }));
await fs.writeFile(path.join(root, "dist", "voice-manifest.js"), `window.VOICE_ASSETS = ${JSON.stringify(manifest, null, 2)};\n`, "utf8");
process.stdout.write(`Generated ${jobs.length} narration assets.\n`);

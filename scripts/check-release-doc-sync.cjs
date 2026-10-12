const fs = require("node:fs");
const path = require("node:path");

const root = path.join(__dirname, "..");
const manifest = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
const changelog = fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8");
const version = manifest.version;
const downloadPath = `releases/download/preview-v${version}`;
const expectedExecutable = `${downloadPath}/SSF-Companion-${version}-portable.exe`;
const expectedChecksum = `${downloadPath}/SHA256SUMS.txt`;
const releaseHeading = new RegExp(`^## ${version.replaceAll(".", "\\.")} Preview$`, "m");

const failures = [];
if (!readme.includes(expectedExecutable)) {
  failures.push(`README download link must point to ${expectedExecutable}.`);
}
if (!readme.includes(expectedChecksum)) {
  failures.push(`README checksum link must point to ${expectedChecksum}.`);
}
if (!/^## Unreleased\s*$/m.test(changelog)) {
  failures.push("CHANGELOG.md must keep an Unreleased section for ongoing work.");
}
if (!releaseHeading.test(changelog)) {
  failures.push(`CHANGELOG.md must include a ## ${version} Preview release section.`);
}

if (failures.length) {
  for (const failure of failures) console.error(`Release documentation is out of sync: ${failure}`);
  process.exitCode = 1;
} else {
  console.log(`README downloads and CHANGELOG.md are synchronized with preview ${version}.`);
}

const { execFileSync } = require("node:child_process");
const fs = require("node:fs");

const baseSha = process.env.PR_BASE_SHA ?? "";
if (!/^[0-9a-f]{40}$/i.test(baseSha)) {
  console.error("PR documentation check requires the pull request base commit SHA.");
  process.exit(1);
}

let changedPaths;
try {
  // GitHub checks out a shallow synthetic merge commit for pull requests. A
  // direct tree comparison avoids requiring a merge base in that checkout.
  changedPaths = execFileSync("git", ["diff", "--name-only", baseSha, "HEAD"], { encoding: "utf8" })
    .split(/\r?\n/)
    .filter(Boolean);
} catch (error) {
  console.error(`Could not compare this pull request with its base: ${error.message}`);
  process.exit(1);
}

const changed = new Set(changedPaths);
const applicationChanged = changedPaths.some((file) =>
  /^(src|electron|data|public)\//.test(file) || file === "index.html",
);
const failures = [];

if (applicationChanged && !changed.has("CHANGELOG.md")) {
  failures.push("Application or game-data changes require a CHANGELOG.md entry under Unreleased.");
}

if (changed.has("package.json")) {
  try {
    const previousManifest = JSON.parse(execFileSync("git", ["show", `${baseSha}:package.json`], { encoding: "utf8" }));
    const currentManifest = JSON.parse(fs.readFileSync("package.json", "utf8"));
    if (previousManifest.version !== currentManifest.version) {
      for (const file of ["README.md", "CHANGELOG.md", ".github/workflows/release-preview.yml"]) {
        if (!changed.has(file)) failures.push(`A package version change requires updating ${file}.`);
      }
    }
  } catch (error) {
    failures.push(`Could not validate the previous package version: ${error.message}`);
  }
}

if (failures.length) {
  for (const failure of failures) console.error(`Pull request documentation check failed: ${failure}`);
  process.exitCode = 1;
} else {
  console.log("Pull request documentation covers the changed application and release metadata.");
}

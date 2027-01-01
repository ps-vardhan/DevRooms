import express from "express";
import cors from "cors";
import fs from "fs/promises";
import path from "path";
import os from "os";
import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);
const app = express();
const PORT = 4000;
const TIMEOUT_MS = 5000;

app.use(
  cors({
    origin: ["http:
  })
);
app.use(express.json({ limit: "1mb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

async function runCommand(cmd, args, { cwd, input = "" } = {}) {
  return new Promise((resolve) => {
    const child = execFile(
      cmd,
      args,
      { cwd, timeout: TIMEOUT_MS, maxBuffer: 1024 * 1024 },
      (error, stdout, stderr) => {
        if (error) {
          resolve({
            ok: false,
            stdout: stdout || "",
            stderr: stderr || error.message,
            timedOut: error.killed === true,
          });
        } else {
          resolve({ ok: true, stdout: stdout || "", stderr: stderr || "" });
        }
      }
    );
    if (input && child.stdin) {
      child.stdin.write(input);
      child.stdin.end();
    }
  });
}

app.post("/execute", async (req, res) => {
  const { code, language, testCases = [] } = req.body || {};
  if (!code || !language) {
    return res.status(400).json({ error: "Missing code or language." });
  }

  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "devrooms-"));
  const lang = String(language).toLowerCase();

  try {
    let runCmd = null;
    let runArgs = [];

    if (lang === "javascript" || lang === "js") {
      const file = path.join(tempDir, "solution.js");
      await fs.writeFile(file, code, "utf8");
      runCmd = "node";
      runArgs = [file];
    } else if (lang === "python" || lang === "py") {
      const file = path.join(tempDir, "solution.py");
      await fs.writeFile(file, code, "utf8");
      runCmd = "python3";
      runArgs = [file];
    } else if (lang === "cpp" || lang === "c++") {
      const src = path.join(tempDir, "solution.cpp");
      const bin = path.join(tempDir, "solution");
      await fs.writeFile(src, code, "utf8");
      const compile = await runCommand("g++", ["-O2", src, "-o", bin], { cwd: tempDir });
      if (!compile.ok) {
        return res.json({
          success: false,
          passedCount: 0,
          totalCount: testCases.length,
          compile_output: compile.stderr,
          results: [],
        });
      }
      runCmd = bin;
      runArgs = [];
    } else if (lang === "java") {
      const src = path.join(tempDir, "Main.java");
      await fs.writeFile(src, code, "utf8");
      const compile = await runCommand("javac", [src], { cwd: tempDir });
      if (!compile.ok) {
        return res.json({
          success: false,
          passedCount: 0,
          totalCount: testCases.length,
          compile_output: compile.stderr,
          results: [],
        });
      }
      runCmd = "java";
      runArgs = ["-cp", tempDir, "Main"];
    } else {
      return res.status(400).json({ error: `Unsupported language: ${language}` });
    }

    const normalize = (str = "") => str.trim().replace(/\s+/g, " ");
    const cases = testCases.length > 0 ? testCases : [{ input: "", expectedOutput: "" }];
    const results = [];
    let passedCount = 0;

    for (const tc of cases) {
      const execRes = await runCommand(runCmd, runArgs, {
        cwd: tempDir,
        input: tc.input || "",
      });
      const expected = tc.expectedOutput || "";
      const passed =
        execRes.ok &&
        (expected.trim() === "" || normalize(execRes.stdout) === normalize(expected));
      if (passed) passedCount += 1;

      results.push({
        passed,
        stdout: execRes.stdout,
        stderr: execRes.stderr,
        timedOut: execRes.timedOut || false,
      });
    }

    const firstError = results.find((r) => !r.passed && r.stderr)?.stderr || "";
    const combinedOutput = results
      .map((r, i) => `Case ${i + 1}: ${r.passed ? "PASSED" : "FAILED"}${r.stdout ? `\n${r.stdout.trim()}` : ""}`)
      .join("\n\n");

    return res.json({
      success: passedCount === cases.length,
      passedCount,
      totalCount: cases.length,
      output: combinedOutput,
      stderr: firstError,
      results,
    });
  } finally {
    await fs.rm(tempDir, { recursive: true, force: true }).catch(() => {});
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`DevRooms local runner listening on port ${PORT}`);
});

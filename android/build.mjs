// Builds and signs the Android app with the tools of the Android SDK. No libraries, no Gradle, no downloads.
// Run: node android/build.mjs      Result: public/city-pulse.apk
// Raise CODE and NAME for every update, and always sign with the same city-pulse.p12.
import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const CODE = "1", NAME = "1.0", MIN = "26", TARGET = "35";
const here = dirname(fileURLToPath(import.meta.url)), src = join(here, "src"), win = process.platform === "win32";
const sdk = process.env.ANDROID_HOME || join(homedir(), win ? "AppData/Local/Android/Sdk" : "Android/Sdk");
const jdk = process.env.JAVA_HOME || "C:/Program Files/Android/Android Studio/jbr";
const tools = join(sdk, "build-tools/36.0.0"), android = join(sdk, "platforms/android-36/android.jar");
const exe = (dir, name) => join(dir, name + (win ? ".exe" : "")), java = exe(join(jdk, "bin"), "java");
const out = mkdtempSync(join(tmpdir(), "cp-apk-")), at = (name) => join(out, name);
const run = (file, args, env) => execFileSync(file, args, { stdio: "inherit", cwd: out, env: { ...process.env, ...env } });
const files = (dir, end) => readdirSync(dir, { recursive: true }).map((f) => join(dir, f)).filter((f) => f.endsWith(end));

try {
  for (const d of ["gen", "classes", "dex"]) mkdirSync(at(d));
  run(exe(tools, "aapt2"), ["compile", "--dir", join(src, "res"), "-o", at("res.zip")]);
  run(exe(tools, "aapt2"), ["link", "-o", at("app.apk"), "-I", android, "--manifest", join(src, "AndroidManifest.xml"), "--java", at("gen"), "-A", join(src, "assets"),
    "--min-sdk-version", MIN, "--target-sdk-version", TARGET, "--version-code", CODE, "--version-name", NAME, at("res.zip")]);
  run(exe(join(jdk, "bin"), "javac"), ["-encoding", "UTF-8", "-source", "17", "-target", "17", "-Xlint:-options", "-cp", android, "-d", at("classes"), ...files(join(src, "java"), ".java"), ...files(at("gen"), ".java")]);
  run(java, ["-cp", join(tools, "lib/d8.jar"), "com.android.tools.r8.D8", "--release", "--min-api", MIN, "--lib", android, "--output", at("dex"), ...files(at("classes"), ".class")]);
  cpSync(join(at("dex"), "classes.dex"), at("classes.dex"));
  run(exe(tools, "aapt"), ["add", "app.apk", "classes.dex"]);
  run(exe(tools, "zipalign"), ["-f", "4", at("app.apk"), at("aligned.apk")]);
  const password = readFileSync(join(here, "keystore.properties"), "utf8").match(/^password=(.+)$/m)[1].trim();
  const signer = ["-jar", join(tools, "lib/apksigner.jar")], apk = join(here, "../public/city-pulse.apk");
  run(java, [...signer, "sign", "--ks", join(here, "city-pulse.p12"), "--ks-type", "PKCS12", "--ks-key-alias", "city-pulse", "--ks-pass", "env:CP_KEY", "--v4-signing-enabled", "false", "--out", apk, at("aligned.apk")], { CP_KEY: password });
  run(java, [...signer, "verify", "--verbose", apk]);
  console.log("built", apk, Math.round(statSync(apk).size / 1024), "KB");
} finally {
  rmSync(out, { recursive: true, force: true });
}

import { mkdir, copyFile } from "node:fs/promises";
const output = new URL("../dist/", import.meta.url);
await mkdir(output, { recursive: true });
for (const file of ["index.html", "app.js", "core.js", "onyx.js"]) {
  await copyFile(new URL("../build/" + file, import.meta.url), new URL(file, output));
}

try {
  await copyFile(new URL("../build/Arrow_Relay_Final_Demo.mp4", import.meta.url), new URL("demo.mp4", output));
} catch (error) {
  if (error.code !== "ENOENT") throw error;
}

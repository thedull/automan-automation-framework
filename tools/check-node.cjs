// Runs before the TypeScript tools, in plain JavaScript, so that an old Node
// gives a clear message instead of ERR_UNKNOWN_FILE_EXTENSION.
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 18)) {
  console.error(`This project needs Node.js 22.18 or newer. You have ${process.versions.node}.`);
  console.error('Fix: run "nvm install" in the project folder (it reads .nvmrc), then "nvm use".');
  process.exit(1);
}

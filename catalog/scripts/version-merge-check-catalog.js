/**
 * Prüft vor dem Merge auf main, ob alle Versionen in package.json, pom.xml
 * und catalog.yaml final (ohne -dev, -alpha bzw. -SNAPSHOT) und konsistent sind.
 */

const fs = require("fs");
const path = require("path");

const catalogDir = path.resolve(__dirname, "..");
const pkgPath = path.join(catalogDir, "package.json");
const pomPath = path.join(catalogDir, "pom.xml");
const openApiPath = path.join(catalogDir, "catalog.yaml");

// Dateien einlesen und Existenz prüfen
if (!fs.existsSync(pkgPath)) {
  console.error("FEHLER: package.json nicht gefunden unter " + pkgPath);
  process.exit(1);
}
if (!fs.existsSync(pomPath)) {
  console.error("FEHLER: pom.xml nicht gefunden unter " + pomPath);
  process.exit(1);
}
if (!fs.existsSync(openApiPath)) {
  console.error("FEHLER: catalog.yaml nicht gefunden unter " + openApiPath);
  process.exit(1);
}

// package.json prüfen
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
if (pkg.version.includes("-dev")) {
  console.error(
    `FEHLER: package.json enthält noch eine Dev-Version (${pkg.version})!`,
  );
  process.exit(1);
}

console.log(`Gefundene package.json Version für catalog-api: ${pkg.version}`);

// pom.xml prüfen (nur im Artifact-Kontext von catalog-api)
const pom = fs.readFileSync(pomPath, "utf8");

// Sucht exakt nach der Version im Block der catalog-api Artifact-ID
const pomRegex =
  /<artifactId>catalog-api<\/artifactId>\s*<version>(.*?)<\/version>/;
const pomMatch = pom.match(pomRegex);

if (!pomMatch) {
  console.error(
    "FEHLER: Konnte catalog-api und dessen Version in pom.xml nicht finden!",
  );
  process.exit(1);
}

const pomCatalogVersion = pomMatch[1];
console.log(`Gefundene pom.xml Version für catalog-api: ${pomCatalogVersion}`);

if (pomCatalogVersion.includes("-SNAPSHOT")) {
  console.error(
    `FEHLER: pom.xml enthält noch ein -SNAPSHOT (${pomCatalogVersion})!`,
  );
  process.exit(1);
}

if (pkg.version != pomCatalogVersion) {
  console.error(
    `FEHLER: Versionen in package.json und pom.xml stimmen nicht überein!`,
  );
  process.exit(1);
}

// catalog.yaml prüfen (Version unter info)
const openApi = fs.readFileSync(openApiPath, "utf8");
const openApiRegex = /(info:\s*title:.*\s*version:\s*)(.*)/;
const openApiMatch = openApi.match(openApiRegex);

if (!openApiMatch) {
  console.error(
    "FEHLER: version im info-Block wurde in der catalog.yaml nicht gefunden!",
  );
  process.exit(1);
}

const openApiVersion = openApiMatch[2].trim();
console.log(`Gefundene catalog.yaml Version unter info: ${openApiVersion}`);

if (
  openApiVersion.includes("-dev") ||
  openApiVersion.includes("-alpha") ||
  openApiVersion.includes("-SNAPSHOT")
) {
  console.error(
    `FEHLER: catalog.yaml enthält noch eine nicht-finale Version (${openApiVersion})!`,
  );
  process.exit(1);
}

if (pkg.version != openApiVersion) {
  console.error(
    `FEHLER: Versionen in package.json (${pkg.version}) und catalog.yaml (${openApiVersion}) stimmen nicht überein!`,
  );
  process.exit(1);
}

console.log("Alle Versionen sind stabil und bereit für main!");

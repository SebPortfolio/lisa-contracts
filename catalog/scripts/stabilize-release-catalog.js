/**
 * Bereitet stabile Release-Versionen für Maven (pom.xml), npm (package.json)
 * und OpenAPI (catalog.yaml) durch Entfernen von Dev-/Snapshot-Suffixen vor.
 */

const fs = require("fs");
const path = require("path");

const catalogDir = path.resolve(__dirname, "..");
const pkgPath = path.join(catalogDir, "package.json");
const pomPath = path.join(catalogDir, "pom.xml");
const openApiPath = path.join(catalogDir, "catalog.yaml");

// package.json stabilisieren
const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
const stableVersion = pkg.version.split("-dev")[0];
pkg.version = stableVersion;
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + "\n");

// pom.xml stabilisieren
let pom = fs.readFileSync(pomPath, "utf8");
pom = pom.replace(
  /(<artifactId>catalog-api<\/artifactId>\s*<version>)(.*?)(-SNAPSHOT)(<\/version>)/,
  "$1$2$4",
);
fs.writeFileSync(pomPath, pom, "utf8");

// catalog.yaml stabilisieren
let openApi = fs.readFileSync(openApiPath, "utf8");
openApi = openApi.replace(
  /(info:\s*title:.*\s*version:\s*)(.*)/,
  `$1${stableVersion}`,
);
fs.writeFileSync(openApiPath, openApi, "utf8");

console.log("Stabile OpenApiRelease-Version vorbereitet: " + stableVersion);

/*
    This script is meant to run as part of a GitHub action during a PR targeting the main branch.
    Its purpose is to automatically update the website's sitemap.xml file so that I
    don't need to touch it manually.
*/

const fs = require("node:fs");
const { execFileSync } = require("node:child_process");
const DOMAIN = "https://kreshy.com";

function isPageFile(fileName) {
    return fileName.endsWith(".html") && fileName !== "404.html"; // if another page is added that should not be indexed, append '&& fileName !== "..."' where ... represents that page file.
}

const pageFiles = execFileSync("git", ["ls-files", "*.html"]) //queries git for the file list to avoid including html files included in gitignore like boilerplate.html
    .toString()
    .trim()
    .split("\n")
    .filter(isPageFile);

// projects.html is just a wrapper so it should get updated even if the changes are in the json being fed into it.
function getLastModified(fileName) {
    const paths = fileName === "projects.html" ? [fileName, "assets/data/projects.json"] : [fileName];
    const date = execFileSync("git", ["log", "-1", "--format=%cs", "--", ...paths]).toString().trim();
    return date || new Date().toISOString().slice(0, 10);
}

function getUrlPath(fileName) {
    if (fileName === "index.html") return "/";
    return `/${fileName.replace(".html", "")}`;
}

function getUrlEntry(fileName) {
    return `<url>\n  <loc>${DOMAIN + getUrlPath(fileName)}</loc>\n  <lastmod>${getLastModified(fileName)}</lastmod>\n</url>`;
}

const urlEntries = pageFiles.map(getUrlEntry).join("\n");

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlEntries}
</urlset>\n`;

fs.writeFileSync("sitemap.xml", sitemap);
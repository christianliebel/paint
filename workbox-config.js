module.exports = {
  "globDirectory": "dist/",
  "globPatterns": [
    "**/*.{js,json,txt,png,ico,html,webmanifest,css,woff2}"
  ],
  "importScripts": [
    "share-target-sw.js"
  ],
  "skipWaiting": true,
  "sourcemap": false,
  "swDest": "dist/sw.js"
};

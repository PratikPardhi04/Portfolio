const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const dist = path.join(root, 'dist');
const staticFiles = ['index.html', 'projects.html', 'case-study.html', 'Pratik_Pardhi_Resume.pdf'];

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

for (const file of staticFiles) {
  const src = path.join(root, file);
  if (!fs.existsSync(src)) {
    console.error(`Missing required file: ${file}`);
    process.exit(1);
  }
  if (file.endsWith('.html')) {
    const content = fs.readFileSync(src, 'utf8');
    if (!content.includes('</html>')) {
      console.error(`Invalid HTML structure in ${file}`);
      process.exit(1);
    }
  }
  fs.copyFileSync(src, path.join(dist, file));
}

// Verify serverless API handler loads cleanly
require(path.join(root, 'api', 'chat.js'));

console.log(`Production build ready in dist/ (${staticFiles.join(', ')})`);

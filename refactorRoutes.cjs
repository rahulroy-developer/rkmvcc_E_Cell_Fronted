const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'src', 'team-portal');

function walk(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walk(dirPath, callback) : callback(dirPath);
  });
}

walk(directoryPath, function(filePath) {
  if (filePath.endsWith('.jsx') || filePath.endsWith('.js')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;

    // Replace string literals
    content = content.replace(/'\/team-portal([^']*)'/g, "'$1'");
    content = content.replace(/"\/team-portal([^"]*)"/g, '"$1"');
    content = content.replace(/`\/team-portal([^`]*)`/g, '`$1`');

    // Fix empty routes (e.g. '/' instead of '')
    content = content.replace(/''/g, "'/'");
    content = content.replace(/""/g, '"/"');

    if (content !== original) {
      fs.writeFileSync(filePath, content, 'utf8');
      console.log(`Updated: ${filePath}`);
    }
  }
});

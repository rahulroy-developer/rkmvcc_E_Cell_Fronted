const fs = require('fs');
const path = require('path');

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(function(file) {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) { 
            results = results.concat(walk(file));
        } else if (file.endsWith('.jsx') || file.endsWith('.js')) {
            results.push(file);
        }
    });
    return results;
}

const files = walk('d:/Programming/Coding/E-Cell-RKMVCC/E-Cell-Website/src');

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;
    
    content = content.replace(/useState\('\/'\)/g, "useState('')");
    content = content.replace(/set([A-Z][a-zA-Z0-9]*)\('\/'\)/g, "set$1('')");
    content = content.replace(/:\s*'\/'/g, ": ''");
    content = content.replace(/\|\|\s*'\/'/g, "|| ''");
    content = content.replace(/\?\s*'s'\s*:\s*'\/'/g, "? 's' : ''"); // for the ternary typo
    
    if (content !== original) {
        fs.writeFileSync(file, content);
        console.log('Updated', file);
    }
});

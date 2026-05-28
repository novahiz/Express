const fs = require('fs');
const path = require('path');

const rootDir = '.';
const searchStr = /OM Express/gi;
const replaceStr = 'OM Express';

function walk(dir) {
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stats = fs.statSync(filePath);
    
    if (stats.isDirectory()) {
      if (file !== 'node_modules' && file !== '.git' && file !== '.expo') {
        walk(filePath);
      }
    } else if (stats.isFile()) {
      const ext = path.extname(file);
      if (['.tsx', '.ts', '.js', '.json', '.sql', '.xml'].includes(ext)) {
        let content = fs.readFileSync(filePath, 'utf8');
        if (searchStr.test(content)) {
          console.log(`Updating: ${filePath}`);
          const newContent = content.replace(searchStr, replaceStr);
          fs.writeFileSync(filePath, newContent, 'utf8');
        }
      }
    }
  });
}

walk(rootDir);
console.log('Cleanup complete!');

const fs = require('fs');
const path = require('path');
const configImport = 'import { API_BASE_URL } from "@/config";\n';

function walk(dir) {
  let files = fs.readdirSync(dir);
  files.forEach(file => {
    const filePath = path.join(dir, file);
    if (fs.statSync(filePath).isDirectory()) {
      walk(filePath);
    } else if (filePath.endsWith('.ts') || filePath.endsWith('.tsx')) {
      if (filePath.includes('config.ts')) return;
      let content = fs.readFileSync(filePath, 'utf8');
      if (content.includes('http://localhost:8071')) {
        content = configImport + content.replace(/http:\/\/localhost:8071/g, '${API_BASE_URL}');
        
        // Fix single quotes around it
        content = content.replace(/'\$\{API_BASE_URL\}([^']+)'/g, '`\$\{API_BASE_URL\}$1`');
        // Fix double quotes around it
        content = content.replace(/"\$\{API_BASE_URL\}([^"]+)"/g, '`\$\{API_BASE_URL\}$1`');
        
        fs.writeFileSync(filePath, content);
        console.log('Updated ' + filePath);
      }
    }
  });
}

walk('./src');

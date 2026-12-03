const fs = require('fs');
const path = process.argv[2];
if (!path) { console.error('Usage: node check_balance.js <file>'); process.exit(1); }
const s = fs.readFileSync(path,'utf8');
const counts = { '{':0, '}':0, '(':0, ')':0, '[':0, ']':0 };
for (const ch of s) { if (counts.hasOwnProperty(ch)) counts[ch]++; }
console.log('Counts:', counts);

function findFirstMismatch(open, close) {
  let depth = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (ch === open) depth++;
    if (ch === close) {
      depth--;
      if (depth < 0) return i+1;
    }
  }
  return depth === 0 ? null : 'unbalanced';
}
console.log('Curly mismatch at:', findFirstMismatch('{','}'));
console.log('Paren mismatch at:', findFirstMismatch('(',')'));
console.log('Bracket mismatch at:', findFirstMismatch('[',']'));

// print surrounding lines around indicated line if unbalanced
const lines = s.split(/\r?\n/);
for (let i = 0; i < lines.length; i++) {
  // show lines with unmatched braces or suspicious tokens
  if (lines[i].includes('ThumbnailGallery') || lines[i].includes('discount-badge') || lines[i].includes('images.length > 1')) {
    console.log((i+1).toString().padStart(4,' ')+': '+lines[i]);
  }
}

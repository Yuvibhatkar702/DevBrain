import fs from 'fs';
import path from 'path';

const files = ['osContent.ts', 'gitContent.ts', 'oopContent.ts', 'nodeContent.ts'];
for (const f of files) {
  const p = path.join(process.cwd(), 'server', 'src', 'data', f);
  let c = fs.readFileSync(p, 'utf8');
  c = c.replace(/\\\`/g, '\`');
  fs.writeFileSync(p, c);
  console.log('Fixed ' + f);
}

const fs = require('fs');
const db = require('./exercises.json');

const code = fs.readFileSync('src/SediApp.jsx', 'utf8');
const exStart = code.indexOf('const EX = {');
const exEnd = code.indexOf('};\n\nconst DIET', exStart) + 1;
const exString = code.substring(exStart, exEnd);

const sandbox = {};
eval('sandbox.EX =' + exString.replace('const EX =', ''));
const EX = sandbox.EX;

for (const zone in EX) {
  for (const ex of EX[zone]) {
    const searchName = ex.n.toLowerCase().replace(' hold', '').replace('dumbbells', '').replace('dumbbell', '').replace('band ', '').trim();
    
    let match = db.find(d => d.name.toLowerCase() === searchName);
    if (!match) match = db.find(d => d.name.toLowerCase().includes(searchName));
    
    // Custom fallbacks for hard to match names
    if (!match) {
      if (searchName.includes('bicep')) match = db.find(d => d.name.toLowerCase().includes('biceps curl'));
      if (searchName.includes('tricep dip')) match = db.find(d => d.name.toLowerCase().includes('triceps dip'));
      if (searchName.includes('dead bug')) match = db.find(d => d.name.toLowerCase().includes('deadbug'));
      if (searchName.includes('glute bridge')) match = db.find(d => d.name.toLowerCase().includes('glute bridge'));
      if (searchName.includes('wood chop')) match = db.find(d => d.name.toLowerCase().includes('woodchopper'));
    }

    if (match && match.images && match.images.length === 2) {
      ex.imgs = [
        `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${match.images[0]}`,
        `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${match.images[1]}`
      ];
    }
  }
}

const newExString = 'const EX = ' + JSON.stringify(EX, null, 2).replace(/"([^"]+)":/g, '$1:');
fs.writeFileSync('src/SediApp.jsx', code.substring(0, exStart) + newExString + code.substring(exEnd));
console.log('Mapped exercises safely!');

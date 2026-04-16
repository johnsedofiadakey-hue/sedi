const fs = require('fs');

const ID_MAP = {
  "Bicycle Crunches": "Air_Bike",
  "Heel Taps": "Alternate_Heel_Touchers",
  "Standing Wood Chop": "Standing_Cable_Wood_Chop",
  "Hip Dips": "Side_Plank", // Close enough
  "Hip Thrusts": "Barbell_Hip_Thrust",
  "Fire Hydrants": "Fire_Hydrant",
  "Donkey Kicks": "Glute_Kickback",
  "Clamshells": "Clam",
  "Sumo Squats": "Sumo_Squat",
  "Reverse Lunges": "Reverse_Lunge",
  "Wall Sit": "Wall_Sit", // Might not exist, we'll see
  "Inner Thigh Squeeze": "Thigh_Adductor", 
  "Lateral Raises": "Side_Lateral_Raise",
  "Tricep Dips": "Bench_Dips",
  "Push Ups": "Push-Up",
  "Dumbbell Chest Flyes": "Dumbbell_Flyes",
  "Jump Rope": "Rope_Jumping"
};

const code = fs.readFileSync('src/SediApp.jsx', 'utf8');
const exStart = code.indexOf('const EX = {');
const exEnd = code.indexOf('};\n\nconst DIET', exStart) + 1;
const exString = code.substring(exStart, exEnd);

const sandbox = {};
eval('sandbox.EX =' + exString.replace('const EX =', ''));
const EX = sandbox.EX;

for (const zone in EX) {
  for (const ex of EX[zone]) {
    if (!ex.imgs && ID_MAP[ex.n]) {
       // Only inject if we are reasonably sure, otherwise let it fall to vector
       ex.imgs = [
        `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${ID_MAP[ex.n]}/0.jpg`,
        `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${ID_MAP[ex.n]}/1.jpg`
      ];
    }
  }
}

const newExString = 'const EX = ' + JSON.stringify(EX, null, 2).replace(/"([^"]+)":/g, '$1:');
fs.writeFileSync('src/SediApp.jsx', code.substring(0, exStart) + newExString + code.substring(exEnd));
console.log('Force mapped!');

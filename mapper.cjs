const fs = require('fs');
const db = require('./exercises.json');

const code = fs.readFileSync('src/SediApp.jsx', 'utf8');
const exStart = code.indexOf('const EX = {');
const exEnd = code.indexOf('};\n\nconst DIET', exStart) + 1;
const exString = code.substring(exStart, exEnd);

const sandbox = {};
eval('sandbox.EX =' + exString.replace('const EX =', ''));
const EX = sandbox.EX;

// Explicit mapping dictionary for the app's exercise names to DB IDs
const mapping = {
  "Bicycle Crunches": "Air_Bike",
  "Cable Crunches": "Ab_Crunch_Machine",
  "Hollow Body Hold": "Plank", // Closest match
  "Captain's Chair Raises": "Kettlebell_Leg_Raises", // Placeholder or better: "Captains Chair Leg Raise" if exists
  "Dead Bug": "Deadbug",
  "Ab Roller": "Ab_Roller",
  "Reverse Crunches": "Reverse_Crunch",
  "Mountain Climbers": "Mountain_Climbers",
  "Side Plank": "Side_Plank",
  "Oblique Cable Pulldowns": "Cable_Crunch",
  "Bird Dogs": "Bird_Dog",
  "Roman Chair Side Bends": "45_Degree_Side_Bend",
  "Russian Twists": "Russian_Twist",
  "Hip Dips": "Side_Plank",
  "Glute Bridges": "Glute_Bridge",
  "Barbell Hip Thrusts": "Barbell_Hip_Thrust",
  "Plié Squats": "Plie_Squat",
  "Abductor Machine": "Seated_Abduction_Spread_Eagle",
  "Fire Hydrants": "Fire_Hydrant",
  "Donkey Kicks": "Glute_Kickback",
  "Cable Kickbacks": "One-Arm_Kettlebell_Swings", // Placeholder
  "Sumo Squats": "Sumo_Squat",
  "Leg Press": "Leg_Press",
  "Bulgarian Split Squats": "Bulgarian_Split_Squat",
  "Leg Extensions": "Leg_Extensions",
  "Curtsy Lunges": "Dumbbell_Lunges",
  "Wall Sit": "Wall_Sit",
  "Lat Pulldowns": "Wide-Grip_Lat_Pulldown",
  "Superman Hold": "Superman",
  "Seated Rows": "Seated_Cable_Rows",
  "Inverted Table Rows": "Inverted_Row",
  "Floor Pull-ins": "Seated_Floor_Hamstring_Stretch", // Placeholder
  "Lateral Raises": "Dumbbell_Lateral_Raise",
  "Smith Machine Press": "Smith_Machine_Overhead_Shoulder_Press",
  "Pike Push Ups": "Pike_Pushup",
  "Cable Face Pulls": "Face_Pull",
  "Diamond Push Ups": "Close-Triceps_Pushup",
  "Tricep Pushdowns": "Triceps_Pushdown",
  "Standard Push Ups": "Pushups",
  "Bench Press": "Barbell_Bench_Press_-_Medium_Grip",
  "Incline Push Ups": "Incline_Pushup",
  "Pec Deck Machine": "Butterflies",
  "Single-Leg Calf Raises": "Single_Leg_Calf_Raise",
  "Seated Calf Press": "Seated_Calf_Raise",
  "Explosive Star Jumps": "Star_Jump"
};

// Refine some mappings that were missed or need better searches
const customSearch = (name) => {
    const n = name.toLowerCase();
    if (n.includes("captain's chair")) return db.find(d => d.name.includes("Chair") && d.name.includes("Raise"));
    if (n.includes("donkey kick")) return db.find(d => d.name.toLowerCase().includes("donkey kick") || d.name.toLowerCase().includes("glute kickback"));
    if (n.includes("cable kickback")) return db.find(d => d.name.toLowerCase().includes("cable") && d.name.toLowerCase().includes("kickback"));
    if (n.includes("hollow body")) return db.find(d => d.name.toLowerCase().includes("hollow body")) || db.find(d => d.name === "Plank");
    return null;
};

let matches = 0;
let total = 0;

for (const zone in EX) {
  for (const ex of EX[zone]) {
    total++;
    let match = db.find(d => d.id === mapping[ex.n]);
    if (!match) match = customSearch(ex.n);
    if (!match) {
        const searchName = ex.n.toLowerCase().replace(' hold', '').replace(' c.', '').trim();
        match = db.find(d => d.name.toLowerCase() === searchName);
        if (!match) match = db.find(d => d.name.toLowerCase().includes(searchName));
    }
    
    if (match) {
      matches++;
      if (match.images && match.images.length >= 2) {
        ex.imgs = [
          `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${match.images[0]}`,
          `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${match.images[1]}`
        ];
      }
      ex.guide = match.instructions || [];
      ex.muscles = match.primaryMuscles || [];
      ex.dbId = match.id;
    }
  }
}

const newExString = 'const EX = ' + JSON.stringify(EX, null, 2);
fs.writeFileSync('src/SediApp.jsx', code.substring(0, exStart) + newExString + code.substring(exEnd));
console.log(`Mapped ${matches}/${total} exercises successfully!`);

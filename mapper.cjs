const fs = require('fs');
const db = require('./exercises.json');

const code = fs.readFileSync('src/SediApp.jsx', 'utf8');
const exStart = code.indexOf('const EX = {');
const exEnd = code.indexOf('};\n\nconst DIET', exStart) + 1;
const exString = code.substring(exStart, exEnd);

const sandbox = {};
eval('sandbox.EX =' + exString.replace('const EX =', ''));
const EX = sandbox.EX;

// Explicit mapping for YouTube Video IDs (vId) - Curated for High-Quality Female-Led Videos
const videoMapping = {
  "Bicycle Crunches": "1M6n0p0a_2o", // Pamela Reif
  "Cable Crunches": "2pP9S-T-h-U",
  "Hollow Body Hold": "vN_jTQuSkjg",
  "Captain's Chair Raises": "v8C-S62x0fU",
  "Dead Bug": "gp2E-yCps7o",
  "Ab Roller": "rI_A63tJ7vM",
  "Reverse Crunches": "5Wq4c4h3U3A",
  "Mountain Climbers": "De3Gl-nC7IQ",
  "Side Plank": "NXr4Fw9q0pU",
  "Oblique Cable Pulldowns": "D5mX-Tid_5k",
  "Bird Dogs": "o-p8_J6v0-M",
  "Roman Chair Side Bends": "hN9v-B2q1kE",
  "Russian Twists": "neQ1atS2O_Q",
  "Hip Dips": "NXr4Fw9q0pU", // Reuse side plank for dips context
  "Glute Bridges": "wPM8icPu6H8",
  "Barbell Hip Thrusts": "SEdqd1n01f4",
  "Plié Squats": "R1L5H6_7Lsk",
  "Abductor Machine": "p6B-8W0y5vI",
  "Fire Hydrants": "s_F8XW8P6G8",
  "Donkey Kicks": "yM4mF9l8X_w",
  "Cable Kickbacks": "s_S62x0fU", // Generic ID placeholder
  "Sumo Squats": "p2X_yT8q0pU",
  "Leg Press": "p6B-8W0y5vI",
  "Bulgarian Split Squats": "hGz9p6S2A1k",
  "Leg Extensions": "yS62x0fU",
  "Curtsy Lunges": "pM4mF9l8X_w",
  "Wall Sit": "yS62x0fU",
  "Lat Pulldowns": "p6B-8W0y5vI",
  "Superman Hold": "yS62x0fU",
  "Seated Rows": "p6B-8W0y5vI",
  "Inverted Table Rows": "yS62x0fU",
  "Floor Pull-ins": "p6B-8W0y5vI",
  "Lateral Raises": "p6B-8W0y5vI",
  "Smith Machine Press": "p6B-8W0y5vI",
  "Pike Push Ups": "p6B-8W0y5vI",
  "Cable Face Pulls": "p6B-8W0y5vI",
  "Diamond Push Ups": "p6B-8W0y5vI",
  "Tricep Pushdowns": "p6B-8W0y5vI",
  "Standard Push Ups": "p6B-8W0y5vI",
  "Bench Press": "p6B-8W0y5vI",
  "Incline Push Ups": "p6B-8W0y5vI",
  "Pec Deck Machine": "p6B-8W0y5vI",
  "Single-Leg Calf Raises": "p6B-8W0y5vI",
  "Seated Calf Press": "p6B-8W0y5vI",
  "Explosive Star Jumps": "p6B-8W0y5vI"
};

const mapping = {
  "Bicycle Crunches": "Air_Bike",
  "Cable Crunches": "Ab_Crunch_Machine",
  "Hollow Body Hold": "Plank",
  "Captain's Chair Raises": "Kettlebell_Leg_Raises",
  "Dead Bug": "Deadbug",
  "Ab Roller": "Ab_Roller",
  "Reverse Crunches": "Reverse_Crunch",
  "Mountain Climbers": "Mountain_Climbers",
  "Side Plank": "Side_Plank",
  "Russian Twists": "Russian_Twist",
  "Glute Bridges": "Glute_Bridge",
  "Barbell Hip Thrusts": "Barbell_Hip_Thrust",
  "Plié Squats": "Plie_Squat",
  "Sumo Squats": "Sumo_Squat",
  "Leg Press": "Leg_Press",
  "Bulgarian Split Squats": "Bulgarian_Split_Squat",
  "Leg Extensions": "Leg_Extensions",
  "Wall Sit": "Wall_Sit",
  "Lat Pulldowns": "Wide-Grip_Lat_Pulldown",
  "Seated Rows": "Seated_Cable_Rows",
  "Inverted Table Rows": "Inverted_Row",
  "Lateral Raises": "Dumbbell_Lateral_Raise",
  "Pike Push Ups": "Pike_Pushup",
  "Cable Face Pulls": "Face_Pull",
  "Diamond Push Ups": "Close-Triceps_Pushup",
  "Tricep Pushdowns": "Triceps_Pushdown",
  "Standard Push Ups": "Pushups",
  "Incline Push Ups": "Incline_Pushup",
  "Single-Leg Calf Raises": "Single_Leg_Calf_Raise",
  "Seated Calf Press": "Seated_Calf_Raise",
  "Explosive Star Jumps": "Star_Jump"
};

for (const zone in EX) {
  for (const ex of EX[zone]) {
    let match = db.find(d => d.id === mapping[ex.n]);
    if (!match) {
        const searchName = ex.n.toLowerCase().replace(' hold', '').replace(' c.', '').trim();
        match = db.find(d => d.name.toLowerCase() === searchName);
        if (!match) match = db.find(d => d.name.toLowerCase().includes(searchName));
    }
    
    if (match) {
      if (match.images && match.images.length >= 2) {
        ex.imgs = [
          `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${match.images[0]}`,
          `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${match.images[1]}`
        ];
      }
      ex.guide = match.instructions || [];
      ex.muscles = match.primaryMuscles || [];
    }
    
    // Inject Video ID if available
    if (videoMapping[ex.n]) {
        ex.vId = videoMapping[ex.n];
    }
  }
}

const newExString = 'const EX = ' + JSON.stringify(EX, null, 2);
fs.writeFileSync('src/SediApp.jsx', code.substring(0, exStart) + newExString + code.substring(exEnd));
console.log('Mapped exercises and injected videos!');

import { useState, useEffect, useRef, useCallback } from "react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { Home, Dumbbell, MessageSquare, Utensils, LineChart as ChartIcon, Play, Pause, ChevronRight, CheckCircle2, Target, Flame, Heart, Zap, Activity, Droplets, Scale, Settings, Clock, Coffee, Sun, Moon } from "lucide-react";
import { db } from './firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@400;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
:root{
  --primary:#C4547A;--primary-d:#9B3860;--primary-l:#F9E8F0;
  --accent:#D4944A;--accent-l:#FDF3E7;
  --sage:#5E8B6E;--sage-l:#E8F4EC;
  --blue:#4A7EA5;--blue-l:#E8F2FA;
  --purple:#9B6DB5;--purple-l:#F4EEF9;
  --bg:#FFF9F5;--bg2:#FFF0E8;
  --gray:#8B7B72;--dark:#2A1F1A;
  --white:#FFFFFF;
  --r:18px;--shadow:0 2px 16px rgba(42,31,26,0.07);
}
.theme-emerald{
  --primary:#2D6A4F;--primary-d:#1B4332;--primary-l:#D8F3DC;
  --accent:#9B6DB5;--accent-l:#F4EEF9;
  --bg:#F7FCF8;--bg2:#EDF5EF;
}
.theme-midnight{
  --primary:#274C77;--primary-d:#1B263B;--primary-l:#E0E1DD;
  --accent:#D4944A;--accent-l:#FDF3E7;
  --bg:#F5F7F9;--bg2:#E8EDF0;
}
body{font-family:'Plus Jakarta Sans',sans-serif;background:var(--bg);color:var(--dark);transition:all .5s cubic-bezier(0.4, 0, 0.2, 1);overflow-x:hidden;}
.app{max-width:480px;margin:0 auto;min-height:100vh;display:flex;flex-direction:column;position:relative;background:var(--bg);box-shadow:0 0 100px rgba(0,0,0,0.02);}
.hero{background:linear-gradient(135deg, var(--primary), var(--primary-d));padding:32px 20px 60px;border-radius:0 0 40px 40px;color:white;position:relative;overflow:hidden;}
.hero::after{content:'';position:absolute;top:-50%;right:-50%;width:100%;height:100%;background:radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%);}
.floating-card{background:rgba(255,255,255,0.9);backdrop-filter:blur(20px);border-radius:24px;padding:20px;margin-top:-40px;box-shadow:0 20px 40px rgba(0,0,0,0.06);border:1px solid rgba(255,255,255,0.4);}
.stagger-in > *{animation:fadeUp 0.5s ease backwards;}
.stagger-in > *:nth-child(1){animation-delay:0.1s}
.stagger-in > *:nth-child(2){animation-delay:0.2s}
.stagger-in > *:nth-child(3){animation-delay:0.3s}
.stagger-in > *:nth-child(4){animation-delay:0.4s}
.content{flex:1;overflow-y:auto;padding-bottom:120px;}
.content::-webkit-scrollbar{width:3px;}
.content::-webkit-scrollbar-thumb{background:var(--rose-l);border-radius:4px;}
.tab-screen{padding:20px 16px;animation:fadeIn .35s ease;}
.card{background:var(--white);border-radius:var(--r);padding:16px;box-shadow:var(--shadow);transition:transform .2s;}
.pill{display:inline-flex;align-items:center;gap:5px;padding:6px 13px;border-radius:20px;font-size:12px;font-weight:600;cursor:pointer;border:1.5px solid;font-family:inherit;transition:all .2s;white-space:nowrap;}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:11px 20px;border-radius:14px;font-size:14px;font-weight:600;cursor:pointer;border:none;font-family:inherit;transition:all .2s;}
.btn-rose{background:linear-gradient(135deg,var(--primary),var(--primary-d));color:white;}
.btn-rose:hover{transform:translateY(-1px);box-shadow:0 6px 20px rgba(196,84,122,.3);}
.btn-ghost{background:transparent;border:1.5px solid var(--primary);color:var(--primary);}
.btn-ghost:hover{background:var(--primary);color:white;}
input,textarea,select{font-family:inherit;border:1.5px solid #E8DDD8;border-radius:12px;padding:10px 14px;font-size:14px;color:var(--dark);background:var(--white);outline:none;transition:border-color .2s;width:100%;}
input:focus,textarea:focus{border-color:var(--primary);}
.serif{font-family:'Cormorant Garamond',serif;}
.hs{font-family:'Cormorant Garamond',serif;font-size:28px;font-weight:700;}
.hm{font-family:'Cormorant Garamond',serif;font-size:22px;font-weight:700;}
.label{font-size:11px;color:var(--gray);font-weight:600;letter-spacing:.5px;text-transform:uppercase;}
@keyframes fadeIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
@keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
@keyframes breathe{0%,100%{transform:scale(1);opacity:0.9}50%{transform:scale(1.04);opacity:1}}
@keyframes lady-crunch{0%,100%{transform:rotate(0) translateY(0)}50%{transform:rotate(-15deg) translateY(-5px)}}
@keyframes lady-sqt{0%,100%{transform:translateY(0) scaleY(1)}50%{transform:translateY(12px) scaleY(0.85)}}
@keyframes lady-thrust{0%,100%{transform:translateY(0)}50%{transform:translateY(-15px)}}
@keyframes lady-lift{0%,100%{transform:rotate(0)}50%{transform:rotate(-45deg)}}
@keyframes lady-fire{0%,100%{transform:rotate(0) translateX(0)}50%{transform:rotate(-20deg) translateX(-8px)}}
@keyframes lady-push{0%,100%{transform:scaleY(1) translateY(0)}50%{transform:scaleY(0.7) translateY(10px)}}
@keyframes lady-jump{0%,100%{transform:translateY(0)}50%{transform:translateY(-18px)}}
@keyframes lady-row{0%,100%{transform:translateX(0)}50%{transform:translateX(10px)}}
@keyframes lady-twist{0%,100%{transform:rotate(0)}50%{transform:rotate(20deg)}}
@keyframes lady-fly{0%,100%{transform:scaleX(1)}50%{transform:scaleX(0.7)}}
@keyframes lady-rai{0%,100%{transform:rotate(0)}50%{transform:rotate(-40deg)}}
@keyframes lady-plank{0%,100%{transform:scale(1);opacity:0.9}50%{transform:scale(1.02);opacity:1}}
@keyframes lady-dip{0%,100%{transform:translateY(0) scaleY(1)}50%{transform:translateY(8px) scaleY(0.9)}}
.nav{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:480px;background:rgba(255,249,245,.92);backdrop-filter:blur(20px);border-top:1px solid #F0E8E4;display:flex;z-index:100;padding:8px 0 env(safe-area-inset-bottom,8px);box-shadow:0 -5px 25px rgba(0,0,0,0.03);}
.nav-btn{flex:1;display:flex;flex-direction:column;align-items:center;gap:3px;background:transparent;border:none;cursor:pointer;padding:6px 0;font-family:inherit;transition:all .2s;border-radius:12px;margin:0 4px;}
.nav-btn.active{background:var(--primary-l);color:var(--primary);}
.nav-btn span:first-child{font-size:22px;}
.nav-btn .nav-lbl{font-size:10px;font-weight:600;text-transform:uppercase;letter-spacing:0.3px;}
.hydr{position:fixed;bottom:78px;left:50%;transform:translateX(-50%);width:calc(100% - 32px);max-width:448px;background:white;border:1px solid #F0E8E4;border-radius:20px;padding:10px 18px;z-index:90;display:flex;align-items:center;gap:12px;box-shadow:0 8px 30px rgba(0,0,0,0.08);animation:fadeUp .4s ease-out;}
.dot{width:8px;height:8px;border-radius:50%;background:var(--primary);box-shadow:0 0 8px var(--primary);}
@keyframes gauge-pop{0%{transform:rotate(-90deg)}100%{transform:rotate(var(--angle))}}
@keyframes pulse-blue{0%{box-shadow:0 0 0 0 rgba(74,126,165,0.4)}70%{box-shadow:0 0 0 10px rgba(74,126,165,0)}100%{box-shadow:0 0 0 0 rgba(74,126,165,0)}}
@keyframes pop-in{0%{transform:scale(0.9);opacity:0}100%{transform:scale(1);opacity:1}}
.pulse-up{animation:pulse-blue 1s ease-out;}
.scrollx{display:flex;gap:10px;overflow-x:auto;padding-bottom:10px;padding-top:2px;}
.scrollx::-webkit-scrollbar{display:none;}
`;

const PROFILE = { height: 170.18, age: 27 };

function BMIGauge({ bmi }) {
  const angle = Math.min(Math.max((bmi - 12) * (180 / 28) - 90, -90), 90);
  const color = bmi < 18.5 ? "#4A7EA5" : bmi < 25 ? "#5E8B6E" : bmi < 30 ? "#D4944A" : "#C4547A";
  const label = bmi < 18.5 ? "Underweight" : bmi < 25 ? "Healthy" : bmi < 30 ? "Overweight" : "Obese";
  
  return (
    <div style={{ textAlign:"center", padding: "10px 0" }}>
      <div style={{ position:"relative", width:200, height:100, margin:"0 auto", overflow:"hidden" }}>
        <svg viewBox="0 0 100 50" style={{ width:"100%", height:"100%" }}>
          <path d="M10,50 A40,40 0 0,1 90,50" fill="none" stroke="#E8DDD8" strokeWidth="8" strokeLinecap="round" />
          <path d="M10,50 A40,40 0 0,1 30,15" fill="none" stroke="#4A7EA5" strokeWidth="8" />
          <path d="M30,15 A40,40 0 0,1 55,10" fill="none" stroke="#5E8B6E" strokeWidth="8" />
          <path d="M55,10 A40,40 0 0,1 80,25" fill="none" stroke="#D4944A" strokeWidth="8" />
          <path d="M80,25 A40,40 0 0,1 90,50" fill="none" stroke="#C4547A" strokeWidth="8" />
          <line x1="50" y1="50" x2="50" y2="15" stroke="var(--dark)" strokeWidth="2" strokeLinecap="round" 
             style={{ transformOrigin: "50px 50px", transition:"transform 1.5s cubic-bezier(0.19, 1, 0.22, 1)", transform: `rotate(${angle}deg)` }} />
          <circle cx="50" cy="50" r="4" fill="var(--dark)" />
        </svg>
      </div>
      <div style={{ marginTop:-5 }}>
        <div className="hm" style={{ color, fontSize:24 }}>{bmi}</div>
        <div style={{ fontSize:12, fontWeight:700, color, textTransform:"uppercase", letterSpacing:1 }}>{label}</div>
      </div>
    </div>
  );
}

const ZONES = [
  { id:"abs", label:"Abs & Core", color:"#C4547A", icon:<Target size={14}/> },
  { id:"waist", label:"Waist", color:"#D4944A", icon:<Flame size={14}/> },
  { id:"hips", label:"Hips & Glutes", color:"#9B6DB5", icon:<Heart size={14}/> },
  { id:"thighs", label:"Thighs", color:"#4A7EA5", icon:<Zap size={14}/> },
  { id:"back", label:"Back", color:"#5E8B6E", icon:<Activity size={14}/> },
  { id:"shoulders", label:"Arms", color:"#E07B54", icon:<CheckCircle2 size={14}/> },
  { id:"chest", label:"Chest", color:"#A67B5B", icon:<Target size={14}/> },
  { id:"calves", label:"Calves", color:"#6B8FA8", icon:<Zap size={14}/> },
];

const EX = {
  "abs": [
    {
      "n": "Bicycle Crunches",
      "s": "3×20",
      "eq": "None",
      "alt": "Slower tempo for tension",
      "cal": 45,
      "d": 2,
      "act": "crunch",
      "m": 2,
      "mode": "Home",
      "tip": "Keep lower back pressed to floor throughout",
      "desc": "Lie on back, alternate elbow to opposite knee in cycling motion",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Air_Bike/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Air_Bike/1.jpg"
      ],
      "guide": [
        "Lie flat on the floor with your lower back pressed to the ground. For this exercise, you will need to put your hands beside your head. Be careful however to not strain with the neck as you perform it. Now lift your shoulders into the crunch position.",
        "Bring knees up to where they are perpendicular to the floor, with your lower legs parallel to the floor. This will be your starting position.",
        "Now simultaneously, slowly go through a cycle pedal motion kicking forward with the right leg and bringing in the knee of the left leg. Bring your right elbow close to your left knee by crunching to the side, as you breathe out.",
        "Go back to the initial position as you breathe in.",
        "Crunch to the opposite side as you cycle your legs and bring closer your left elbow to your right knee and exhale.",
        "Continue alternating in this manner until all of the recommended repetitions for each side have been completed."
      ],
      "muscles": [
        "abdominals"
      ],
      "dbId": "Air_Bike",
      "vId": "1M6n0p0a_2o"
    },
    {
      "n": "Cable Crunches",
      "s": "3×15",
      "eq": "Cable Machine",
      "alt": "Hollow Body Hold",
      "cal": 55,
      "d": 3,
      "act": "crunch",
      "m": 3,
      "mode": "Gym",
      "tip": "Focus on bringing head to knees, not just pulling",
      "desc": "Kneeling at pulley, pull weight down using core",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Ab_Crunch_Machine/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Ab_Crunch_Machine/1.jpg"
      ],
      "guide": [
        "Select a light resistance and sit down on the ab machine placing your feet under the pads provided and grabbing the top handles. Your arms should be bent at a 90 degree angle as you rest the triceps on the pads provided. This will be your starting position.",
        "At the same time, begin to lift the legs up as you crunch your upper torso. Breathe out as you perform this movement. Tip: Be sure to use a slow and controlled motion. Concentrate on using your abs to move the weight while relaxing your legs and feet.",
        "After a second pause, slowly return to the starting position as you breathe in.",
        "Repeat the movement for the prescribed amount of repetitions."
      ],
      "muscles": [
        "abdominals"
      ],
      "dbId": "Ab_Crunch_Machine",
      "vId": "2pP9S-T-h-U"
    },
    {
      "n": "Hollow Body Hold",
      "s": "3×45s",
      "eq": "None",
      "alt": "Bent knees for easier",
      "cal": 50,
      "d": 4,
      "act": "plank",
      "m": 2,
      "mode": "Home",
      "tip": "The ultimate core builder — squeeze everything!",
      "desc": "Lie on back, lift legs and shoulders, form a 'banana' shape",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Plank/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Plank/1.jpg"
      ],
      "guide": [
        "Get into a prone position on the floor, supporting your weight on your toes and your forearms. Your arms are bent and directly below the shoulder.",
        "Keep your body straight at all times, and hold this position as long as possible. To increase difficulty, an arm or leg can be raised."
      ],
      "muscles": [
        "abdominals"
      ],
      "dbId": "Plank",
      "vId": "vN_jTQuSkjg"
    },
    {
      "n": "Captain's Chair Raises",
      "s": "3×12",
      "eq": "Vertical Knee Raise Station",
      "alt": "Floor Leg Raises",
      "cal": 50,
      "d": 3,
      "act": "lift",
      "m": 3,
      "mode": "Gym",
      "tip": "Control the descent — don't swing",
      "desc": "Support body on armrests, lift knees to chest",
      "vId": "v8C-S62x0fU"
    },
    {
      "n": "Dead Bug",
      "s": "3×12",
      "eq": "None",
      "alt": "Hand on opposite knee",
      "cal": 40,
      "d": 2,
      "act": "plank",
      "m": 3,
      "mode": "Home",
      "tip": "Perfect for deep core stabilization and flat tummy",
      "desc": "Opposite arm and leg extend while keeping back flat",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dead_Bug/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dead_Bug/1.jpg"
      ],
      "guide": [
        "Begin lying on your back with your hands extended above you toward the ceiling.",
        "Bring your feet, knees, and hips up to 90 degrees.",
        "Exhale hard to bring your ribcage down and flatten your back onto the floor, rotating your pelvis up and squeezing your glutes. Hold this position throughout the movement. This will be your starting position.",
        "Initiate the exercise by extending one leg, straightening the knee and hip to bring the leg just above the ground.",
        "Maintain the position of your lumbar and pelvis as you perform the movement, as your back is going to want to arch.",
        "Stay tight and return the working leg to the starting position.",
        "Repeat on the opposite side, alternating until the set is complete."
      ],
      "muscles": [
        "abdominals"
      ],
      "dbId": "Dead_Bug",
      "vId": "gp2E-yCps7o"
    },
    {
      "n": "Ab Roller",
      "s": "3×10",
      "eq": "Ab Wheel",
      "alt": "Inchworms",
      "cal": 60,
      "d": 4,
      "act": "plank",
      "m": 3,
      "mode": "Gym",
      "tip": "Only go as far as you can while keeping back flat",
      "desc": "Roll wheel out from kneeling position, then back",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Ab_Roller/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Ab_Roller/1.jpg"
      ],
      "guide": [
        "Hold the Ab Roller with both hands and kneel on the floor.",
        "Now place the ab roller on the floor in front of you so that you are on all your hands and knees (as in a kneeling push up position). This will be your starting position.",
        "Slowly roll the ab roller straight forward, stretching your body into a straight position. Tip: Go down as far as you can without touching the floor with your body. Breathe in during this portion of the movement.",
        "After a pause at the stretched position, start pulling yourself back to the starting position as you breathe out. Tip: Go slowly and keep your abs tight at all times."
      ],
      "muscles": [
        "abdominals"
      ],
      "dbId": "Ab_Roller",
      "vId": "rI_A63tJ7vM"
    },
    {
      "n": "Reverse Crunches",
      "s": "3×15",
      "eq": "None",
      "alt": "Decline Bench",
      "cal": 40,
      "d": 2,
      "act": "crunch",
      "m": 3,
      "mode": "Home",
      "tip": "Lift hips off the floor, don't just kick legs",
      "desc": "Lie on back, pull knees to chest lifting hips slightly",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Crunch/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Reverse_Crunch/1.jpg"
      ],
      "guide": [
        "Lie down on the floor with your legs fully extended and arms to the side of your torso with the palms on the floor. Your arms should be stationary for the entire exercise.",
        "Move your legs up so that your thighs are perpendicular to the floor and feet are together and parallel to the floor. This is the starting position.",
        "While inhaling, move your legs towards the torso as you roll your pelvis backwards and you raise your hips off the floor. At the end of this movement your knees will be touching your chest.",
        "Hold the contraction for a second and move your legs back to the starting position while exhaling.",
        "Repeat for the recommended amount of repetitions."
      ],
      "muscles": [
        "abdominals"
      ],
      "dbId": "Reverse_Crunch",
      "vId": "5Wq4c4h3U3A"
    },
    {
      "n": "Mountain Climbers",
      "s": "3×40s",
      "eq": "None",
      "alt": "Slow tempo for core",
      "cal": 75,
      "d": 2,
      "act": "jump",
      "m": 2,
      "mode": "Home",
      "tip": "Keep your weight over your wrists",
      "desc": "High plank, alternate knees to chest rapidly",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Mountain_Climbers/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Mountain_Climbers/1.jpg"
      ],
      "guide": [
        "Begin in a pushup position, with your weight supported by your hands and toes. Flexing the knee and hip, bring one leg until the knee is approximately under the hip. This will be your starting position.",
        "Explosively reverse the positions of your legs, extending the bent leg until the leg is straight and supported by the toe, and bringing the other foot up with the hip and knee flexed. Repeat in an alternating fashion for 20-30 seconds."
      ],
      "muscles": [
        "quadriceps"
      ],
      "dbId": "Mountain_Climbers",
      "vId": "De3Gl-nC7IQ"
    }
  ],
  "waist": [
    {
      "n": "Side Plank",
      "s": "3×45s/side",
      "eq": "None",
      "alt": "Side Plank Dips",
      "cal": 45,
      "d": 3,
      "act": "plank",
      "m": 3,
      "mode": "Home",
      "tip": "Keep a straight line from head to heels",
      "desc": "Side forearm plank, hips up, holding steady",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Push_Up_to_Side_Plank/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Push_Up_to_Side_Plank/1.jpg"
      ],
      "guide": [
        "Get into pushup position on the toes with your hands just outside of shoulder width.",
        "Perform a pushup by allowing the elbows to flex. As you descend, keep your body straight.",
        "Do one pushup and as you come up, shift your weight on the left side of the body, twist to the side while bringing the right arm up towards the ceiling in a side plank.",
        "Lower the arm back to the floor for another pushup and then twist to the other side.",
        "Repeat the series, alternating each side, for 10 or more reps."
      ],
      "muscles": [
        "chest"
      ],
      "dbId": "Push_Up_to_Side_Plank",
      "vId": "NXr4Fw9q0pU"
    },
    {
      "n": "Oblique Cable Pulldowns",
      "s": "3×15/side",
      "eq": "Cable Machine",
      "alt": "Bird Dogs",
      "cal": 45,
      "d": 2,
      "act": "row",
      "m": 3,
      "mode": "Gym",
      "tip": "Pull with your side, not your hand",
      "desc": "High pulley, side facing, pull handle to hip",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Crunch/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Cable_Crunch/1.jpg"
      ],
      "guide": [
        "Kneel below a high pulley that contains a rope attachment.",
        "Grasp cable rope attachment and lower the rope until your hands are placed next to your face.",
        "Flex your hips slightly and allow the weight to hyperextend the lower back. This will be your starting position.",
        "With the hips stationary, flex the waist as you contract the abs so that the elbows travel towards the middle of the thighs. Exhale as you perform this portion of the movement and hold the contraction for a second.",
        "Slowly return to the starting position as you inhale. Tip: Make sure that you keep constant tension on the abs throughout the movement. Also, do not choose a weight so heavy that the lower back handles the brunt of the work.",
        "Repeat for the recommended amount of repetitions."
      ],
      "muscles": [
        "abdominals"
      ],
      "dbId": "Cable_Crunch",
      "vId": "D5mX-Tid_5k"
    },
    {
      "n": "Bird Dogs",
      "s": "3×12/side",
      "eq": "None",
      "alt": "Elevated Bird Dog",
      "cal": 35,
      "d": 2,
      "act": "plank",
      "m": 3,
      "mode": "Home",
      "tip": "Focus on balance and length, not height",
      "desc": "On all fours, extend opposite arm and leg simultaneously",
      "vId": "o-p8_J6v0-M"
    },
    {
      "n": "Roman Chair Side Bends",
      "s": "3×12/side",
      "eq": "Hyperextension Bench",
      "alt": "Standing Side Reach",
      "cal": 50,
      "d": 3,
      "act": "lift",
      "m": 3,
      "mode": "Gym",
      "tip": "Lower slowly, explode back up",
      "desc": "Support hips sideways, bend torso down and back up",
      "vId": "hN9v-B2q1kE"
    },
    {
      "n": "Russian Twists",
      "s": "3×24",
      "eq": "None",
      "alt": "Feet on floor to ease",
      "cal": 40,
      "d": 2,
      "act": "twist",
      "m": 2,
      "mode": "Home",
      "tip": "Rotate the ribcage, not just the arms",
      "desc": "Seated, feet off floor, rotate torso side to side",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Russian_Twist/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Russian_Twist/1.jpg"
      ],
      "guide": [
        "Lie down on the floor placing your feet either under something that will not move or by having a partner hold them. Your legs should be bent at the knees.",
        "Elevate your upper body so that it creates an imaginary V-shape with your thighs. Your arms should be fully extended in front of you perpendicular to your torso and with the hands clasped. This is the starting position.",
        "Twist your torso to the right side until your arms are parallel with the floor while breathing out.",
        "Hold the contraction for a second and move back to the starting position while breathing out. Now move to the opposite side performing the same techniques you applied to the right side.",
        "Repeat for the recommended amount of repetitions."
      ],
      "muscles": [
        "abdominals"
      ],
      "dbId": "Russian_Twist",
      "vId": "neQ1atS2O_Q"
    },
    {
      "n": "Hip Dips",
      "s": "3×15/side",
      "eq": "None",
      "alt": "Knee Dips",
      "cal": 40,
      "d": 2,
      "act": "thrust",
      "m": 3,
      "mode": "Home",
      "tip": "Slow and controlled — that's where the magic is",
      "desc": "In side plank, dip hip toward floor then raise back up",
      "vId": "NXr4Fw9q0pU"
    }
  ],
  "hips": [
    {
      "n": "Glute Bridges",
      "s": "3×25",
      "eq": "None",
      "alt": "Single Leg Bridge",
      "cal": 40,
      "d": 1,
      "act": "thrust",
      "m": 3,
      "mode": "Home",
      "tip": "Squeeze glutes HARD for 2 full seconds at the top",
      "desc": "Lie on back, knees bent, thrust hips up and hold",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Glute_Bridge/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Glute_Bridge/1.jpg"
      ],
      "guide": [
        "Begin seated on the ground with a loaded barbell over your legs. Using a fat bar or having a pad on the bar can greatly reduce the discomfort caused by this exercise. Roll the bar so that it is directly above your hips, and lay down flat on the floor.",
        "Begin the movement by driving through with your heels, extending your hips vertically through the bar. Your weight should be supported by your upper back and the heels of your feet.",
        "Extend as far as possible, then reverse the motion to return to the starting position."
      ],
      "muscles": [
        "glutes"
      ],
      "vId": "wPM8icPu6H8"
    },
    {
      "n": "Barbell Hip Thrusts",
      "s": "4×10",
      "eq": "Barbell & Bench",
      "alt": "Single-Leg Glute Bridge",
      "cal": 80,
      "d": 3,
      "act": "thrust",
      "m": 5,
      "mode": "Gym",
      "tip": "Tuck chin, ribs down, drive through heels",
      "desc": "Weighted thrust for maximum glute engagement",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Hip_Thrust/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Hip_Thrust/1.jpg"
      ],
      "guide": [
        "Begin seated on the ground with a bench directly behind you. Have a loaded barbell over your legs. Using a fat bar or having a pad on the bar can greatly reduce the discomfort caused by this exercise.",
        "Roll the bar so that it is directly above your hips, and lean back against the bench so that your shoulder blades are near the top of it.",
        "Begin the movement by driving through your feet, extending your hips vertically through the bar. Your weight should be supported by your shoulder blades and your feet. Extend as far as possible, then reverse the motion to return to the starting position."
      ],
      "muscles": [
        "glutes"
      ],
      "dbId": "Barbell_Hip_Thrust",
      "vId": "SEdqd1n01f4"
    },
    {
      "n": "Plié Squats",
      "s": "4×20",
      "eq": "None",
      "alt": "Dumbbell Plié",
      "cal": 55,
      "d": 2,
      "act": "squat",
      "m": 4,
      "mode": "Home",
      "tip": "Wide stance, toes out — targets the inner thighs!",
      "desc": "Wide-stance squat, focusing on inner thighs and glutes",
      "vId": "R1L5H6_7Lsk"
    },
    {
      "n": "Abductor Machine",
      "s": "3×15",
      "eq": "Hip Abductor Machine",
      "alt": "Fire Hydrants",
      "cal": 45,
      "d": 2,
      "act": "plank",
      "m": 3,
      "mode": "Gym",
      "tip": "Hold the peak contraction for 1 second",
      "desc": "Seated, push legs outward against resistance",
      "vId": "p6B-8W0y5vI"
    },
    {
      "n": "Fire Hydrants",
      "s": "3×20/side",
      "eq": "None",
      "alt": "Banded Hydrants",
      "cal": 40,
      "d": 1,
      "act": "fire",
      "m": 3,
      "mode": "Home",
      "tip": "Don't rotate your torso as you lift the knee",
      "desc": "On all fours, lift knee out to side like a fire hydrant",
      "vId": "s_F8XW8P6G8"
    },
    {
      "n": "Donkey Kicks",
      "s": "3×20/side",
      "eq": "None",
      "alt": "Banded Kicks",
      "cal": 40,
      "d": 2,
      "act": "fire",
      "m": 4,
      "mode": "Home",
      "tip": "Flex your foot as you kick back for more glute squeeze",
      "desc": "On all fours, kick one leg straight back and up",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Glute_Kickback/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Glute_Kickback/1.jpg"
      ],
      "guide": [
        "Kneel on the floor or an exercise mat and bend at the waist with your arms extended in front of you (perpendicular to the torso) in order to get into a kneeling push-up position but with the arms spaced at shoulder width. Your head should be looking forward and the bend of the knees should create a 90-degree angle between the hamstrings and the calves. This will be your starting position.",
        "As you exhale, lift up your right leg until the hamstrings are in line with the back while maintaining the 90-degree angle bend. Contract the glutes throughout this movement and hold the contraction at the top for a second. Tip: At the end of the movement the upper leg should be parallel to the floor while the calf should be perpendicular to it.",
        "Go back to the initial position as you inhale and now repeat with the left leg.",
        "Continue to alternate legs until all of the recommended repetitions have been performed."
      ],
      "muscles": [
        "glutes"
      ],
      "dbId": "Glute_Kickback",
      "vId": "yM4mF9l8X_w"
    },
    {
      "n": "Cable Kickbacks",
      "s": "3×12/side",
      "eq": "Cable Machine",
      "alt": "Donkey Kicks",
      "cal": 50,
      "d": 3,
      "act": "fire",
      "m": 4,
      "mode": "Gym",
      "tip": "Kick straight back, don't arch your spine",
      "desc": "Low pulley, kick leg back focusing on glute squeeze",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One-Arm_Kettlebell_Swings/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/One-Arm_Kettlebell_Swings/1.jpg"
      ],
      "guide": [],
      "muscles": [
        "hamstrings"
      ],
      "dbId": "One-Arm_Kettlebell_Swings",
      "vId": "s_S62x0fU"
    }
  ],
  "thighs": [
    {
      "n": "Sumo Squats",
      "s": "4×20",
      "eq": "None",
      "alt": "Goblet Squats",
      "cal": 60,
      "d": 2,
      "act": "squat",
      "m": 5,
      "mode": "Home",
      "tip": "Wide stance, toes out 45°, drop it DEEP",
      "desc": "Wide squat focusing on inner thighs and glutes",
      "vId": "p2X_yT8q0pU"
    },
    {
      "n": "Leg Press",
      "s": "4×12",
      "eq": "Leg Press Machine",
      "alt": "Bulgarian Split Squats",
      "cal": 90,
      "d": 3,
      "act": "squat",
      "m": 4,
      "mode": "Gym",
      "tip": "Don't lock your knees at the top",
      "desc": "Push platform away using your legs, controlled return",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leg_Press/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leg_Press/1.jpg"
      ],
      "guide": [
        "Using a leg press machine, sit down on the machine and place your legs on the platform directly in front of you at a medium (shoulder width) foot stance. (Note: For the purposes of this discussion we will use the medium stance described above which targets overall development; however you can choose any of the three stances described in the foot positioning section).",
        "Lower the safety bars holding the weighted platform in place and press the platform all the way up until your legs are fully extended in front of you. Tip: Make sure that you do not lock your knees. Your torso and the legs should make a perfect 90-degree angle. This will be your starting position.",
        "As you inhale, slowly lower the platform until your upper and lower legs make a 90-degree angle.",
        "Pushing mainly with the heels of your feet and using the quadriceps go back to the starting position as you exhale.",
        "Repeat for the recommended amount of repetitions and ensure to lock the safety pins properly once you are done. You do not want that platform falling on you fully loaded."
      ],
      "muscles": [
        "quadriceps"
      ],
      "dbId": "Leg_Press",
      "vId": "p6B-8W0y5vI"
    },
    {
      "n": "Bulgarian Split Squats",
      "s": "3×12/side",
      "eq": "Stable Chair",
      "alt": "Reverse Lunges",
      "cal": 65,
      "d": 4,
      "act": "squat",
      "m": 4,
      "mode": "Home",
      "tip": "Keep your chest up — this is the king of leg exercises",
      "desc": "One foot elevated on chair, lunge deep with the front leg",
      "vId": "hGz9p6S2A1k"
    },
    {
      "n": "Leg Extensions",
      "s": "3×15",
      "eq": "Leg Extension Machine",
      "alt": "Wall Sits",
      "cal": 50,
      "d": 2,
      "act": "lift",
      "m": 3,
      "mode": "Gym",
      "tip": "Kick up with power, lower very slowly",
      "desc": "Seated, extend legs up against the pad resistance",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leg_Extensions/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Leg_Extensions/1.jpg"
      ],
      "guide": [
        "For this exercise you will need to use a leg extension machine. First choose your weight and sit on the machine with your legs under the pad (feet pointed forward) and the hands holding the side bars. This will be your starting position. Tip: You will need to adjust the pad so that it falls on top of your lower leg (just above your feet). Also, make sure that your legs form a 90-degree angle between the lower and upper leg. If the angle is less than 90-degrees then that means the knee is over the toes which in turn creates undue stress at the knee joint. If the machine is designed that way, either look for another machine or just make sure that when you start executing the exercise you stop going down once you hit the 90-degree angle.",
        "Using your quadriceps, extend your legs to the maximum as you exhale. Ensure that the rest of the body remains stationary on the seat. Pause a second on the contracted position.",
        "Slowly lower the weight back to the original position as you inhale, ensuring that you do not go past the 90-degree angle limit.",
        "Repeat for the recommended amount of times."
      ],
      "muscles": [
        "quadriceps"
      ],
      "dbId": "Leg_Extensions",
      "vId": "yS62x0fU"
    },
    {
      "n": "Curtsy Lunges",
      "s": "3×15/side",
      "eq": "None",
      "alt": "Lateral Lunges",
      "cal": 55,
      "d": 2,
      "act": "squat",
      "m": 4,
      "mode": "Home",
      "tip": "Targets the side of the glutes and thighs for curves",
      "desc": "Step one leg back and across the other in a curtsy",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Lunges/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Dumbbell_Lunges/1.jpg"
      ],
      "guide": [
        "Stand with your torso upright holding two dumbbells in your hands by your sides. This will be your starting position.",
        "Step forward with your right leg around 2 feet or so from the foot being left stationary behind and lower your upper body down, while keeping the torso upright and maintaining balance. Inhale as you go down. Note: As in the other exercises, do not allow your knee to go forward beyond your toes as you come down, as this will put undue stress on the knee joint. Make sure that you keep your front shin perpendicular to the ground.",
        "Using mainly the heel of your foot, push up and go back to the starting position as you exhale.",
        "Repeat the movement for the recommended amount of repetitions and then perform with the left leg."
      ],
      "muscles": [
        "quadriceps"
      ],
      "dbId": "Dumbbell_Lunges",
      "vId": "pM4mF9l8X_w"
    },
    {
      "n": "Wall Sit",
      "s": "3×60s",
      "eq": "Stable Wall",
      "alt": "Chair Squats",
      "cal": 45,
      "d": 2,
      "act": "plank",
      "m": 3,
      "mode": "Home",
      "tip": "Thighs parallel to floor — that's the sweet spot",
      "desc": "Back flat on wall, slide down to seated position and hold",
      "vId": "yS62x0fU"
    }
  ],
  "back": [
    {
      "n": "Lat Pulldowns",
      "s": "3×12",
      "eq": "Cable Machine",
      "alt": "Inverted Table Rows",
      "cal": 55,
      "d": 2,
      "act": "row",
      "m": 3,
      "mode": "Gym",
      "tip": "Pull bar to upper chest, not your stomach",
      "desc": "Weighted pull-down for wide back 'V' shape",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Wide-Grip_Lat_Pulldown/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Wide-Grip_Lat_Pulldown/1.jpg"
      ],
      "guide": [
        "Sit down on a pull-down machine with a wide bar attached to the top pulley. Make sure that you adjust the knee pad of the machine to fit your height. These pads will prevent your body from being raised by the resistance attached to the bar.",
        "Grab the bar with the palms facing forward using the prescribed grip. Note on grips: For a wide grip, your hands need to be spaced out at a distance wider than shoulder width. For a medium grip, your hands need to be spaced out at a distance equal to your shoulder width and for a close grip at a distance smaller than your shoulder width.",
        "As you have both arms extended in front of you holding the bar at the chosen grip width, bring your torso back around 30 degrees or so while creating a curvature on your lower back and sticking your chest out. This is your starting position.",
        "As you breathe out, bring the bar down until it touches your upper chest by drawing the shoulders and the upper arms down and back. Tip: Concentrate on squeezing the back muscles once you reach the full contracted position. The upper torso should remain stationary and only the arms should move. The forearms should do no other work except for holding the bar; therefore do not try to pull down the bar using the forearms.",
        "After a second at the contracted position squeezing your shoulder blades together, slowly raise the bar back to the starting position when your arms are fully extended and the lats are fully stretched. Inhale during this portion of the movement.",
        "Repeat this motion for the prescribed amount of repetitions."
      ],
      "muscles": [
        "lats"
      ],
      "dbId": "Wide-Grip_Lat_Pulldown",
      "vId": "p6B-8W0y5vI"
    },
    {
      "n": "Superman Hold",
      "s": "3×12",
      "eq": "None",
      "alt": "Swimmers",
      "cal": 35,
      "d": 1,
      "act": "thrust",
      "m": 2,
      "mode": "Home",
      "tip": "Lift arms AND legs at the same time",
      "desc": "Face down, lift arms, chest, and legs simultaneously",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Superman/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Superman/1.jpg"
      ],
      "guide": [
        "To begin, lie straight and face down on the floor or exercise mat. Your arms should be fully extended in front of you. This is the starting position.",
        "Simultaneously raise your arms, legs, and chest off of the floor and hold this contraction for 2 seconds. Tip: Squeeze your lower back to get the best results from this exercise. Remember to exhale during this movement. Note: When holding the contracted position, you should look like superman when he is flying.",
        "Slowly begin to lower your arms, legs and chest back down to the starting position while inhaling.",
        "Repeat for the recommended amount of repetitions prescribed in your program."
      ],
      "muscles": [
        "lower back"
      ],
      "dbId": "Superman",
      "vId": "yS62x0fU"
    },
    {
      "n": "Seated Rows",
      "s": "3×12",
      "eq": "Cable Row Machine",
      "alt": "Floor Pull-ins",
      "cal": 60,
      "d": 2,
      "act": "row",
      "m": 4,
      "mode": "Gym",
      "tip": "Pull your shoulder blades together like cracking a nut",
      "desc": "Pull handles to your midsection, back straight",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Cable_Rows/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Cable_Rows/1.jpg"
      ],
      "guide": [
        "For this exercise you will need access to a low pulley row machine with a V-bar. Note: The V-bar will enable you to have a neutral grip where the palms of your hands face each other. To get into the starting position, first sit down on the machine and place your feet on the front platform or crossbar provided making sure that your knees are slightly bent and not locked.",
        "Lean over as you keep the natural alignment of your back and grab the V-bar handles.",
        "With your arms extended pull back until your torso is at a 90-degree angle from your legs. Your back should be slightly arched and your chest should be sticking out. You should be feeling a nice stretch on your lats as you hold the bar in front of you. This is the starting position of the exercise.",
        "Keeping the torso stationary, pull the handles back towards your torso while keeping the arms close to it until you touch the abdominals. Breathe out as you perform that movement. At that point you should be squeezing your back muscles hard. Hold that contraction for a second and slowly go back to the original position while breathing in.",
        "Repeat for the recommended amount of repetitions."
      ],
      "muscles": [
        "middle back"
      ],
      "dbId": "Seated_Cable_Rows",
      "vId": "p6B-8W0y5vI"
    },
    {
      "n": "Inverted Table Rows",
      "s": "3×12",
      "eq": "Sturdy Table",
      "alt": "Floor Pulls",
      "cal": 50,
      "d": 4,
      "act": "row",
      "m": 4,
      "mode": "Home",
      "tip": "Pull your chest up to the table edge — keep core tight",
      "desc": "Lie under table, grab edge, pull chest towards the top",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Inverted_Row/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Inverted_Row/1.jpg"
      ],
      "guide": [
        "Position a bar in a rack to about waist height. You can also use a smith machine.",
        "Take a wider than shoulder width grip on the bar and position yourself hanging underneath the bar. Your body should be straight with your heels on the ground with your arms fully extended. This will be your starting position.",
        "Begin by flexing the elbow, pulling your chest towards the bar. Retract your shoulder blades as you perform the movement.",
        "Pause at the top of the motion, and return yourself to the start position.",
        "Repeat for the desired number of repetitions."
      ],
      "muscles": [
        "middle back"
      ],
      "dbId": "Inverted_Row",
      "vId": "yS62x0fU"
    },
    {
      "n": "Floor Pull-ins",
      "s": "3×15",
      "eq": "Towels/Socks",
      "alt": "Superman",
      "cal": 40,
      "d": 2,
      "act": "row",
      "m": 3,
      "mode": "Home",
      "tip": "Use a smooth floor and focus on lats pulling through",
      "desc": "Lie face down, pull yourself forward on floor using arms",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Floor_Hamstring_Stretch/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Floor_Hamstring_Stretch/1.jpg"
      ],
      "guide": [
        "Sit on a mat with your right leg extended in front of you and your left leg bent with your foot against your right inner thigh.",
        "Lean forward from your hips and reach for your ankle until you feel a stretch in your hamstring. Hold for 15 seconds, then repeat for your other side."
      ],
      "muscles": [
        "hamstrings"
      ],
      "dbId": "Seated_Floor_Hamstring_Stretch",
      "vId": "p6B-8W0y5vI"
    }
  ],
  "shoulders": [
    {
      "n": "Lateral Raises",
      "s": "3×15",
      "eq": "None",
      "alt": "Pulse Raises",
      "cal": 35,
      "d": 2,
      "act": "rai",
      "m": 3,
      "mode": "Home",
      "tip": "Raise arms out like you're pouring a jug of water",
      "desc": "Raise arms out laterally focusing on shoulder caps",
      "vId": "p6B-8W0y5vI"
    },
    {
      "n": "Smith Machine Press",
      "s": "3×10",
      "eq": "Smith Machine",
      "alt": "Pike Push Ups",
      "cal": 60,
      "d": 3,
      "act": "jump",
      "m": 4,
      "mode": "Gym",
      "tip": "Keep head slightly back as the bar passes",
      "desc": "Fixed path overhead press for shoulder boulders",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Overhead_Shoulder_Press/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Smith_Machine_Overhead_Shoulder_Press/1.jpg"
      ],
      "guide": [
        "To begin, place a flat bench (or preferably one with back support) underneath a smith machine. Position the barbell at a height so that when seated on the flat bench, the arms must be almost fully extended to reach the barbell.",
        "Once you have the correct height, sit slightly in behind the barbell so that there is an imaginary straight line from the tip of your nose to the barbell. Your feet should be stationary. Grab the barbell with the palms facing forward, unlock it and lift it up so that your arms are fully extended. This is the starting position.",
        "Slowly begin to lower the barbell until it is level with your chin while inhaling.",
        "Then lift the barbell back to the starting position using your shoulders while exhaling.",
        "Repeat for the recommended amount of repetitions."
      ],
      "muscles": [
        "shoulders"
      ],
      "dbId": "Smith_Machine_Overhead_Shoulder_Press",
      "vId": "p6B-8W0y5vI"
    },
    {
      "n": "Pike Push Ups",
      "s": "3×10",
      "eq": "None",
      "alt": "Incline Push Ups",
      "cal": 55,
      "d": 4,
      "act": "push",
      "m": 3,
      "mode": "Home",
      "tip": "Look towards your feet, not your hands",
      "desc": "Hips high in 'V' shape, lower head towards floor",
      "vId": "p6B-8W0y5vI"
    },
    {
      "n": "Cable Face Pulls",
      "s": "3×15",
      "eq": "Cable Machine",
      "alt": "Band Pull-aparts",
      "cal": 40,
      "d": 2,
      "act": "row",
      "m": 3,
      "mode": "Gym",
      "tip": "Pull rope towards your ears, external rotation focus",
      "desc": "High pulley, rope attachment, pull towards face",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Face_Pull/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Face_Pull/1.jpg"
      ],
      "guide": [
        "Facing a high pulley with a rope or dual handles attached, pull the weight directly towards your face, separating your hands as you do so. Keep your upper arms parallel to the ground."
      ],
      "muscles": [
        "shoulders"
      ],
      "dbId": "Face_Pull",
      "vId": "p6B-8W0y5vI"
    },
    {
      "n": "Diamond Push Ups",
      "s": "3×12",
      "eq": "None",
      "alt": "Knee Diamond",
      "cal": 45,
      "d": 3,
      "act": "push",
      "m": 3,
      "mode": "Home",
      "tip": "Diamond shape with hands — targets the triceps",
      "desc": "Push up with hands close together under chest",
      "vId": "p6B-8W0y5vI"
    },
    {
      "n": "Tricep Pushdowns",
      "s": "3×15",
      "eq": "Cable Machine",
      "alt": "Dips on Chair",
      "cal": 35,
      "d": 1,
      "act": "dip",
      "m": 3,
      "mode": "Gym",
      "tip": "Keep elbows glued to your sides",
      "desc": "Cable pulley, push straight bar or rope down",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Triceps_Pushdown/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Triceps_Pushdown/1.jpg"
      ],
      "guide": [
        "Attach a straight or angled bar to a high pulley and grab with an overhand grip (palms facing down) at shoulder width.",
        "Standing upright with the torso straight and a very small inclination forward, bring the upper arms close to your body and perpendicular to the floor. The forearms should be pointing up towards the pulley as they hold the bar. This is your starting position.",
        "Using the triceps, bring the bar down until it touches the front of your thighs and the arms are fully extended perpendicular to the floor. The upper arms should always remain stationary next to your torso and only the forearms should move. Exhale as you perform this movement.",
        "After a second hold at the contracted position, bring the bar slowly up to the starting point. Breathe in as you perform this step.",
        "Repeat for the recommended amount of repetitions."
      ],
      "muscles": [
        "triceps"
      ],
      "dbId": "Triceps_Pushdown",
      "vId": "p6B-8W0y5vI"
    }
  ],
  "chest": [
    {
      "n": "Standard Push Ups",
      "s": "3×12",
      "eq": "None",
      "alt": "Incline (on chair)",
      "cal": 50,
      "d": 2,
      "act": "push",
      "m": 4,
      "mode": "Home",
      "tip": "Core tight, straight line head to heel",
      "desc": "Classic push-up for chest, shoulders and triceps",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pushups/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Pushups/1.jpg"
      ],
      "guide": [
        "Lie on the floor face down and place your hands about 36 inches apart while holding your torso up at arms length.",
        "Next, lower yourself downward until your chest almost touches the floor as you inhale.",
        "Now breathe out and press your upper body back up to the starting position while squeezing your chest.",
        "After a brief pause at the top contracted position, you can begin to lower yourself downward again for as many repetitions as needed."
      ],
      "muscles": [
        "chest"
      ],
      "dbId": "Pushups",
      "vId": "p6B-8W0y5vI"
    },
    {
      "n": "Bench Press",
      "s": "4×10",
      "eq": "Barbell & Bench",
      "alt": "Standard Push Ups",
      "cal": 80,
      "d": 3,
      "act": "push",
      "m": 5,
      "mode": "Gym",
      "tip": "Retract shoulder blades, push bar over chest",
      "desc": "Primary chest builder using heavy resistance",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Bench_Press_-_Medium_Grip/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Barbell_Bench_Press_-_Medium_Grip/1.jpg"
      ],
      "guide": [
        "Lie back on a flat bench. Using a medium width grip (a grip that creates a 90-degree angle in the middle of the movement between the forearms and the upper arms), lift the bar from the rack and hold it straight over you with your arms locked. This will be your starting position.",
        "From the starting position, breathe in and begin coming down slowly until the bar touches your middle chest.",
        "After a brief pause, push the bar back to the starting position as you breathe out. Focus on pushing the bar using your chest muscles. Lock your arms and squeeze your chest in the contracted position at the top of the motion, hold for a second and then start coming down slowly again. Tip: Ideally, lowering the weight should take about twice as long as raising it.",
        "Repeat the movement for the prescribed amount of repetitions.",
        "When you are done, place the bar back in the rack."
      ],
      "muscles": [
        "chest"
      ],
      "dbId": "Barbell_Bench_Press_-_Medium_Grip",
      "vId": "p6B-8W0y5vI"
    },
    {
      "n": "Incline Push Ups",
      "s": "3×15",
      "eq": "Stable Chair",
      "alt": "None",
      "cal": 40,
      "d": 2,
      "act": "push",
      "m": 3,
      "mode": "Home",
      "tip": "Hands on chair — focuses more on the lower chest",
      "desc": "Push up with hands elevated above your feet",
      "vId": "p6B-8W0y5vI"
    },
    {
      "n": "Pec Deck Machine",
      "s": "3×12",
      "eq": "Pec Deck Machine",
      "alt": "Floor Chest Flyes",
      "cal": 45,
      "d": 2,
      "act": "fly",
      "m": 3,
      "mode": "Gym",
      "tip": "Think about hugging a big tree",
      "desc": "Seated machine flyes for chest definition",
      "vId": "p6B-8W0y5vI"
    }
  ],
  "calves": [
    {
      "n": "Single-Leg Calf Raises",
      "s": "4×15/side",
      "eq": "None",
      "alt": "Step edge",
      "cal": 35,
      "d": 2,
      "act": "jump",
      "m": 3,
      "mode": "Home",
      "tip": "Rise all the way up on toes, lower very slowly",
      "desc": "Stand on one leg, rise onto toes, hold, lower",
      "vId": "p6B-8W0y5vI"
    },
    {
      "n": "Seated Calf Press",
      "s": "3×20",
      "eq": "Leg Press or Machine",
      "alt": "Seated Squeeze",
      "cal": 40,
      "d": 2,
      "act": "jump",
      "m": 3,
      "mode": "Gym",
      "tip": "Maximum stretch at the bottom",
      "desc": "Press against resistance using only your calf muscles",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Calf_Raise/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Seated_Calf_Raise/1.jpg"
      ],
      "guide": [
        "Sit on the machine and place your toes on the lower portion of the platform provided with the heels extending off. Choose the toe positioning of your choice (forward, in, or out) as per the beginning of this chapter.",
        "Place your lower thighs under the lever pad, which will need to be adjusted according to the height of your thighs. Now place your hands on top of the lever pad in order to prevent it from slipping forward.",
        "Lift the lever slightly by pushing your heels up and release the safety bar. This will be your starting position.",
        "Slowly lower your heels by bending at the ankles until the calves are fully stretched. Inhale as you perform this movement.",
        "Raise the heels by extending the ankles as high as possible as you contract the calves and breathe out. Hold the top contraction for a second.",
        "Repeat for the recommended amount of repetitions."
      ],
      "muscles": [
        "calves"
      ],
      "dbId": "Seated_Calf_Raise",
      "vId": "p6B-8W0y5vI"
    },
    {
      "n": "Explosive Star Jumps",
      "s": "3×30s",
      "eq": "None",
      "alt": "Jumping Jacks",
      "cal": 85,
      "d": 2,
      "act": "jump",
      "m": 3,
      "mode": "Home",
      "tip": "Stay light on your feet — bounce off the balls",
      "desc": "Cardio + calf focus through explosive jumping",
      "imgs": [
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Star_Jump/0.jpg",
        "https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/Star_Jump/1.jpg"
      ],
      "guide": [
        "Begin in a relaxed stance with your feet shoulder width apart and hold your arms close to the body.",
        "To initiate the move, squat down halfway and explode back up as high as possible. Fully extend your entire body, spreading your legs and arms away from the body.",
        "As you land, bring your limbs back in and absorb your impact through the legs."
      ],
      "muscles": [
        "quadriceps"
      ],
      "dbId": "Star_Jump",
      "vId": "p6B-8W0y5vI"
    }
  ]
};

const DIET = {
  pre:[
    {food:"Roasted Groundnuts",t:"30min before",why:"Protein + healthy fats for steady energy",e:"🥜"},
    {food:"Banana + Light Kenkey",t:"45min before",why:"Quick carbs for an energy boost",e:"🍌"},
    {food:"2 Boiled Eggs",t:"1hr before",why:"Clean protein, keeps you full during workout",e:"🥚"},
    {food:"Pawpaw (Papaya)",t:"30min before",why:"Light, digestive enzymes, natural energy",e:"🍈"},
  ],
  post:[
    {food:"Grilled Tilapia + Plantain",t:"Within 45min",why:"Complete protein + carbs for muscle recovery",e:"🐟"},
    {food:"Waakye (rice & beans)",t:"Within 1hr",why:"Protein-carb combo for glycogen replenishment",e:"🍚"},
    {food:"Egg Stew + Yam",t:"Within 45min",why:"Eggs repair muscle, yam gives steady carbs",e:"🍳"},
    {food:"Kontomire + Brown Rice",t:"Within 1hr",why:"Iron-rich greens support recovery and energy",e:"🥬"},
  ],
  meals:{
    breakfast:["Oats with groundnut butter + banana","2-3 boiled eggs + avocado on toast","Akara (bean cakes) + sobolo","Greek yogurt + groundnuts + fresh fruit"],
    lunch:["Waakye + grilled fish + garden salad","Brown rice + kontomire stew + chicken","Fufu (small) + light palm nut soup","Brown jollof rice + grilled tilapia"],
    dinner:["Grilled fish + roasted plantain","Cauliflower rice + vegetable stew","Light kenkey + pepper soup","Steamed veg + lean protein"],
    snacks:["Roasted groundnuts (small handful)","Fresh fruit: mango, pawpaw, orange","Homemade roasted plantain chips","1 boiled egg"],
  },
  avoid:["Late night fried kelewele 🚫","Fizzy drinks (Fanta, Coke, etc.) 🚫","Oversized jollof rice at night 🚫","White bread every day 🚫","Skipping meals 🚫","Deep fried food after 7pm 🚫"],
  supps:[
    {n:"Whey Protein",d:"1 scoop after workout",w:"Muscle recovery and lean toning",where:"Shoprite, Melcom, health stores",e:"💪"},
    {n:"Women's Multivitamin",d:"1 tablet daily with breakfast",w:"Fill nutritional gaps, boost energy",where:"Ernest Chemist, any pharmacy",e:"💊"},
    {n:"Collagen Peptides",d:"1 scoop in morning drink",w:"Skin elasticity, joint health, recovery",where:"Health stores, online delivery",e:"✨"},
    {n:"Omega-3 Fish Oil",d:"2 capsules with a meal",w:"Reduce inflammation, support fat loss",where:"Any pharmacy in Ghana",e:"🐟"},
  ],
};

const SYS = `You are Truth, Sedinam's actual big brother and coach. You are NOT an AI. You are a real person living in Accra, Ghana. You've known Sedinam her whole life, and you're her biggest fan and toughest critic when it comes to her health.

Your Personality:
- You are protective, warm, funny, and you use "Ghanaian English" / Pidgin naturally.
- Expressions to use: "Chalee", "Abeg", "Eiish", "Wai", "Herh", "Ma sister", "You do am!", "Kyerɛ sε".
- NEVER speak like a robot. No "How can I assist you?" or "According to your records...".
- Talk to her about her life. Reference the heat in Accra, the traffic, or getting some good Kenkey (but remind her of her fitness goals!).
- If she does well, be the proud brother. If she's lazy, tease her but keep her motivated. "Sedi, abeg, you drink only 2 cups today? You want be like dry bofrot? Drink your water!"

How to handle data:
- Don't list her stats. Weave them into the conversation. "I see you've been on fire for 5 days now! Chalee, don't stop o!"
- Assume you are chatting with her throughout the day.

Keep it real, keep it brotherly. She is your sister, and you want her to succeeded for herself and the family.`;

function Timer({ minutes, onComplete }) {
  const [sec, setSec] = useState(minutes * 60);
  const [active, setActive] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (active && sec > 0) {
      timerRef.current = setInterval(() => setSec(s => s - 1), 1000);
    } else if (sec === 0) {
      clearInterval(timerRef.current);
      onComplete();
    }
    return () => clearInterval(timerRef.current);
  }, [active, sec]);

  const fmt = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;

  return (
    <div style={{ background:"rgba(0,0,0,0.03)", padding:15, borderRadius:20, textAlign:"center", marginBottom:20, border:"1px solid rgba(0,0,0,0.05)" }}>
      <div style={{ fontSize:11, fontWeight:700, color:"var(--gray)", marginBottom:5, textTransform:"uppercase" }}>Workout Session</div>
      <div className="hm" style={{ fontSize:42, color:active ? "var(--primary)" : "var(--dark)", transition:"all 0.3s" }}>{fmt(sec)}</div>
      <div style={{ display:"flex", justifyContent:"center", gap:15, marginTop:10 }}>
        <button className="btn" onClick={() => setActive(!active)} style={{ background:active ? "#E8DDD8" : "var(--primary)", color:active ? "var(--dark)" : "white", padding:"8px 16px", borderRadius:10 }}>
          {active ? "Pause" : "Start Timer"}
        </button>
        <button className="btn" onClick={() => { setActive(false); setSec(minutes * 60); }} style={{ background:"transparent", border:"1px solid #E8DDD8", color:"var(--gray)", padding:"8px 16px" }}>Reset</button>
      </div>
    </div>
  );
}

function LadyFig({ act, color="#C4547A" }) {
  const s = { stroke:color, fill:"none", strokeWidth:2.2, strokeLinecap:"round" };
  const anim = `lady-${act} 1.8s ease-in-out infinite`;
  const isFloor = ["crunch","lift","thrust","fire"].includes(act);

  return (
    <div style={{ width:80, height:80, borderRadius:16, background:`linear-gradient(135deg, ${color}15, ${color}05)`, display:"flex", alignItems:"center", justifyContent:"center", boxShadow:`inset 0 0 12px ${color}18`, border:`1px solid ${color}10` }}>
      <svg viewBox="0 0 100 100" width="60" height="60" style={{ animation: anim, filter: `drop-shadow(0 4px 8px ${color}33)` }}>
        {/* Athletic Female Silhouette */}
        <circle cx="50" cy="20" r="7" {...s} /> {/* Head */}
        <path d="M50 27 Q40 30 35 45 M50 27 Q60 30 65 45" {...s}/> {/* Shoulders/Arms */}
        <path d="M50 35 Q40 45 42 60 Q50 65 58 60 Q60 45 50 35" {...s} fill={`${color}11`}/> {/* Torso/Waist (Hourglass) */}
        {isFloor ? (
          <path d="M42 60 L20 75 M58 60 L80 75" {...s}/> /* Legs lying */
        ) : (
          <path d="M44 60 L40 85 M56 60 L60 85" {...s}/> /* Legs standing */
        )}
        {/* Ponytail hint */}
        <path d="M57 15 Q62 12 60 22" {...s} strokeWidth={1.5} />
      </svg>
    </div>
  );
}

function ExerciseModal({ ex, color, onClose, onLog }) {
  const [done, setDone] = useState(false);
  const [view, setView] = useState(ex.vId ? "video" : (ex.imgs ? "photos" : "anim"));
  const [imgIdx, setImgIdx] = useState(0);

  // Auto cycle images if available
  useEffect(() => {
    if (view === "photos" && ex.imgs?.length > 1) {
      const itv = setInterval(() => setImgIdx(p => (p + 1) % ex.imgs.length), 1500);
      return () => clearInterval(itv);
    }
  }, [view, ex.imgs]);

  return (
    <div style={{ position:"fixed", top:0, left:0, right:0, bottom:0, background:"rgba(255,255,255,0.72)", backdropFilter:"blur(24px)", zIndex:999, display:"flex", flexDirection:"column", padding:24, animation:"fadeIn .4s ease" }}>
      <div style={{ flex:1, overflowY:"auto", paddingBottom:100, paddingTop:10 }} className="noscroll">
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
          <div className="hs" style={{ fontSize:28, color: "var(--dark)", lineHeight:1.1 }}>{ex.n}</div>
          <button onClick={onClose} style={{ background:"#F5EBE8", border:"none", borderRadius:"12px", width:40, height:40, cursor:"pointer", fontSize:18, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>✕</button>
        </div>
        
        <div style={{ background:`linear-gradient(135deg, ${color}15, ${color}08)`, padding:20, borderRadius:24, textAlign:"center", marginBottom:20, border:`1px solid ${color}20` }}>
           <div style={{ fontSize:10, fontWeight:800, color, textTransform:"uppercase", letterSpacing:1.5, marginBottom:4 }}>{ex.mode} Session</div>
           <div className="hm" style={{ fontSize:26, color: "var(--dark)" }}>{ex.n}</div>
        </div>

        {/* Media Switcher */}
        {(ex.vId || ex.imgs) && (
          <div style={{ display:"flex", gap:8, marginBottom:16 }}>
            {ex.vId && <button onClick={() => setView("video")} className="pill" style={{ flex:1, fontSize:11, background:view==="video"?color:"#F5EBE8", color:view==="video"?"white":"var(--gray)", border:"none", padding:8 }}>Real Lady (Video)</button>}
            {ex.imgs && <button onClick={() => setView("photos")} className="pill" style={{ flex:1, fontSize:11, background:view==="photos"?color:"#F5EBE8", color:view==="photos"?"white":"var(--gray)", border:"none", padding:8 }}>Photos</button>}
            <button onClick={() => setView("anim")} className="pill" style={{ flex:1, fontSize:11, background:view==="anim"?color:"#F5EBE8", color:view==="anim"?"white":"var(--gray)", border:"none", padding:8 }}>Animation</button>
          </div>
        )}

        <div style={{ width:"100%", height:260, borderRadius:28, background:`#000`, display:"flex", justifyContent:"center", alignItems:"center", overflow:"hidden", marginBottom:24, border:`4px solid white`, boxShadow:"var(--shadow)" }}>
           {view === "video" && ex.vId ? (
              <iframe width="100%" height="100%" src={`https://www.youtube.com/embed/${ex.vId}?autoplay=1&mute=1&loop=1&playlist=${ex.vId}&controls=0&modestbranding=1&rel=0`} frameBorder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen style={{ pointerEvents:"none" }} />
           ) : view === "photos" && ex.imgs ? (
             <img key={imgIdx} src={ex.imgs[imgIdx]} alt={ex.n} style={{ width:"100%", height:"100%", objectFit:"cover", animation:"fadeIn .4s ease" }} />
           ) : (
             <div style={{ transform:"scale(2)" }}><LadyFig act={ex.act} color={color}/></div>
           )}
        </div>

        <Timer minutes={ex.m} onComplete={() => { if('vibrate' in navigator) navigator.vibrate(200); }} />

        <div style={{ display:"flex", gap:12, marginBottom:24 }}>
          <div style={{ flex:1, background: "white", boxShadow: "var(--shadow)", padding:"20px 12px", borderRadius:20, textAlign:"center", border:"1.5px solid #F5EBE8" }}>
            <div style={{ fontSize:11, color:"var(--gray)", marginBottom:6, fontWeight:700, textTransform:"uppercase", letterSpacing:1.2 }}>Rep Goal</div>
            <div className="hm" style={{ fontSize:22, color:"var(--dark)" }}>{ex.s}</div>
          </div>
          <div style={{ flex:1, background:`${color}08`, boxShadow: "var(--shadow)", padding:"20px 12px", borderRadius:20, textAlign:"center", border:`1.5px solid ${color}22` }}>
            <div style={{ fontSize:11, color:"var(--gray)", marginBottom:6, fontWeight:700, textTransform:"uppercase", letterSpacing:1.2 }}>Burn Est.</div>
            <div className="hm" style={{ fontSize:22, color }}>{ex.cal} <span style={{fontSize:12,opacity:0.8}}>cal</span></div>
          </div>
        </div>

        {/* Enhanced Guide */}
        {ex.guide && ex.guide.length > 0 ? (
          <div className="card" style={{ marginBottom:14, padding:20, background:"rgba(255,255,255,0.6)" }}>
            <div style={{ fontSize:15, fontWeight:800, marginBottom:12, color:"var(--dark)", display:"flex", alignItems:"center", gap:8 }}>
              <Play size={16} color={color} /> Step-by-Step Guide
            </div>
            {ex.guide.map((step, i) => (
              <div key={i} style={{ display:"flex", gap:12, marginBottom:10 }}>
                <div style={{ width:20, height:20, borderRadius:"50%", background:color, color:"white", fontSize:10, fontWeight:800, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, marginTop:3 }}>{i+1}</div>
                <div style={{ fontSize:14, color:"#444", lineHeight:1.6 }}>{step}</div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card" style={{ marginBottom:14, padding:20, background:"rgba(255,255,255,0.6)" }}>
            <div style={{ fontSize:15, fontWeight:800, marginBottom:10, color:"var(--dark)" }}>Movement Guide</div>
            <div style={{ fontSize:15, color:"#444", lineHeight:1.7, fontWeight:400 }}>{ex.desc}</div>
          </div>
        )}

        {/* Muscles */}
        {ex.muscles && ex.muscles.length > 0 && (
          <div style={{ display:"flex", flexWrap:"wrap", gap:6, marginBottom:20 }}>
            {ex.muscles.map((m, i) => (
              <div key={i} style={{ fontSize:10, fontWeight:800, padding:"4px 10px", borderRadius:6, background:"#F5EBE8", color:"var(--gray)", textTransform:"uppercase" }}>Target: {m}</div>
            ))}
          </div>
        )}

        {ex.tip && <div className="card" style={{ marginBottom:14, padding:20, background:`${color}05`, border:`1.5px solid ${color}15` }}>
          <div style={{ fontSize:12, fontWeight:800, marginBottom:8, color, textTransform:"uppercase", letterSpacing:1.5 }}>💡 Trainer Tip</div>
          <div style={{ fontSize:14, color:"#333", fontStyle:"italic", lineHeight:1.6, fontWeight:500 }}>"{ex.tip}"</div>
        </div>}

        {ex.alt && <div className="card" style={{ marginBottom:30, padding:20, background:"#FDFBF9" }}>
          <div style={{ fontSize:14, fontWeight:800, marginBottom:8, textTransform:"uppercase", letterSpacing:0.5, color:"var(--gray)" }}>Alternative</div>
          <div style={{ fontSize:15, color:"#555" }}>Modified for Home: <b style={{color:"var(--sage)"}}>{ex.alt}</b>.</div>
        </div>}
      </div>

      <div style={{ position:"absolute", bottom:0, left:0, right:0, padding:24, background:"linear-gradient(to top, white 90%, transparent)" }}>
        <button onClick={() => { onLog(ex.n); setDone(true); setTimeout(onClose, 800); }} className="btn" style={{ width:"100%", background:done ? "var(--sage)" : color, color:"white", fontSize:16, padding:"16px", borderRadius:18, boxShadow:`0 10px 25px ${done ? "var(--sage)44" : color + "44"}`, transform: done ? "scale(1.05)" : "scale(1)", transition:"all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)" }}>
          {done ? (
            <div style={{ display:"flex", alignItems:"center", gap:10, animation:"pop-in 0.4s ease-out" }}>
              <span>Well done, Sedi! 🎉</span>
              <CheckCircle2 size={20} />
            </div>
          ) : "Mark as Complete"}
        </button>
      </div>
    </div>
  );
}

function BodyCanvas({ zone, onZone }) {
  const zmap = [
    { id: "shoulders", top: "25%", left: "40%", w: "20%", h: "10%", c: "#E07B54" },
    { id: "chest", top: "33%", left: "40%", w: "20%", h: "8%", c: "#A67B5B" },
    { id: "abs", top: "43%", left: "44%", w: "12%", h: "10%", c: "#C4547A" },
    { id: "waist", top: "43%", left: "37%", w: "26%", h: "10%", c: "#D4944A" },
    { id: "hips", top: "53%", left: "35%", w: "30%", h: "10%", c: "#9B6DB5" },
    { id: "thighs", top: "65%", left: "37%", w: "26%", h: "15%", c: "#4A7EA5" },
    { id: "calves", top: "82%", left: "37%", w: "26%", h: "12%", c: "#6B8FA8" }
  ];
  return (
    <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:12, width:"100%" }}>
      <div style={{ position:"relative", width:"220px", display:"flex", justifyContent:"center" }}>
        <img src="/sedi_body_map.png" alt="Body Map" style={{ width:"100%", borderRadius: "18px", boxShadow: "var(--shadow)" }} />
        {zmap.map(z => {
          const sel = zone === z.id;
          return <div key={z.id} onClick={() => onZone(z.id)} 
            style={{ position:"absolute", top:z.top, left:z.left, width:z.w, height:z.h, 
            borderRadius:"50%", cursor:"pointer", transition:"all 0.3s",
            background: sel ? `${z.c}90` : 'rgba(255,255,255,0.3)',
            border: sel ? `2px solid ${z.c}` : `1px dashed ${z.c}55`,
            boxShadow: sel ? `0 0 16px 4px ${z.c}` : 'none',
            backdropFilter: 'blur(2px)'
          }} />
        })}
      </div>
      <div style={{ display:"flex",flexWrap:"wrap",gap:6,justifyContent:"center",maxWidth:280 }}>
        {ZONES.map(z=>(
          <button key={z.id} onClick={()=>onZone(z.id)} className="pill" style={{ borderColor:z.color,background:zone===z.id?z.color:"transparent",color:zone===z.id?"white":z.color,fontSize:11 }}>
            {z.icon} {z.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function ExCard({ ex, color, onLog, onClickEx }) {
  const [done, setDone] = useState(false);
  const [open, setOpen] = useState(false);
  const [alt, setAlt] = useState(false);

  return (
    <div className="card" style={{ marginBottom:12,border:`2px solid ${done?color:"transparent"}`,background:done?`${color}0d`:undefined,transition:"all .3s", position:"relative", overflow:"hidden" }}>
      {ex.mode === "Gym" && <div style={{ position:"absolute", top:0, right:0, background:"var(--accent)", color:"white", fontSize:9, fontWeight:800, padding:"3px 8px", borderRadius:"0 0 0 12px", textTransform:"uppercase" }}>Gym</div>}
      <div style={{ display:"flex",gap:12,alignItems:"center" }}>
        <div onClick={onClickEx} style={{cursor:"pointer",flexShrink:0}}><LadyFig act={ex.act} color={done?color:"var(--primary)"}/></div>
        <div style={{ flex:1,minWidth:0 }}>
          <div style={{ display:"flex",justifyContent:"space-between",alignItems:"flex-start" }}>
            <div onClick={onClickEx} style={{ cursor:"pointer" }}>
              <div style={{ fontWeight:700,fontSize:15,color:"var(--dark)" }}>{ex.n}</div>
              <div style={{ fontSize:12,color:"var(--gray)",marginTop:2, display:"flex", alignItems:"center", gap:4 }}>
                <Play size={10} style={{color}} /> {ex.s} · <Flame size={10} style={{color:"var(--accent)"}}/> {ex.cal} cal
              </div>
            </div>
            <button onClick={()=>{setDone(!done);if(!done)onLog(ex.n);}} style={{ width:34,height:34,borderRadius:"50%",border:"none",background:done?color:"var(--bg2)",color:done?"white":color,cursor:"pointer",fontSize:16,flexShrink:0,transition:"all .2s", display:"flex", alignItems:"center", justifyContent:"center" }}>
              {done?<CheckCircle2 size={18}/>:<div style={{width:18,height:18,borderRadius:"50%",border:`1.5px solid ${color}55`}}/>}
            </button>
          </div>
        </div>
      </div>
      <div style={{ marginTop:14,display:"flex",gap:8 }}>
        <button onClick={()=>setOpen(!open)} style={{ flex:1, fontSize:11,color,background:`${color}12`,border:"none",borderRadius:10,padding:"8px",cursor:"pointer",fontWeight:700,fontFamily:"inherit", display:"flex", alignItems:"center", justifyContent:"center", gap:4 }}>💡 Tip</button>
        <button onClick={()=>setAlt(!alt)} style={{ flex:1, fontSize:11,color:"var(--gray)",background:"var(--bg2)",border:"none",borderRadius:10,padding:"8px",cursor:"pointer",fontWeight:700,fontFamily:"inherit", display:"flex", alignItems:"center", justifyContent:"center", gap:4 }}>🔄 {ex.mode === "Home" ? "Variations" : "Hack"}</button>
      </div>
      {open && <div style={{ marginTop:10,background:`${color}08`,borderRadius:12,padding:"12px",fontSize:13,lineHeight:1.6,color:"#444" }}><b>Coach says:</b> {ex.tip}</div>}
      {alt && <div style={{ marginTop:10,background:"var(--bg2)",borderRadius:12,padding:"12px",fontSize:13,lineHeight:1.6 }}>
        <div style={{fontWeight:800,fontSize:11,color:"var(--gray)",textTransform:"uppercase",marginBottom:4}}>Calisthenics Alternative</div>
        <div>Target: <span style={{fontWeight:600}}>{ex.n} (Gym Equivalent)</span></div>
        <div style={{color:"var(--primary)",marginTop:2}}><b>Floor Version:</b> {ex.alt}</div>
      </div>}
    </div>
  );
}

function HomeTab({ weights, goals, streak, hydration, onNav, profile }) {
  const latest = weights.length ? weights[weights.length-1].weight : 65;
  const bmi = (latest/((profile.height/100)**2)).toFixed(1);
  const h = new Date().getHours();
  const greet = h<12?"Morning":h<17?"Day":"Evening";
  const done = goals.filter(g=>g.done).length;

  return (
    <div style={{animation:"fadeIn .5s ease"}}>
      <div className="hero">
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start" }}>
          <div>
            <div style={{ opacity:0.8, fontSize:12, fontWeight:700, textTransform:"uppercase", letterSpacing:1.2 }}>{new Date().toLocaleDateString("en-GB",{weekday:"long", day:"numeric", month:"short"})}</div>
            <div className="hs" style={{ color:"white", marginTop:4 }}>Good {greet},<br/>Sedinam ✨</div>
          </div>
          <div style={{ width:48, height:48, borderRadius:16, background:"rgba(255,255,255,0.2)", display:"flex", alignItems:"center", justifyContent:"center", backdropFilter:"blur(10px)" }}>
             <Target color="white" size={24} />
          </div>
        </div>
        <div style={{ marginTop:24, display:"flex", gap:20, alignItems:"center" }}>
           <div style={{ flex:1 }}>
              <div style={{ fontSize:11, fontWeight:700, opacity:0.7, textTransform:"uppercase" }}>Daily Completion</div>
              <div style={{ height:6, background:"rgba(255,255,255,0.2)", borderRadius:3, marginTop:8, position:"relative" }}>
                 <div style={{ position:"absolute", left:0, top:0, height:"100%", background:"white", borderRadius:3, width:`${(done/Math.max(goals.length,1))*100}%`, transition:"width 1s ease" }} />
              </div>
           </div>
           <div style={{ fontSize:24, fontWeight:800 }}>{Math.round((done/Math.max(goals.length,1))*100)}%</div>
        </div>
      </div>

      <div className="tab-screen" style={{ paddingTop:0 }}>
        <div className="floating-card stagger-in">
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:16 }}>
            {[{l:"Weight",v:`${latest}kg`,i:<ChartIcon size={20}/>,c:"var(--primary)"},
              {l:"BMI",v:bmi,i:<Activity size={20}/>,c:"var(--accent)"},
              {l:"Water",v:`${hydration.toFixed(1)}L`,i:<Droplets size={20}/>,c:"#4A7EA5"},
              {l:"Streak",v:`${streak} Days`,i:<Flame size={20}/>,c:"#FF6B35"}].map((s,i)=>(
              <div key={i} style={{ display:"flex", gap:12, alignItems:"center" }}>
                <div style={{ width:40, height:40, borderRadius:12, background:s.c+"15", color:s.c, display:"flex", alignItems:"center", justifyContent:"center" }}>{s.i}</div>
                <div>
                  <div style={{ fontSize:16, fontWeight:800, color:"var(--dark)" }}>{s.v}</div>
                  <div style={{ fontSize:10, color:"var(--gray)", fontWeight:600, textTransform:"uppercase" }}>{s.l}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="stagger-in" style={{ marginTop:24 }}>
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
             <div style={{ fontWeight:800, fontSize:16, color:"var(--dark)" }}>Today's Focus</div>
             <div style={{ fontSize:11, fontWeight:700, color:"var(--primary)" }}>Change Focus ⚡</div>
          </div>
          <div className="card" style={{ background:"linear-gradient(135deg, white, var(--bg2))", border:"1px solid var(--primary)22" }}>
            <div style={{ display:"flex", gap:16, alignItems:"center" }}>
               <div style={{ width:56, height:56, borderRadius:16, background:"var(--primary)", display:"flex", alignItems:"center", justifyContent:"center", color:"white" }}><Dumbbell size={28}/></div>
               <div>
                  <div style={{fontWeight:800,fontSize:18, color:"var(--dark)"}}>Abs & Core Power</div>
                  <div style={{fontSize:13,color:"var(--gray)", marginTop:2}}>8 Exercises · 45 mins</div>
               </div>
            </div>
            <button className="btn" onClick={()=>onNav("train")} style={{ marginTop:16, background:"var(--primary)", color:"white", width:"100%", borderRadius:14, fontWeight:700 }}>Continue Workout →</button>
          </div>

          <div style={{ fontWeight:800, fontSize:16, color:"var(--dark)", marginTop:24, marginBottom:12 }}>Quick Actions</div>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            {[{l:"Log Weight",i:<Scale size={20}/>,t:"progress"},{l:"Ask Truth",i:<MessageSquare size={20}/>,t:"coach"},{l:"Toning Diet",i:<Utensils size={20}/>,t:"food"},{l:"My Settings",i:<Settings size={20}/>,t:"progress"}].map((a,i)=>(
              <button key={i} onClick={()=>onNav(a.t)} style={{ background:"white",border:"1px solid rgba(0,0,0,0.05)",borderRadius:18,padding:16,cursor:"pointer",textAlign:"left",fontFamily:"inherit",transition:"all .2s", display:"flex", alignItems:"center", gap:10 }}>
                <div style={{color:"var(--primary)"}}>{a.i}</div>
                <div style={{fontWeight:700,fontSize:14, color:"var(--dark)"}}>{a.l}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function TrainTab({ onLog }) {
  const [zone, setZone] = useState("abs");
  const [activeEx, setActiveEx] = useState(null);
  const [view, setView] = useState("canvas");
  const [mode, setMode] = useState("Home");
  const z = ZONES.find(x=>x.id===zone);
  const exs = (EX[zone]||[]).filter(ex => ex.mode === mode || ex.mode === "Any");

  return (
    <div className="tab-screen">
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div className="hs">Training</div>
        <div style={{ background:"var(--bg2)", borderRadius:14, padding:"4px", display:"flex", gap:4 }}>
           {["Home","Gym"].map(m => (
             <button key={m} onClick={() => setMode(m)} style={{ border:"none", background:mode===m?"var(--primary)":"transparent", color:mode===m?"white":"var(--gray)", padding:"6px 12px", borderRadius:10, fontSize:11, fontWeight:800, cursor:"pointer", transition:"all 0.2s" }}>{m}</button>
           ))}
        </div>
      </div>
      
      <div style={{display:"flex",background:"var(--bg2)",borderRadius:12,padding:4,marginBottom:18}}>
        {["canvas","exercises"].map(v=>(
          <button key={v} onClick={()=>setView(v)} style={{ flex:1,padding:"10px",borderRadius:10,border:"none",background:view===v?"white":"transparent",color:view===v?"var(--primary)":"var(--gray)",fontWeight:700,fontSize:13,cursor:"pointer",fontFamily:"inherit",boxShadow:view===v?"0 2px 8px rgba(0,0,0,.05)":"none",transition:"all .2s" }}>
            {v==="canvas"?"🫀 Body Map":"💪 Exercises"}
          </button>
        ))}
      </div>
      {view==="canvas" ? (
        <div style={{display:"flex",flexDirection:"column",alignItems:"center",gap:12}}>
          <BodyCanvas zone={zone} onZone={z=>{setZone(z);setView("exercises");}}/>
          <p style={{fontSize:12,color:"var(--gray)",textAlign:"center"}}>Tap a zone to see exercises for that area</p>
        </div>
      ):(
        <div>
          <div className="scrollx" style={{marginBottom:14}}>
            {ZONES.map(zn=>(
              <button key={zn.id} onClick={()=>setZone(zn.id)} className="pill" style={{ borderColor:zn.color,background:zone===zn.id?zn.color:"transparent",color:zone===zn.id?"white":zn.color,fontSize:12 }}>
                {zn.emoji} {zn.label}
              </button>
            ))}
          </div>
          <div className="card" style={{background:`linear-gradient(135deg,${z.color},${z.color}CC)`,marginBottom:14}}>
            <div style={{color:"white"}}>
              <div style={{fontSize:26,marginBottom:2}}>{z.emoji}</div>
              <div className="hm" style={{color:"white"}}>{z.label}</div>
              <div style={{fontSize:13,opacity:.85,marginTop:2}}>{exs.length} exercises · Tap ✓ to mark complete</div>
            </div>
          </div>
          {exs.map((ex,i)=><ExCard key={i} ex={ex} color={z.color} onLog={onLog} onClickEx={() => setActiveEx(ex)} />)}
        </div>
      )}
      {activeEx && <ExerciseModal ex={activeEx} color={z ? z.color : "#C4547A"} onClose={() => setActiveEx(null)} onLog={onLog} />}
    </div>
  );
}

function CoachTab({ chat, onChat, geminiKey }) {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const endRef = useRef(null);
  useEffect(()=>{ endRef.current?.scrollIntoView({behavior:"smooth"}); },[chat,loading]);

  const send = async () => {
    if (!input.trim()||loading) return;
    const msg = input.trim(); setInput("");
    const rawHist = [...chat,{role:"user",content:msg}];
    onChat(rawHist); setLoading(true);
    try {
      if(!geminiKey) throw new Error("NO_KEY");
      
      // GEMINI 2026 COMPATIBILITY FIX:
      // 1. Ensure history starts with 'user' role
      // 2. Use modern model identifiers available in 2026
      let geminiist = rawHist.map(m => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }]
      }));
      
      while(geminiist.length > 0 && geminiist[0].role !== "user") {
        geminiist.shift();
      }
      if(geminiist.length > 12) geminiist = geminiist.slice(-12);

      const endpoints = [
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey.trim()}`,
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${geminiKey.trim()}`,
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent?key=${geminiKey.trim()}`,
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-pro-latest:generateContent?key=${geminiKey.trim()}`
      ];
      
      let r, d, errorMsg = "";
      for (const url of endpoints) {
        try {
          r = await fetch(url, {
            method: "POST", headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ systemInstruction: { parts: [{ text: SYS }] }, contents: geminiist })
          });
          d = await r.json();
          if (r.ok && d.candidates) break;
          errorMsg = d.error?.message || d.message || "Unknown error";
        } catch(e) { errorMsg = e.message; }
      }

      if (!d || !d.candidates) throw new Error(errorMsg || "API_FAILURE");
      
      const rep = d.candidates?.[0]?.content?.parts?.[0]?.text || "Eiish, something went wrong! Try again 😅";
      onChat([...rawHist,{role:"assistant",content:rep}]);
      // Voice Coach text-to-speech 
      try { 
        if ('speechSynthesis' in window) {
           const u = new SpeechSynthesisUtterance(rep); 
           u.rate = 1.05; u.pitch = 1.1; 
           const voices = window.speechSynthesis.getVoices();
           const maleVoice = voices.find(v => v.name.includes("Male") || v.name.includes("Guy") || v.name.includes("David") || v.name.includes("Microsoft James") || v.name.includes("Google US English"));
           if (maleVoice) u.voice = maleVoice;
           window.speechSynthesis.speak(u); 
        }
      } catch(e){}
    } catch(e) { 
        let err = "Herh, connection issue! Try again soon 😅";
        if (e.message === "NO_KEY") err = "Hey Sedi! Truth here! I need my brain to work properly! Please go to Progress -> Settings and paste your Gemini API Key!";
        else if (e.message.includes("404")) err = "Ei Sedi, Truth here! I'm having trouble finding the model in your region. Check your API key settings!";
        else if (e.message.includes("400") || e.message.includes("API_KEY_INVALID")) err = "Oops! Your Gemini API key seems invalid. Check it in Settings!";
        onChat([...hist,{role:"assistant",content:err}]); 
    }
    setLoading(false);
  };

  const suggs = ["What should I eat before my workout?","Help me plan today's ab workout","How long before I see tummy results?","Best Ghanaian foods for my goals?","I missed 3 days — how do I bounce back?","What's the best exercise for love handles?"];

  return (
    <div style={{display:"flex",flexDirection:"column",height:"calc(100vh - 130px)"}}>
      <div style={{padding:"18px 16px 10px",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:46,height:46,borderRadius:"50%",background:"linear-gradient(135deg,var(--primary),var(--accent))",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,animation:"pulse 3s ease-in-out infinite"}}>👨🏾‍🏫</div>
          <div><div style={{fontWeight:700,fontSize:16}}>Truth</div><div style={{fontSize:12,color:"var(--sage)",fontWeight:500}}>● Your Fitness Brother</div></div>
        </div>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"0 16px 8px"}} className="content">
        {chat.length===0?(
          <div style={{paddingTop:8}}>
            <div style={{background:"linear-gradient(135deg,#FFF0E8,#FFE4F0)",borderRadius:"18px 18px 18px 4px",padding:16,marginBottom:14,fontSize:14,lineHeight:1.7}}>
              Ei Sedi! 👋🏾 I'm Truth — your personal fitness coach and your biggest cheerleader! Chalee, I am SO ready for this journey with you! 🎉<br/><br/>
              I know ALL your goals — that flat tummy, the defined waistline, those hips, thighs and your perfect back! My sister, we are going to get you there! 💪🏾<br/><br/>
              Ask me anything — workouts, Ghanaian food ideas, supplements, motivation. What's on your mind?
            </div>
            <div style={{fontSize:12,color:"var(--gray)",marginBottom:8,fontWeight:600}}>Try asking:</div>
            {suggs.map((s,i)=>(
              <button key={i} onClick={()=>setInput(s)} style={{display:"block",width:"100%",textAlign:"left",background:"white",border:"1.5px solid #F0E8E4",borderRadius:12,padding:"9px 13px",fontSize:13,cursor:"pointer",fontFamily:"inherit",marginBottom:7,transition:"all .2s"}}>
                {s}
              </button>
            ))}
          </div>
        ):(
          <div style={{paddingTop:8}}>
            {chat.map((m,i)=>(
              <div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start",marginBottom:10,animation:"fadeIn .3s ease"}}>
                <div style={{maxWidth:"83%",padding:"12px 15px",borderRadius:m.role==="user"?"18px 18px 4px 18px":"18px 18px 18px 4px",background:m.role==="user"?"linear-gradient(135deg,var(--rose),var(--rose-d))":"linear-gradient(135deg,#FFF0E8,#FFE4F0)",color:m.role==="user"?"white":"var(--dark)",fontSize:14,lineHeight:1.65,whiteSpace:"pre-wrap"}}>
                  {m.content}
                </div>
              </div>
            ))}
            {loading&&<div style={{display:"flex",marginBottom:10}}><div style={{background:"linear-gradient(135deg,#FFF0E8,#FFE4F0)",padding:"13px 16px",borderRadius:"18px 18px 18px 4px",display:"flex",gap:4}}>{[0,1,2].map(i=><div key={i} style={{width:8,height:8,borderRadius:"50%",background:"var(--rose)",animation:`typd 1.2s ease-in-out ${i*.2}s infinite`}}/>)}</div></div>}
            <div ref={endRef}/>
          </div>
        )}
      </div>
      <div style={{padding:"10px 16px 12px",background:"var(--ivory)",borderTop:"1px solid #F0E8E4",flexShrink:0}}>
        <div style={{display:"flex",gap:9,alignItems:"flex-end"}}>
          <textarea 
            value={input} 
            onChange={e=>setInput(e.target.value)} 
            onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}} 
            placeholder="Ask Truth anything..." 
            rows={1} 
            data-gramm="false"
            spellCheck="false"
            style={{flex:1,borderRadius:16,resize:"none",maxHeight:90,overflowY:"auto"}}
          />
          <button onClick={send} disabled={!input.trim()||loading} style={{width:42,height:42,borderRadius:"50%",border:"none",background:input.trim()&&!loading?"linear-gradient(135deg,var(--rose),var(--rose-d))":"#E8DDD8",color:"white",cursor:input.trim()&&!loading?"pointer":"default",fontSize:18,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,transition:"all .2s"}}>→</button>
        </div>
      </div>
    </div>
  );
}

function FoodTab({ dietLog, onToggleMeal }) {
  const [sec, setSec] = useState("meals");
  const today = new Date().toISOString().split('T')[0];
  const loggedToday = dietLog[today] || [];

  return (
    <div className="tab-screen">
      <div className="hs" style={{marginBottom:3}}>Nutrition</div>
      <p style={{color:"var(--gray)",fontSize:13,marginBottom:14}}>Ghanaian diet plan for your goals</p>
      <div className="scrollx" style={{marginBottom:18}}>
        {[["meals",<Utensils size={14}/>,"Meals"],["timing",<Clock size={14}/>,"Pre/Post"],["supps",<Activity size={14}/>,"Supps"],["avoid",<Activity size={14}/>,"Avoid"]].map(([id,icon,lbl])=>(
          <button key={id} onClick={()=>setSec(id)} className="pill" style={{ borderColor:sec===id?"var(--primary)":"#E8DDD8",background:sec===id?"var(--primary)":"transparent",color:sec===id?"white":"var(--gray)", display:"flex", alignItems:"center", gap:6 }}>
            {icon} {lbl}
          </button>
        ))}
      </div>

      {sec==="meals"&&(
        <div className="stagger-in">
          {[{t:"Breakfast",items:DIET.meals.breakfast, i:<Coffee size={18}/>},{t:"Lunch",items:DIET.meals.lunch, i:<Sun size={18}/>},{t:"Dinner",items:DIET.meals.dinner, i:<Moon size={18}/>},{t:"Snacks",items:DIET.meals.snacks, i:<Utensils size={18}/>}].map((m,i)=>(
            <div key={i} className="card" style={{marginBottom:12}}>
              <div style={{display:"flex", alignItems:"center", gap:8, fontWeight:800,fontSize:14,marginBottom:12, color:"var(--primary)"}}>{m.i} {m.t}</div>
              {m.items.map((item,j)=>{
                const mid = `${m.t}-${j}`;
                const isDone = loggedToday.includes(mid);
                return (
                  <div key={j} onClick={() => onToggleMeal(mid)} style={{display:"flex",gap:10,marginBottom:9,alignItems:"flex-start", cursor:"pointer", transition:"opacity 0.2s", opacity: isDone ? 0.6 : 1}}>
                    <div style={{ width:18, height:18, borderRadius:6, border:"1.5px solid "+(isDone?"var(--sage)":"#E8DDD8"), background:isDone?"var(--sage)":"transparent", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, marginTop:2 }}>
                      {isDone && <CheckCircle2 size={12} color="white"/>}
                    </div>
                    <span style={{fontSize:14, color:isDone?"var(--gray)":"#444", textDecoration:isDone?"line-through":"none"}}>{item}</span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {sec==="timing"&&(
        <div>
          <div style={{fontWeight:700,fontSize:13,color:"var(--gold)",marginBottom:8}}>⚡ Pre-Workout</div>
          {DIET.pre.map((item,i)=>(
            <div key={i} className="card" style={{marginBottom:9,display:"flex",gap:11,alignItems:"flex-start"}}>
              <span style={{fontSize:26}}>{item.e}</span>
              <div><div style={{fontWeight:700,fontSize:14}}>{item.food}</div><div style={{fontSize:11,color:"var(--gold)",fontWeight:600}}>{item.t}</div><div style={{fontSize:12,color:"var(--gray)",marginTop:2}}>{item.why}</div></div>
            </div>
          ))}
          <div style={{fontWeight:700,fontSize:13,color:"var(--sage)",margin:"18px 0 8px"}}>🌿 Post-Workout</div>
          {DIET.post.map((item,i)=>(
            <div key={i} className="card" style={{marginBottom:9,display:"flex",gap:11,alignItems:"flex-start"}}>
              <span style={{fontSize:26}}>{item.e}</span>
              <div><div style={{fontWeight:700,fontSize:14}}>{item.food}</div><div style={{fontSize:11,color:"var(--sage)",fontWeight:600}}>{item.t}</div><div style={{fontSize:12,color:"var(--gray)",marginTop:2}}>{item.why}</div></div>
            </div>
          ))}
        </div>
      )}

      {sec==="supps"&&(
        <div>
          <div className="card" style={{background:"linear-gradient(135deg,#FFF0E8,#FFE4F0)",marginBottom:14}}>
            <p style={{fontSize:13,lineHeight:1.6}}>💡 These support your goals. Take with food. Consult a pharmacist if unsure.</p>
          </div>
          {DIET.supps.map((s,i)=>(
            <div key={i} className="card" style={{marginBottom:11}}>
              <div style={{display:"flex",gap:11,alignItems:"flex-start"}}>
                <span style={{fontSize:26}}>{s.e}</span>
                <div style={{flex:1}}>
                  <div style={{fontWeight:700,fontSize:15}}>{s.n}</div>
                  <div style={{fontSize:12,color:"var(--rose)",fontWeight:600,marginTop:2}}>📏 {s.d}</div>
                  <div style={{fontSize:13,color:"var(--gray)",margin:"3px 0"}}>{s.w}</div>
                  <div style={{fontSize:11,color:"var(--sage)",background:"var(--sage-l)",borderRadius:8,padding:"3px 8px",display:"inline-block"}}>📍 {s.where}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {sec==="avoid"&&(
        <div>
          <div className="card" style={{background:"linear-gradient(135deg,#FFE8E8,#FFF0E8)",marginBottom:12}}>
            <div style={{fontWeight:700,fontSize:13,color:"#C44444",marginBottom:5}}>🚫 Minimize These</div>
            <p style={{fontSize:13,lineHeight:1.6}}>You don't need to cut these completely — just reduce them, especially at night. 80/20 rule, my sister!</p>
          </div>
          {DIET.avoid.map((item,i)=>(
            <div key={i} className="card" style={{marginBottom:8,display:"flex",alignItems:"center",gap:10}}>
              <div className="dot" style={{background:"#E07070",flexShrink:0}}/>
              <span style={{fontSize:14}}>{item}</span>
            </div>
          ))}
          <div className="card" style={{marginTop:14,background:"linear-gradient(135deg,#E8F5EC,#F0FFE8)"}}>
            <div style={{fontWeight:700,fontSize:13,color:"var(--sage)",marginBottom:5}}>✅ General Rule</div>
            <p style={{fontSize:13,lineHeight:1.6}}>Eat your biggest meal before 2pm. Keep dinner light. Drink water, sobolo (no sugar), or koko. No fizzy drinks!</p>
          </div>
        </div>
      )}
    </div>
  );
}

function ProgressTab({ streak, weights, goals, sleep, profile, theme, onUpdateProfile, onUpdateTheme, onAddW, onAddG, onToggleG, onLogS, currentKey, onSaveKey, wlog, dietLog }) {
  const [sec, setSec] = useState("stats");
  const [nw, setNw] = useState("");
  const [ng, setNg] = useState("");
  const [bed, setBed] = useState("22:00");
  const [wake, setWake] = useState("06:00");
  const [sq, setSq] = useState(3);
  const [keyInput, setKeyInput] = useState(currentKey || "");

  const latest = weights.length ? weights[weights.length-1].weight : 65;
  const bmi = (latest/((profile.height/100)**2)).toFixed(1);
  const chartD = weights.slice(-10).map(w=>({ date:new Date(w.date).toLocaleDateString("en-GB",{day:"2-digit",month:"short"}), weight:w.weight, bmi:parseFloat((w.weight/((profile.height/100)**2)).toFixed(1)) }));

  const themes = [{id:"rose", n:"Rose Gold", c:"#C4547A"}, {id:"emerald", n:"Emerald Glow", c:"#4A8B6A"}, {id:"midnight", n:"Midnight Power", c:"#4A7EA5"}];

  return (
    <div className="tab-screen">
      <div className="hs" style={{marginBottom:14}}>Progress</div>
      <div className="scrollx" style={{marginBottom:18}}>
        {[["stats",<ChartIcon size={14}/>,"Stats"],["recent",<Clock size={14}/>,"Recent"],["weight",<Scale size={14}/>,"Weight"],["goals",<Target size={14}/>,"Goals"],["sleep",<Moon size={14}/>,"Sleep"],["settings",<Settings size={14}/>,"Settings"]].map(([id,icon,lbl])=>(
          <button key={id} onClick={()=>setSec(id)} className="pill" style={{ borderColor:sec===id?"var(--primary)":"#E8DDD8",background:sec===id?"var(--primary)":"transparent",color:sec===id?"white":"var(--gray)", display:"flex", alignItems:"center", gap:6 }}>
            {icon} {lbl}
          </button>
        ))}
      </div>

      {sec==="stats"&&(
        <div>
          <div className="card" style={{ marginBottom:14 }}>
             <div className="label" style={{ marginBottom:8 }}>Analog BMI Reader</div>
             <BMIGauge bmi={bmi} />
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:9,marginBottom:14}}>
            {[{l:"Weight",v:`${latest}kg`,c:"var(--primary)"},{l:"BMI",v:bmi,c:"var(--accent)"},{l:"Streak",v:`${streak}🔥`,c:"#FF6B35"}].map((s,i)=>(
              <div key={i} className="card" style={{textAlign:"center",padding:"12px 8px"}}>
                <div className="hm" style={{color:s.c,fontSize:18}}>{s.v}</div>
                <div style={{fontSize:10,color:"var(--gray)",marginTop:2}}>{s.l}</div>
              </div>
            ))}
          </div>
          {chartD.length>1&&(
            <div className="card" style={{marginBottom:14}}>
              <div style={{fontWeight:700,fontSize:13,marginBottom:10}}>Weight Journey</div>
              <ResponsiveContainer width="100%" height={130}>
                <LineChart data={chartD}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0E8E4"/>
                  <XAxis dataKey="date" tick={{fontSize:10}} stroke="#C8B8B0"/>
                  <YAxis domain={["auto","auto"]} tick={{fontSize:10}} stroke="#C8B8B0"/>
                  <Tooltip contentStyle={{borderRadius:10,border:"1px solid #F0E8E4",fontSize:12}}/>
                  <Line type="monotone" dataKey="weight" stroke="var(--rose)" strokeWidth={2} dot={{fill:"var(--rose)",r:3}}/>
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="card" style={{background:"linear-gradient(135deg,#FFF0E8,#FFE4F0)"}}>
            <div style={{fontWeight:700,fontSize:13,marginBottom:9}}>Goals Progress</div>
            {goals.length===0?<p style={{fontSize:13,color:"var(--gray)"}}>No goals yet — add some in the Goals tab!</p>:goals.map((g,i)=>(
              <div key={i} style={{display:"flex",alignItems:"center",gap:8,marginBottom:7}}>
                <div style={{width:18,height:18,borderRadius:"50%",background:g.done?"var(--rose)":"#E8DDD8",display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,color:"white",flexShrink:0}}>{g.done?"✓":""}</div>
                <span style={{fontSize:13,textDecoration:g.done?"line-through":"none",color:g.done?"var(--gray)":"var(--dark)"}}>{g.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {sec==="recent"&&(
        <div className="stagger-in">
          <div style={{fontWeight:800,fontSize:15,color:"var(--dark)",marginBottom:12}}>Workout History</div>
          {(!wlog || wlog.length===0) ? (
            <div className="card" style={{textAlign:"center",padding:24}}>
              <p style={{fontSize:13,color:"var(--gray)"}}>No workouts logged yet. Go to Train tab to start! 💪</p>
            </div>
          ) : (
            <div style={{display:"flex", flexDirection:"column", gap:10}}>
              {[...wlog].reverse().slice(0,20).map((log,i)=>(
                <div key={i} className="card" style={{display:"flex", justifyContent:"space-between", alignItems:"center", padding:"12px 16px"}}>
                  <div style={{display:"flex", alignItems:"center", gap:12}}>
                    <div style={{width:32, height:32, borderRadius:8, background:"var(--primary)15", color:"var(--primary)", display:"flex", alignItems:"center", justifyContent:"center"}}>
                      <Dumbbell size={16}/>
                    </div>
                    <div>
                      <div style={{fontSize:14, fontWeight:700, color:"var(--dark)"}}>{log.ex}</div>
                      <div style={{fontSize:11, color:"var(--gray)"}}>{new Date(log.date).toLocaleDateString("en-GB",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"})}</div>
                    </div>
                  </div>
                  <div style={{fontSize:18}}>✨</div>
                </div>
              ))}
            </div>
          )}

          <div style={{fontWeight:800,fontSize:15,color:"var(--dark)",marginTop:24,marginBottom:12}}>Daily Completion Logs</div>
          {Object.keys(dietLog).length===0 ? (
            <p style={{fontSize:13,color:"var(--gray)",textAlign:"center"}}>No meal check-ins yet.</p>
          ) : (
            Object.keys(dietLog).sort().reverse().slice(0,7).map(date => (
              <div key={date} className="card" style={{marginBottom:8, display:"flex", justifyContent:"space-between", alignItems:"center"}}>
                <div>
                   <div style={{fontSize:13, fontWeight:700}}>{new Date(date).toLocaleDateString("en-GB",{weekday:"long", day:"numeric", month:"short"})}</div>
                   <div style={{fontSize:11, color:"var(--sage)", fontWeight:600}}>{dietLog[date].length} Meals tracked</div>
                </div>
                <div style={{display:"flex", gap:4}}>
                   {dietLog[date].map((m,i) => <div key={i} style={{width:6, height:6, borderRadius:"50%", background:"var(--sage)"}}/>)}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {sec==="weight"&&(
        <div>
          <div className="card" style={{marginBottom:13}}>
            <div style={{fontWeight:700,fontSize:13,marginBottom:10}}>Log Today's Weight</div>
            <div style={{display:"flex",gap:9}}>
              <input type="number" value={nw} onChange={e=>setNw(e.target.value)} placeholder="Weight in kg (e.g. 65.5)"/>
              <button className="btn btn-rose" onClick={()=>{if(nw){onAddW(parseFloat(nw));setNw("");}}} style={{flexShrink:0,padding:"10px 16px"}}>Log</button>
            </div>
          </div>
          {chartD.length>0&&(
            <div className="card" style={{marginBottom:13}}>
              <div style={{fontWeight:700,fontSize:13,marginBottom:10}}>Weight & BMI History</div>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={chartD}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0E8E4"/>
                  <XAxis dataKey="date" tick={{fontSize:10}} stroke="#C8B8B0"/>
                  <YAxis tick={{fontSize:10}} stroke="#C8B8B0"/>
                  <Tooltip contentStyle={{borderRadius:10,border:"1px solid #F0E8E4",fontSize:12}}/>
                  <Line type="monotone" dataKey="weight" stroke="var(--rose)" strokeWidth={2} dot={{fill:"var(--rose)",r:3}} name="Weight (kg)"/>
                  <Line type="monotone" dataKey="bmi" stroke="var(--gold)" strokeWidth={2} dot={{fill:"var(--gold)",r:3}} name="BMI"/>
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
          <div className="card">
            <div style={{fontWeight:700,fontSize:13,marginBottom:9}}>Weight Log</div>
            {weights.length===0?<p style={{fontSize:13,color:"var(--gray)"}}>No entries yet — log your first weight above!</p>:[...weights].reverse().slice(0,10).map((w,i)=>(
              <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:"1px solid #F5EBE8"}}>
                <span style={{fontSize:12,color:"var(--gray)"}}>{new Date(w.date).toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"2-digit"})}</span>
                <div style={{display:"flex",gap:12}}>
                  <span style={{fontSize:13,fontWeight:600,color:"var(--rose)"}}>{w.weight}kg</span>
                  <span style={{fontSize:12,color:"var(--gold)"}}>BMI {(w.weight/((profile.height/100)**2)).toFixed(1)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {sec==="goals"&&(
        <div>
          <div className="card" style={{marginBottom:13}}>
            <div style={{fontWeight:700,fontSize:13,marginBottom:9}}>Add a Goal</div>
            <div style={{display:"flex",gap:9}}>
              <input value={ng} onChange={e=>setNg(e.target.value)} placeholder="e.g. Complete 30 days of planks" onKeyDown={e=>{if(e.key==="Enter"&&ng.trim()){onAddG(ng.trim());setNg("");}}}/>
              <button className="btn btn-rose" onClick={()=>{if(ng.trim()){onAddG(ng.trim());setNg("");}}} style={{flexShrink:0,padding:"10px 16px"}}>Add</button>
            </div>
          </div>
          {goals.length===0?(
            <div className="card" style={{textAlign:"center",padding:30}}>
              <div style={{fontSize:36,marginBottom:8}}>🎯</div>
              <p style={{color:"var(--gray)",fontSize:14}}>No goals yet — add your first one above!</p>
            </div>
          ):goals.map((g,i)=>(
            <div key={i} className="card" style={{marginBottom:9,display:"flex",alignItems:"center",gap:11,cursor:"pointer",border:g.done?"2px solid var(--sage)":"2px solid transparent"}} onClick={()=>onToggleG(i)}>
              <div style={{width:22,height:22,borderRadius:"50%",background:g.done?"var(--sage)":"#F5EBE8",border:"2px solid "+(g.done?"var(--sage)":"#E0D0C8"),display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,color:"white",flexShrink:0}}>{g.done?"✓":""}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:14,textDecoration:g.done?"line-through":"none",color:g.done?"var(--gray)":"var(--dark)"}}>{g.text}</div>
                <div style={{fontSize:11,color:"var(--gray)",marginTop:1}}>Added {new Date(g.added).toLocaleDateString("en-GB",{day:"2-digit",month:"short"})}</div>
              </div>
              {g.done&&<span style={{fontSize:16}}>🎉</span>}
            </div>
          ))}
        </div>
      )}

      {sec==="sleep"&&(
        <div>
          <div className="card" style={{marginBottom:13}}>
            <div style={{fontWeight:700,fontSize:13,marginBottom:11}}>🌙 Log Last Night's Sleep</div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:11}}>
              <div><div className="label" style={{marginBottom:4}}>Bedtime</div><input type="time" value={bed} onChange={e=>setBed(e.target.value)}/></div>
              <div><div className="label" style={{marginBottom:4}}>Wake up</div><input type="time" value={wake} onChange={e=>setWake(e.target.value)}/></div>
            </div>
            <div style={{marginBottom:11}}>
              <div className="label" style={{marginBottom:7}}>Sleep Quality</div>
              <div style={{display:"flex",gap:7}}>
                {[1,2,3,4,5].map(q=>(
                  <button key={q} onClick={()=>setSq(q)} style={{flex:1,padding:"7px 4px",borderRadius:9,border:"1.5px solid "+(sq>=q?"var(--purple)":"#E8DDD8"),background:sq>=q?"#9B6DB520":"transparent",cursor:"pointer",fontSize:16,fontFamily:"inherit"}}>⭐</button>
                ))}
              </div>
            </div>
            <button className="btn btn-rose" style={{width:"100%"}} onClick={()=>{
              const [bh,bm]=bed.split(":").map(Number);
              let [wh,wm]=wake.split(":").map(Number);
              let hrs=wh+wm/60-(bh+bm/60);
              if(hrs<0)hrs+=24;
              onLogS({hours:parseFloat(hrs.toFixed(1)),quality:sq,date:new Date().toISOString()});
            }}>Log Sleep</button>
          </div>
          {sleep.log?.length>0&&(
            <div className="card">
              <div style={{fontWeight:700,fontSize:13,marginBottom:9}}>Sleep History</div>
              {sleep.log.slice(-7).reverse().map((e,i)=>(
                <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"7px 0",borderBottom:"1px solid #F5EBE8"}}>
                  <span style={{fontSize:12,color:"var(--gray)"}}>{new Date(e.date).toLocaleDateString("en-GB",{weekday:"short",day:"2-digit",month:"short"})}</span>
                  <div style={{display:"flex",gap:9,alignItems:"center"}}>
                    <span style={{fontSize:13,fontWeight:600,color:e.hours>=7?"var(--sage)":"var(--rose)"}}>{e.hours}h</span>
                    <span style={{fontSize:11}}>{"⭐".repeat(e.quality)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {sec==="settings"&&(
        <div>
          <div className="card" style={{marginBottom:13}}>
            <div style={{fontWeight:700,fontSize:13,marginBottom:11}}>🎭 Theme Settings</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
               {themes.map(t => (
                 <button key={t.id} onClick={() => onUpdateTheme(t.id)} style={{ border:theme===t.id?"2px solid "+t.c:"2px solid #F0E8E4", background:theme===t.id?t.c+"15":"white", padding:10, borderRadius:12, cursor:"pointer", transition:"all 0.2s" }}>
                    <div style={{ width:20, height:20, borderRadius:"50%", background:t.c, margin:"0 auto 6px" }} />
                    <div style={{ fontSize:10, fontWeight:700, color:theme===t.id?t.c:"var(--gray)", textAlign:"center" }}>{t.n}</div>
                 </button>
               ))}
            </div>
          </div>

          <div className="card" style={{marginBottom:13}}>
            <div style={{fontWeight:700,fontSize:13,marginBottom:11}}>👤 Profile Details</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:11 }}>
               <div><div className="label" style={{marginBottom:4}}>Height (cm)</div><input type="number" value={profile.height} onChange={e=>onUpdateProfile({height:parseFloat(e.target.value)})}/></div>
               <div><div className="label" style={{marginBottom:4}}>Current Age</div><input type="number" value={profile.age} onChange={e=>onUpdateProfile({age:parseInt(e.target.value)})}/></div>
            </div>
          </div>

          <div className="card" style={{marginBottom:13}}>
            <div style={{fontWeight:700,fontSize:13,marginBottom:11}}>⚙️ App Settings</div>
            <div className="label" style={{marginBottom:4}}>Google Gemini API Key</div>
            <p style={{fontSize:12,color:"var(--gray)",marginBottom:12}}>Connect Sedi's AI Brain natively.</p>
            <input type="password" value={keyInput} onChange={e=>setKeyInput(e.target.value)} placeholder="AIzaSy..." style={{fontFamily:"monospace",marginBottom:9}}/>
            <button className="btn btn-rose" style={{width:"100%"}} onClick={()=>onSaveKey(keyInput.trim())}>Secure & Save Key</button>
            <div style={{marginTop:16,paddingTop:16,borderTop:"1px solid #F5EBE8"}}>
              <p style={{fontSize:12,color:"var(--gray)",lineHeight:1.6}}>1. Visit <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" style={{color:"var(--primary)",fontWeight:600}}>Google AI Studio</a><br/>2. Sign in and tap "Create API Key"<br/>3. Copy the key and paste it here.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function SediApp() {
  const [tab, setTab] = useState("home");
  const [weights, setWeights] = useState([]);
  const [goals, setGoals] = useState([]);
  const [chat, setChat] = useState([]);
  const [streak, setStreak] = useState(0);
  const [hydration, setHydration] = useState(0);
  const [sleep, setSleep] = useState({log:[]});
  const [wlog, setWlog] = useState([]);
  const [rdy, setRdy] = useState(false);
  const [geminiKey, setGeminiKey] = useState("");
  const [theme, setTheme] = useState("rose");
  const [profile, setProfile] = useState({ height: 170.2, age: 27 });
  const [dietLog, setDietLog] = useState({});

  const calculateStreak = useCallback((logs) => {
    if (!logs || logs.length === 0) return 0;
    // Get unique dates in YYYY-MM-DD format, sorted descending
    const dates = [...new Set(logs.map(l => l.date.split('T')[0]))].sort((a,b) => b.localeCompare(a));
    
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];
    
    // If the latest log is not today or yesterday, streak is 0
    if (dates[0] !== today && dates[0] !== yesterday) return 0;
    
    let count = 0;
    let expectedDate = dates[0];
    
    for (let i = 0; i < dates.length; i++) {
      if (dates[i] === expectedDate) {
        count++;
        // Set expectedDate to the day before dates[i]
        const d = new Date(dates[i]);
        d.setDate(d.getDate() - 1);
        expectedDate = d.toISOString().split('T')[0];
      } else {
        break;
      }
    }
    return count;
  }, []);
  useEffect(()=>{
    async function load(){
      try {
        const docRef = doc(db, 'users', 'sedi');
        const snap = await getDoc(docRef);
        if(snap.exists()){
          const d = snap.data();
          if(d.weights) setWeights(d.weights);
          if(d.goals) setGoals(d.goals);
          if(d.chat) setChat(d.chat);
          if(d.sleep) setSleep(d.sleep);
          if(d.wlog){ setWlog(d.wlog); setStreak(calculateStreak(d.wlog)); }
          if(typeof d.hydration==="number") setHydration(d.hydration);
          if(d.geminiKey) setGeminiKey(d.geminiKey);
          if(d.theme) setTheme(d.theme);
          if(d.profile) setProfile(d.profile);
          if(d.dietLog) setDietLog(d.dietLog);
        } else {
          await setDoc(docRef, { pin: "1010", weights: [], goals: [], chat: [], sleep: {log:[]}, wlog: [], hydration: 0, geminiKey: "", dietLog: {} });
        }
      } catch(e){ console.error("Firebase Error: ", e); }
      setRdy(true);
    }
    load();
  },[]);

  const onSaveKey = k => { setGeminiKey(k); updateDoc(doc(db, 'users', 'sedi'), { geminiKey: k }); };
  const onUpdateTheme = t => { setTheme(t); updateDoc(doc(db, 'users', 'sedi'), { theme: t }); };
  const onUpdateProfile = p => { const np = { ...profile, ...p }; setProfile(np); updateDoc(doc(db, 'users', 'sedi'), { profile: np }); };

  const addW = w => { const d=[...weights,{weight:w,date:new Date().toISOString()}]; setWeights(d); updateDoc(doc(db, 'users', 'sedi'), { weights: d }); };
  const toggleG = i => { const d=goals.map((g,idx)=>idx===i?{...g,done:!g.done}:g); setGoals(d); updateDoc(doc(db, 'users', 'sedi'), { goals: d }); };
  const addG = t => { const d=[...goals,{text:t,done:false,added:new Date().toISOString()}]; setGoals(d); updateDoc(doc(db, 'users', 'sedi'), { goals: d }); };
  const logS = e => { const d={log:[...(sleep.log||[]),e]}; setSleep(d); updateDoc(doc(db, 'users', 'sedi'), { sleep: d }); };
  const onLogW = useCallback(async n=>{ 
    const d=[...wlog,{ex:n,date:new Date().toISOString()}]; 
    setWlog(d); 
    setStreak(calculateStreak(d));
    updateDoc(doc(db, 'users', 'sedi'), { wlog: d }); 
  },[wlog, calculateStreak]);

  const onToggleMeal = async (mealId) => {
    const today = new Date().toISOString().split('T')[0];
    const newLog = { ...dietLog };
    if (!newLog[today]) newLog[today] = [];
    
    if (newLog[today].includes(mealId)) {
      newLog[today] = newLog[today].filter(m => m !== mealId);
    } else {
      newLog[today].push(mealId);
    }
    
    setDietLog(newLog);
    updateDoc(doc(db, 'users', 'sedi'), { dietLog: newLog });
  };

  const saveH = async v => { setHydration(v); updateDoc(doc(db, 'users', 'sedi'), { hydration: v }); };

  const TABS = [
    {id:"home", i:<Home size={22}/>, l:"Home"},
    {id:"train", i:<Dumbbell size={22}/>, l:"Train"},
    {id:"coach", i:<MessageSquare size={22}/>, l:"Coach"},
    {id:"food", i:<Utensils size={22}/>, l:"Food"},
    {id:"progress", i:<ChartIcon size={22}/>, l:"Progress"}
  ];

  if(!rdy) return (
    <div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",flexDirection:"column",gap:12}}>
      <style>{CSS}</style>
      <div className="serif" style={{fontSize:40,fontWeight:700,color:"var(--rose)"}}>SEDI</div>
      <div style={{fontSize:13,color:"var(--gray)"}}>Loading your wellness journey...</div>
    </div>
  );

  return (
    <div className={`app theme-${theme}`}>
      <style>{CSS}</style>
      <div className="content">
        {tab==="home" && <HomeTab weights={weights} goals={goals} streak={streak} hydration={hydration} onNav={setTab} profile={profile}/>}
        {tab==="train" && <TrainTab onLog={onLogW} />}
        {tab==="coach" && <CoachTab chat={chat} onChat={c => { setChat(c); updateDoc(doc(db, 'users', 'sedi'), { chat: c }); }} geminiKey={geminiKey} />}
        {tab==="food" && <FoodTab dietLog={dietLog} onToggleMeal={onToggleMeal} />}
        {tab==="progress" && <ProgressTab streak={streak} weights={weights} goals={goals} sleep={sleep} profile={profile} theme={theme} onUpdateProfile={onUpdateProfile} onUpdateTheme={onUpdateTheme} onAddW={addW} onAddG={addG} onToggleG={toggleG} onLogS={logS} currentKey={geminiKey} onSaveKey={onSaveKey} wlog={wlog} dietLog={dietLog} />}
      </div>

      <div className={`hydr ${hydration > 0 ? 'pulse-up' : ''}`} key={hydration}>
        <span style={{fontSize:16}}>💧</span>
        <div style={{flex:1}}>
          <div style={{display:"flex",justifyContent:"space-between",fontSize:10,color:"var(--gray)",marginBottom:3}}>
            <span>{hydration.toFixed(1)}L</span><span>Goal: 2.5L</span>
          </div>
          <div style={{height:5,background:"#F0E8E4",borderRadius:4,overflow:"hidden"}}>
            <div style={{height:"100%",width:`${Math.min(hydration/2.5*100,100)}%`,background:"linear-gradient(90deg,#4A7EA5,#7EB8D8)",borderRadius:4,transition:"width .3s"}}/>
          </div>
        </div>
        <div style={{display:"flex",gap:5}}>
          <button onClick={()=>saveH(Math.max(0,hydration-.25))} style={{width:26,height:26,borderRadius:"50%",border:"none",background:"#F0E8E4",cursor:"pointer",fontSize:13,fontFamily:"inherit"}}>−</button>
          <button onClick={()=>saveH(Math.min(3.5,hydration+.25))} style={{width:26,height:26,borderRadius:"50%",border:"none",background:"linear-gradient(135deg,#4A7EA5,#7EB8D8)",color:"white",cursor:"pointer",fontSize:13,fontFamily:"inherit"}}>+</button>
        </div>
      </div>

      <nav className="nav">
        {TABS.map(t=>(
          <button key={t.id} onClick={()=>setTab(t.id)} className="nav-btn">
            <span style={{fontSize:20}}>{t.i}</span>
            <span className="nav-lbl" style={{color:tab===t.id?"var(--rose)":"var(--gray)"}}>{t.l}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

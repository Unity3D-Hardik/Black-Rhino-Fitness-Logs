export type Category = "Cardio" | "Strength" | "Mobility";
export type Exercise = {
  id: string;
  name: string;
  category: Category;
  muscle: string;
  image: string;
  combinedImage?: boolean;
  description: string;
  tip: string;
  photoNote?: string;
};
const photo = (id: string) => `./exercises/${id}-0.jpg`;
const illustration = (id: string, extension: "webp" | "jpg" = "webp") => ({
  image: `./exercises/${id}.${extension}`,
  combinedImage: true,
});

export const exercises: Exercise[] = [
  {
    id: "cycle",
    name: "Stationary Cycle",
    category: "Cardio",
    muscle: "Legs · Endurance",
    image: "./exercises/stationary-bike-walk.webp",
    combinedImage: true,
    description: "Low-impact cardio on a seated stationary bike.",
    tip: "Adjust the seat so your knee stays slightly bent at the bottom of each pedal stroke.",
  },
  {
    id: "air-cycle",
    name: "Cycle Cross Trainer",
    category: "Cardio",
    muscle: "Full body · Legs · Endurance",
    image: "./exercises/cycle-cross-trainer.webp",
    combinedImage: true,
    description:
      "A low-impact cycle cross trainer that uses both your arms and legs.",
    tip: "Start slowly and keep your shoulders relaxed. Use a smooth pace and avoid leaning on the handles.",
  },
  {
    id: "rowing",
    name: "Rowing Machine",
    category: "Cardio",
    muscle: "Full body · Back · Biceps · Legs · Endurance",
    image:
      "./exercises/rowing-with-rowing-machine-video-exercise-guide-tips-1024x576.webp",
    combinedImage: true,
    description: "A seated pull-and-drive movement for full-body cardio.",
    tip: "Drive with your legs, lean back slightly, then pull. Ask a trainer to check your technique.",
  },
  {
    id: "elliptical",
    name: "Elliptical / Cross Trainer",
    category: "Cardio",
    muscle: "Full body · Legs · Endurance",
    image: "./exercises/walk-elliptical-cross-trainer.webp",
    combinedImage: true,
    description: "Smooth, low-impact stepping using moving handles.",
    tip: "Stand tall, keep your feet flat, and begin with a low resistance.",
  },
  {
    id: "treadmill",
    name: "Treadmill Walk",
    category: "Cardio",
    muscle: "Legs · Endurance",
    image: "./exercises/walking-on-treadmill.webp",
    combinedImage: true,
    description: "A comfortable indoor walk at your own pace.",
    tip: "Attach the safety clip. Start at an easy walking speed before adding incline.",
  },
  {
    id: "walking",
    name: "Outdoor Walking",
    category: "Cardio",
    muscle: "Legs · Endurance",
    image: "./exercises/walking.webp",
    combinedImage: true,
    description: "An easy outdoor walk. Record steps, time, or both.",
    tip: "Choose a comfortable pace and a safe route. No need to estimate time from your step count.",
  },
  {
    id: "stair-climber",
    name: "Stair Climber",
    category: "Cardio",
    muscle: "Glutes · Legs",
    image: "./exercises/exercise-4.gif",
    combinedImage: true,
    description: "A rotating staircase for a steady climbing workout.",
    tip: "Begin at the lowest setting and use the rails for balance, not to support your body weight.",
  },
  {
    id: "chest-press",
    name: "Chest Press Machine",
    category: "Strength",
    muscle: "Chest · Shoulders · Triceps",
    ...illustration("lever-chest-press"),
    description: "A guided seated press for the chest and arms.",
    tip: "Set the handles at mid-chest height. Try it with a trainer before adding weight.",
  },
  {
    id: "lat-pulldown",
    name: "Lat Pulldown",
    category: "Strength",
    muscle: "Back · Biceps · Shoulders",
    ...illustration("cable-bar-lateral-pulldown"),
    description: "Pull an overhead cable bar down toward your upper chest.",
    tip: "Keep your chest lifted. Pull in front of your head, never behind your neck.",
  },
  {
    id: "seated-row",
    name: "Seated Cable Row",
    category: "Strength",
    muscle: "Back · Biceps · Shoulders",
    ...illustration("cable-seated-row"),
    description: "A horizontal cable pull while seated upright.",
    tip: "Keep your spine neutral and avoid rocking your torso to move the weight.",
  },
  {
    id: "leg-curl",
    name: "Seated Leg Curl",
    category: "Strength",
    muscle: "Hamstrings",
    image: "./exercises/lever-seated-leg-curl.webp",
    combinedImage: true,
    description: "Bend your knees against a padded machine lever.",
    tip: "Align the machine pivot with your knee. Use a light, controlled movement.",
  },
  {
    id: "leg-extension",
    name: "Leg Extension",
    category: "Strength",
    muscle: "Quadriceps",
    ...illustration("lever-leg-extension"),
    description: "A seated machine movement that straightens your knees.",
    tip: "Adjust the pad above your ankles. Move slowly and use a comfortable range.",
  },
  {
    id: "shoulder-press",
    name: "Shoulder Press",
    category: "Strength",
    muscle: "Shoulders · Triceps",
    image: "./exercises/dumbbell-seated-shoulder-press.webp",
    combinedImage: true,
    description: "A seated overhead press with a machine or light dumbbells.",
    tip: "Keep your ribs down and avoid arching your lower back.",
  },
  {
    id: "biceps-curl",
    name: "Dumbbell Biceps Curl",
    category: "Strength",
    muscle: "Biceps",
    ...illustration("dumbbell-biceps-curl"),
    description: "Curl a dumbbell while keeping your upper arm still.",
    tip: "Start light. Keep your elbows near your sides and avoid swinging.",
  },
  {
    id: "overhead-triceps-extension",
    name: "Dumbbell Overhead Triceps Extension",
    category: "Strength",
    muscle: "Triceps · Arms",
    ...illustration("dumbbell-standing-triceps-extension"),
    description:
      "Extend your elbows to raise a dumbbell overhead, seated or standing.",
    tip: "Keep the movement controlled and avoid arching your lower back. Ask your trainer to check your setup.",
  },
  {
    id: "lateral-raise",
    name: "Dumbbell Lateral Raise",
    category: "Strength",
    muscle: "Shoulders",
    image: "./exercises/dumbbell-lateral-raise.webp",
    combinedImage: true,
    description:
      "Raise light dumbbells out to your sides through a comfortable range.",
    tip: "Keep a slight elbow bend, avoid swinging, and stop at a comfortable height.",
  },
  {
    id: "dumbbell-front-raise",
    name: "Dumbbell Front Raise",
    category: "Strength",
    muscle: "Shoulders",
    image: "./exercises/dumbbell-front-raise.webp",
    combinedImage: true,
    description: "Raise dumbbells in front of you through a comfortable range.",
    tip: "Start light, avoid swinging, and lower the weights with control.",
  },
  {
    id: "dumbbell-incline-y-raise",
    name: "Dumbbell Incline Y Raise",
    category: "Strength",
    muscle: "Shoulders · Upper back",
    image: "./exercises/dumbbell-incline-y-raise.webp",
    combinedImage: true,
    description:
      "Lie against an incline bench and raise light dumbbells in a Y shape.",
    tip: "Use very light weights and move slowly through a comfortable range.",
  },
  {
    id: "dumbbell-reverse-fly",
    name: "Dumbbell Reverse Fly",
    category: "Strength",
    muscle: "Shoulders · Upper back",
    image: "./exercises/dumbbell-reverse-fly.webp",
    combinedImage: true,
    description:
      "Supported on an incline bench, raise light dumbbells out to your sides.",
    tip: "Keep a slight bend in your elbows and avoid swinging the weights.",
  },
  {
    id: "dumbbell-rear-delt-raise",
    name: "Dumbbell Rear Delt Raise",
    category: "Strength",
    muscle: "Shoulders · Upper back",
    image: "./exercises/dumbbell-rear-delt-raise.webp",
    combinedImage: true,
    description: "Raise dumbbells with your elbows moving outward and back.",
    tip: "Use light weights and a comfortable range. Ask a trainer to check your technique.",
  },
  {
    id: "dumbbell-rear-delt-fly",
    name: "Dumbbell Rear Delt Fly",
    category: "Strength",
    muscle: "Shoulders · Upper back",
    image: "./exercises/dumbbell-rear-delt-fly.webp",
    combinedImage: true,
    description: "Hinge forward and raise light dumbbells out to your sides.",
    tip: "Keep your back neutral and move slowly without swinging.",
  },
  {
    id: "dumbbell-shrug",
    name: "Dumbbell Shrug",
    category: "Strength",
    muscle: "Shoulders · Upper back",
    image: "./exercises/dumbbell-shrug.webp",
    combinedImage: true,
    description: "Hold dumbbells at your sides and gently lift your shoulders.",
    tip: "Move straight up and down without rolling your shoulders.",
  },
  {
    id: "dumbbell-upright-row",
    name: "Dumbbell Upright Row",
    category: "Strength",
    muscle: "Shoulders · Upper back",
    image: "./exercises/dumbbell-upright-row.webp",
    combinedImage: true,
    description:
      "Lift dumbbells in front of your body with your elbows moving outward.",
    tip: "Use light weights and stop within a comfortable range. Avoid raising your elbows into pain.",
  },
  {
    id: "dumbbell-arnold-press",
    name: "Dumbbell Arnold Press",
    category: "Strength",
    muscle: "Shoulders · Triceps",
    image: "./exercises/dumbbell-arnold-press.gif",
    combinedImage: true,
    description: "Press dumbbells overhead while gently rotating your hands.",
    tip: "Start light and keep your torso steady. Use a comfortable, pain-free range.",
  },
  {
    id: "barbell-bent-over-row",
    name: "Barbell Bent-Over Row",
    category: "Strength",
    muscle: "Back · Biceps · Shoulders",
    ...illustration("barbell-bent-over-row"),
    description: "Hinge forward and pull a barbell toward your torso.",
    tip: "Keep your back neutral and avoid using momentum. Ask a trainer to check your setup.",
  },
  {
    id: "barbell-front-raise",
    name: "Barbell Front Raise",
    category: "Strength",
    muscle: "Shoulders",
    ...illustration("barbell-front-raise"),
    description: "Raise a barbell in front of you through a comfortable range.",
    tip: "Start light, keep your torso steady, and lower slowly.",
  },
  {
    id: "barbell-incline-shoulder-raise",
    name: "Barbell Incline Shoulder Raise",
    category: "Strength",
    muscle: "Shoulders · Chest",
    ...illustration("barbell-incline-shoulder-raise"),
    description:
      "On an incline bench, move the bar with a small shoulder-blade motion.",
    tip: "Ask a trainer to check the setup and use a light weight within a comfortable range.",
  },
  {
    id: "barbell-overhead-shrug",
    name: "Barbell Overhead Shrug",
    category: "Strength",
    muscle: "Shoulders · Upper back",
    ...illustration("barbell-overhead-shrug"),
    description: "A shoulder-blade movement with a barbell held overhead.",
    tip: "Ask a qualified trainer to assess your overhead position and demonstrate the movement.",
  },
  {
    id: "barbell-seated-overhead-press",
    name: "Barbell Seated Overhead Press",
    category: "Strength",
    muscle: "Shoulders · Triceps",
    ...illustration("barbell-seated-overhead-press"),
    description: "Press a barbell overhead from a seated position.",
    tip: "Start light, keep your torso supported, and ask a trainer to check your setup.",
  },
  {
    id: "barbell-standing-bradford-press",
    name: "Barbell Standing Bradford Press",
    category: "Strength",
    muscle: "Shoulders · Triceps",
    ...illustration("barbell-standing-bradford-press"),
    description:
      "An overhead barbell variation involving movement around the head.",
    tip: "This advanced variation requires shoulder mobility. Consult a qualified trainer; do not force a behind-the-neck position.",
  },
  {
    id: "barbell-upright-row",
    name: "Barbell Upright Row",
    category: "Strength",
    muscle: "Shoulders · Upper back",
    ...illustration("barbell-upright-row"),
    description:
      "Lift a barbell in front of your body with your elbows moving outward.",
    tip: "Use a light weight and stop within a comfortable, pain-free range.",
  },
  {
    id: "bottle-weighted-shoulder-press",
    name: "Bottle Weighted Shoulder Press",
    category: "Strength",
    muscle: "Shoulders · Triceps",
    ...illustration("bottle-weighted-shoulder-press"),
    description: "A seated overhead press using bottles as light weights.",
    tip: "Use securely closed, equally weighted bottles and keep the movement controlled.",
  },
  {
    id: "cable-lateral-raise",
    name: "Cable Lateral Raise",
    category: "Strength",
    muscle: "Shoulders",
    ...illustration("cable-lateral-raise"),
    description: "Raise a cable handle out to your side.",
    tip: "Start with light resistance and avoid swinging or forcing the range.",
  },
  {
    id: "cable-shoulder-90-degrees-internal-rotation",
    name: "Cable Shoulder Internal Rotation at 90 Degrees",
    category: "Strength",
    muscle: "Shoulders",
    ...illustration("cable-shoulder-90-degrees-internal-rotation"),
    description:
      "Rotate the shoulder against cable resistance with the arm raised.",
    tip: "Use very light resistance and ask a trainer to check the setup and pain-free range.",
  },
  {
    id: "cable-standing-face-pull",
    name: "Cable Standing Face Pull",
    category: "Strength",
    muscle: "Shoulders · Upper back",
    ...illustration("cable-standing-face-pull"),
    description: "Pull a cable attachment toward your face with control.",
    tip: "Use light resistance, keep your torso steady, and avoid pulling into pain.",
  },
  {
    id: "dumbbell-external-rotation",
    name: "Dumbbell External Rotation",
    category: "Strength",
    muscle: "Shoulders",
    ...illustration("dumbbell-external-rotation"),
    description: "Rotate your forearm outward with your elbow near your side.",
    tip: "Use a very light weight and ask a trainer to check your position and range.",
  },
  {
    id: "dumbbell-face-down-lying-shoulder-press",
    name: "Dumbbell Face-Down Lying Shoulder Press",
    category: "Strength",
    muscle: "Shoulders · Upper back",
    ...illustration("dumbbell-face-down-lying-shoulder-press"),
    description: "Lying face down on a bench, extend light dumbbells forward.",
    tip: "Use very light weights and avoid forcing your shoulders or arching your back.",
  },
  {
    id: "dumbbell-one-arm-shoulder-press-ii",
    name: "Dumbbell One-Arm Shoulder Press",
    category: "Strength",
    muscle: "Shoulders · Triceps",
    ...illustration("dumbbell-one-arm-shoulder-press-ii"),
    description: "Press one dumbbell overhead with control.",
    tip: "Start light, keep your torso steady, and use a comfortable range.",
  },
  {
    id: "dumbbell-seated-alternate-shoulder-press",
    name: "Dumbbell Seated Alternate Shoulder Press",
    category: "Strength",
    muscle: "Shoulders · Triceps",
    ...illustration("dumbbell-seated-alternate-shoulder-press"),
    description: "Alternate pressing dumbbells overhead while seated.",
    tip: "Keep your back supported and move each arm slowly without arching.",
  },
  {
    id: "dumbbell-shoulder-rotation-at-90",
    name: "Dumbbell Shoulder Rotation at 90 Degrees",
    category: "Strength",
    muscle: "Shoulders",
    ...illustration("dumbbell-shoulder-internal-rotation-at-90-abduction"),
    description:
      "Rotate your shoulder with the upper arm raised and elbow bent.",
    tip: "Use a very light weight and have a trainer check the direction and pain-free range.",
  },
  {
    id: "incline-shoulder-tap",
    name: "Incline Shoulder Tap",
    category: "Strength",
    muscle: "Shoulders · Core",
    ...illustration("incline-shoulder-tap"),
    description:
      "From an inclined plank, alternate touching the opposite shoulder.",
    tip: "Use a stable support and keep your hips as steady as possible.",
  },
  {
    id: "kettlebell-standing-bottoms-up-one-arm-shoulder-press",
    name: "Kettlebell Bottoms-Up One-Arm Shoulder Press",
    category: "Strength",
    muscle: "Shoulders · Triceps",
    ...illustration("kettlebell-standing-bottoms-up-one-arm-shoulder-press"),
    description: "A one-arm overhead press balancing a kettlebell bottom-up.",
    tip: "This balance-intensive variation needs a light kettlebell and qualified instruction.",
  },
  {
    id: "lever-lateral-raise",
    name: "Lever Lateral Raise",
    category: "Strength",
    muscle: "Shoulders",
    ...illustration("lever-lateral-raise"),
    description: "Raise the arms outward using a lateral-raise machine.",
    tip: "Adjust the machine to fit and use a comfortable, controlled range.",
  },
  {
    id: "lever-seated-reverse-fly",
    name: "Lever Seated Reverse Fly",
    category: "Strength",
    muscle: "Shoulders · Upper back",
    ...illustration("lever-seated-reverse-fly"),
    description:
      "Move the machine handles outward while seated facing the pad.",
    tip: "Adjust the seat and move slowly without forcing your shoulders back.",
  },
  {
    id: "lever-seated-shoulder-press",
    name: "Lever Seated Shoulder Press",
    category: "Strength",
    muscle: "Shoulders · Triceps",
    ...illustration("lever-seated-shoulder-press"),
    description: "Press the handles upward on a seated shoulder-press machine.",
    tip: "Adjust the seat and use a light, controlled range without arching your back.",
  },
  {
    id: "prone-y-raise",
    name: "Prone Y Raise",
    category: "Strength",
    muscle: "Shoulders · Upper back",
    ...illustration("prone-y-raise"),
    description: "Lying face down, lift your arms into a Y shape.",
    tip: "Move gently without forcing your shoulders or lower back.",
  },
  {
    id: "pull-up",
    name: "Pull-Up",
    category: "Strength",
    muscle: "Back · Biceps · Shoulders",
    ...illustration("pull-up"),
    description: "Pull your body upward using an overhead bar.",
    tip: "Use an assisted variation if needed and avoid swinging. Ask a trainer for guidance.",
  },
  {
    id: "smith-behind-neck-press",
    name: "Smith Behind-the-Neck Press",
    category: "Strength",
    muscle: "Shoulders · Triceps",
    ...illustration("smith-behind-neck-press"),
    description:
      "An overhead press variation using a Smith machine behind the neck.",
    tip: "This advanced variation requires shoulder mobility. Consult a qualified trainer; do not force a behind-the-neck position.",
  },
  {
    id: "smith-seated-shoulder-press",
    name: "Smith Seated Shoulder Press",
    category: "Strength",
    muscle: "Shoulders · Triceps",
    ...illustration("smith-seated-shoulder-press"),
    description: "Perform a seated overhead press using a Smith machine.",
    tip: "Ask a trainer to check the bench and bar setup; start with light resistance.",
  },
  {
    id: "superman-w",
    name: "Superman W",
    category: "Strength",
    muscle: "Shoulders · Upper back",
    ...illustration("superman-w"),
    description: "Lying face down, gently lift into a W-shaped arm position.",
    tip: "Use a small, comfortable movement without forcing your lower back.",
  },
  {
    id: "barbell-bent-arm-pullover",
    name: "Barbell Bent-Arm Pullover",
    category: "Strength",
    muscle: "Back · Chest",
    ...illustration("barbell-bent-arm-pullover", "jpg"),
    description:
      "Move a barbell behind your head while lying on a bench, with elbows bent.",
    tip: "Use a light weight and a comfortable shoulder range. Ask a trainer to check your setup.",
  },
  {
    id: "barbell-deadlift",
    name: "Barbell Deadlift",
    category: "Strength",
    muscle: "Back · Hamstrings · Glutes",
    ...illustration("barbell-deadlift"),
    description: "Lift a barbell from the floor using your legs and hips.",
    tip: "Start light, keep your back neutral, and ask a trainer to check your technique.",
  },
  {
    id: "barbell-pendlay-row",
    name: "Barbell Pendlay Row",
    category: "Strength",
    muscle: "Back · Biceps · Shoulders",
    ...illustration("barbell-pendlay-row"),
    description:
      "A bent-over barbell row that starts with the weight on the floor.",
    tip: "Keep your back neutral rather than rounded, and ask a trainer to check your setup.",
  },
  {
    id: "cable-close-grip-front-lat-pulldown",
    name: "Cable Close-Grip Front Lat Pulldown",
    category: "Strength",
    muscle: "Back · Biceps · Shoulders",
    ...illustration("cable-close-grip-front-lat-pulldown"),
    description: "Pull a cable bar toward your upper chest using a close grip.",
    tip: "Keep the bar in front of your head and avoid leaning back excessively.",
  },
  {
    id: "dumbbell-bent-over-scapula-row",
    name: "Dumbbell Bent-Over Scapula Row",
    category: "Strength",
    muscle: "Upper back · Shoulders",
    ...illustration("dumbbell-bent-over-scapula-row"),
    description:
      "Supported on a bench, move the shoulder blade with a light dumbbell.",
    tip: "Keep your back neutral and use a small, controlled movement.",
  },
  {
    id: "dumbbell-romanian-deadlift",
    name: "Dumbbell Romanian Deadlift",
    category: "Strength",
    muscle: "Hamstrings · Glutes · Back",
    ...illustration("dumbbell-romanian-deadlift"),
    description:
      "Hinge at the hips while lowering dumbbells in front of your legs.",
    tip: "Keep the weights close and your back neutral. Ask a trainer to check your hip hinge.",
  },
  {
    id: "hyperextension",
    name: "Back Extension / Hyperextension",
    category: "Strength",
    muscle: "Back · Hamstrings · Glutes",
    ...illustration("hyperextension"),
    description: "Raise and lower your torso using a back-extension bench.",
    tip: "Move slowly to a comfortable neutral position without overextending your back.",
  },
  {
    id: "front-and-back-neck-stretch",
    name: "Front and Back Neck Stretch",
    category: "Mobility",
    muscle: "Neck · Upper back",
    ...illustration("front-and-back-neck-stretch"),
    description: "A gentle stretch for the front and back of the neck.",
    tip: "Keep the movement gentle; never pull or force your head into position.",
  },
  {
    id: "barbell-alternate-biceps-curl",
    name: "Barbell Alternate Biceps Curl",
    category: "Strength",
    muscle: "Biceps",
    ...illustration("barbell-alternate-biceps-curl", "jpg"),
    description: "Curl a barbell with one arm at a time.",
    tip: "Use a light, balanced bar and ask a trainer to check your grip and setup.",
  },
  {
    id: "barbell-curl",
    name: "Barbell Curl",
    category: "Strength",
    muscle: "Biceps",
    ...illustration("barbell-curl"),
    description: "Curl a barbell while standing.",
    tip: "Keep your elbows near your sides and lower the bar slowly without swinging.",
  },
  {
    id: "barbell-preacher-curl",
    name: "Barbell Preacher Curl",
    category: "Strength",
    muscle: "Biceps",
    ...illustration("barbell-preacher-curl"),
    description:
      "Curl a barbell with your upper arms supported on a preacher pad.",
    tip: "Adjust the pad and use a light weight without forcing your elbows straight.",
  },
  {
    id: "cable-incline-biceps-curl",
    name: "Cable Incline Biceps Curl",
    category: "Strength",
    muscle: "Biceps",
    ...illustration("cable-incline-biceps-curl", "jpg"),
    description: "Curl cable handles while supported on an incline bench.",
    tip: "Use light resistance and keep your upper arms steady.",
  },
  {
    id: "chin-up",
    name: "Chin-Up",
    category: "Strength",
    muscle: "Back · Biceps · Shoulders",
    ...illustration("chin-up"),
    description:
      "Pull your body upward using an underhand grip on an overhead bar.",
    tip: "Use an assisted variation if needed and avoid swinging.",
  },
  {
    id: "dumbbell-alternate-biceps-curl",
    name: "Dumbbell Alternate Biceps Curl",
    category: "Strength",
    muscle: "Biceps",
    ...illustration("dumbbell-alternate-biceps-curl"),
    description: "While seated, alternate curling one dumbbell at a time.",
    tip: "Keep your upper arms steady and lower each weight with control.",
  },
  {
    id: "dumbbell-concentration-curl",
    name: "Dumbbell Concentration Curl",
    category: "Strength",
    muscle: "Biceps",
    ...illustration("dumbbell-concentration-curl"),
    description:
      "Curl a dumbbell while seated with your arm supported against your leg.",
    tip: "Move slowly and avoid swinging your torso.",
  },
  {
    id: "dumbbell-hammer-curl",
    name: "Dumbbell Hammer Curl",
    category: "Strength",
    muscle: "Biceps · Forearms",
    ...illustration("dumbbell-hammer-curl"),
    description: "Curl dumbbells with your palms facing inward.",
    tip: "Keep your elbows close to your sides and avoid swinging.",
  },
  {
    id: "dumbbell-incline-alternate-bicep-curl",
    name: "Dumbbell Incline Alternate Biceps Curl",
    category: "Strength",
    muscle: "Biceps",
    ...illustration("dumbbell-incline-alternate-bicep-curl"),
    description:
      "Alternate curling dumbbells while supported on an incline bench.",
    tip: "Use light weights and keep your shoulders comfortable against the bench.",
  },
  {
    id: "dumbbell-incline-biceps-curl",
    name: "Dumbbell Incline Biceps Curl",
    category: "Strength",
    muscle: "Biceps",
    ...illustration("dumbbell-incline-biceps-curl"),
    description: "Curl dumbbells while supported on an incline bench.",
    tip: "Use a comfortable shoulder position and lower the weights slowly.",
  },
  {
    id: "dumbbell-incline-inner-biceps-curl",
    name: "Dumbbell Incline Inner Biceps Curl",
    category: "Strength",
    muscle: "Biceps",
    ...illustration("dumbbell-incline-inner-biceps-curl"),
    description:
      "Curl dumbbells with your arms angled outward on an incline bench.",
    tip: "Use light weights and avoid forcing your shoulders outward.",
  },
  {
    id: "dumbbell-reverse-grip-biceps-curl",
    name: "Dumbbell Reverse-Grip Biceps Curl",
    category: "Strength",
    muscle: "Biceps · Forearms",
    ...illustration("dumbbell-revers-grip-biceps-curl"),
    description: "Curl dumbbells with your palms facing down.",
    tip: "Keep your wrists straight and use a light weight without swinging.",
  },
  {
    id: "dumbbell-seated-inner-biceps-curl",
    name: "Dumbbell Seated Inner Biceps Curl",
    category: "Strength",
    muscle: "Biceps",
    ...illustration("dumbbell-seated-inner-biceps-curl"),
    description: "Curl dumbbells with your arms angled outward while seated.",
    tip: "Keep your back supported and move through a comfortable shoulder range.",
  },
  {
    id: "dumbbell-seated-reverse-grip-biceps-curl",
    name: "Dumbbell Seated Reverse-Grip Biceps Curl",
    category: "Strength",
    muscle: "Biceps · Forearms",
    ...illustration("dumbbell-seated-reverse-grip-biceps-curl"),
    description: "Curl dumbbells with an overhand grip while seated.",
    tip: "Use light weights and keep your wrists straight.",
  },
  {
    id: "dumbbell-standing-biceps-curl",
    name: "Dumbbell Standing Biceps Curl",
    category: "Strength",
    muscle: "Biceps",
    ...illustration("dumbbell-standing-biceps-curl"),
    description: "Curl both dumbbells while standing.",
    tip: "Keep your elbows close to your sides and avoid swinging.",
  },
  {
    id: "dumbbell-standing-single-arm-biceps-curl",
    name: "Dumbbell Standing Single-Arm Biceps Curl",
    category: "Strength",
    muscle: "Biceps",
    ...illustration("dumbbell-standing-single-arm-biceps-curl"),
    description: "Curl one dumbbell while standing.",
    tip: "Keep your torso steady and lower the weight slowly.",
  },
  {
    id: "ez-barbell-preacher-curl",
    name: "EZ-Bar Preacher Curl",
    category: "Strength",
    muscle: "Biceps",
    ...illustration("ez-barbell-preacher-curl"),
    description:
      "Curl an EZ bar with your upper arms supported on a preacher pad.",
    tip: "Use a light weight and avoid forcing your elbows fully straight.",
  },
  {
    id: "lever-biceps-curl",
    name: "Lever Biceps Curl",
    category: "Strength",
    muscle: "Biceps",
    ...illustration("lever-biceps-curl"),
    description: "Curl the handles on a seated biceps-curl machine.",
    tip: "Adjust the seat to fit and use a slow, comfortable range.",
  },
  {
    id: "child-pose",
    name: "Child's Pose",
    category: "Mobility",
    muscle: "Shoulders · Back",
    ...illustration("child-pose"),
    description: "A gentle kneeling stretch with your arms extended forward.",
    tip: "Move only as far as comfortable for your knees, shoulders, and back.",
  },
  {
    id: "resistance-band-shoulder-stretch-behind-the-back",
    name: "Resistance Band Shoulder Stretch Behind the Back",
    category: "Mobility",
    muscle: "Shoulders",
    ...illustration("resistance-band-shoulder-stretch-behind-the-back"),
    description:
      "Use a band to assist a gentle behind-the-back shoulder stretch.",
    tip: "Do not pull or force your shoulder. Stop at mild tension and avoid pain.",
  },
  {
    id: "thread-the-needle-pose",
    name: "Thread the Needle Pose",
    category: "Mobility",
    muscle: "Shoulders · Upper back",
    ...illustration("thread-the-needle-pose"),
    description: "On hands and knees, gently reach one arm under your torso.",
    tip: "Move slowly within a comfortable range and avoid forcing the rotation.",
  },
  {
    id: "triceps-pushdown",
    name: "Triceps Pushdown",
    category: "Strength",
    muscle: "Triceps",
    ...illustration("cable-pushdown"),
    description: "Press a cable handle down by straightening your elbows.",
    tip: "Keep your elbows tucked in and your shoulders still.",
  },
  {
    id: "barbell-bench-press",
    name: "Barbell Bench Press",
    category: "Strength",
    muscle: "Chest · Triceps · Shoulders",
    ...illustration("barbell-bench-press"),
    description: "Press a barbell above your chest while lying on a bench.",
    tip: "Use a spotter or properly set safety supports, and ask a trainer to check your setup.",
  },
  {
    id: "barbell-close-grip-bench-press",
    name: "Barbell Close-Grip Bench Press",
    category: "Strength",
    muscle: "Triceps · Chest · Shoulders",
    ...illustration("barbell-close-grip-bench-press"),
    description: "A bench press variation using a closer grip.",
    tip: "Use a comfortable grip and a spotter or properly set safety supports.",
  },
  {
    id: "barbell-lying-triceps-extension-skull-crusher",
    name: "Barbell Lying Triceps Extension",
    category: "Strength",
    muscle: "Triceps",
    ...illustration("barbell-lying-triceps-extension-skull-crusher"),
    description:
      "A lying barbell elbow-extension movement, also called a skull crusher.",
    tip: "Start light and use a spotter; ask a trainer to check your setup and comfortable range.",
  },
  {
    id: "barbell-incline-triceps-extension-skull-crusher",
    name: "Barbell Incline Triceps Extension",
    category: "Strength",
    muscle: "Triceps",
    ...illustration("barbell-incline-triceps-extension-skull-crusher"),
    description:
      "Extend your elbows with a barbell while supported on an incline bench.",
    tip: "Start light, use a spotter, and avoid forcing your elbows or shoulders.",
  },
  {
    id: "cable-rope-high-pulley-overhead-tricep-extension",
    name: "Cable Rope Overhead Triceps Extension",
    category: "Strength",
    muscle: "Triceps",
    ...illustration("cable-rope-high-pulley-overhead-tricep-extension"),
    description:
      "Extend your elbows against a high cable using a rope attachment.",
    tip: "Use light resistance, keep your torso stable, and move within a comfortable range.",
  },
  {
    id: "cable-standing-one-arm-triceps-extension",
    name: "Cable Standing One-Arm Triceps Extension",
    category: "Strength",
    muscle: "Triceps",
    ...illustration("cable-standing-one-arm-triceps-extension"),
    description: "Press a cable handle down by extending one elbow.",
    tip: "Keep your upper arm close to your side and avoid swinging.",
  },
  {
    id: "diamond-push-up",
    name: "Diamond Push-Up",
    category: "Strength",
    muscle: "Triceps · Chest · Shoulders",
    ...illustration("diamond-push-up"),
    description: "A close-hand push-up emphasizing the triceps.",
    tip: "Keep your body steady and use an easier variation if needed. Avoid wrist or shoulder pain.",
  },
  {
    id: "dumbbell-kickback",
    name: "Dumbbell Triceps Kickback",
    category: "Strength",
    muscle: "Triceps",
    ...illustration("dumbbell-kickback"),
    description: "With your torso supported, straighten your elbow behind you.",
    tip: "Use a light dumbbell, keep your back neutral, and avoid swinging.",
  },
  {
    id: "dumbbell-lying-one-arm-supinated-triceps-extension",
    name: "Dumbbell Lying One-Arm Supinated Triceps Extension",
    category: "Strength",
    muscle: "Triceps",
    ...illustration(
      "dumbbell-lying-one-arm-supinated-triceps-extension",
      "jpg",
    ),
    description: "Extend one elbow with a dumbbell while lying on a bench.",
    tip: "Use a light weight and keep the movement controlled. Ask a trainer to check your grip.",
  },
  {
    id: "dumbbell-lying-triceps-extension",
    name: "Dumbbell Lying Triceps Extension",
    category: "Strength",
    muscle: "Triceps",
    ...illustration("dumbbell-lying-triceps-extension"),
    description: "Extend your elbows with dumbbells while lying on a bench.",
    tip: "Start light and control the weights throughout the movement.",
  },
  {
    id: "dumbbell-one-arm-triceps-extension",
    name: "Dumbbell One-Arm Triceps Extension",
    category: "Strength",
    muscle: "Triceps",
    ...illustration("dumbbell-one-arm-triceps-extension"),
    description:
      "Extend one elbow to raise a dumbbell overhead while standing.",
    tip: "Start light, keep your torso steady, and avoid forcing your shoulder.",
  },
  {
    id: "dumbbell-pronate-grip-triceps-extension",
    name: "Dumbbell Pronated-Grip Triceps Extension",
    category: "Strength",
    muscle: "Triceps",
    ...illustration("dumbbell-pronate-grip-triceps-extension"),
    description:
      "Perform a lying dumbbell triceps extension with an overhand grip.",
    tip: "Use light weights and move slowly through a comfortable range.",
  },
  {
    id: "dumbbell-seated-alternate-overhead-triceps-extension",
    name: "Dumbbell Seated Alternate Overhead Triceps Extension",
    category: "Strength",
    muscle: "Triceps",
    ...illustration(
      "dumbbell-seated-alternate-overhead-triceps-extension",
      "jpg",
    ),
    description:
      "Alternate extending each elbow with dumbbells overhead while seated.",
    tip: "Use light weights, keep your torso steady, and avoid forcing your shoulders.",
  },
  {
    id: "dumbbell-seated-single-arm-overhead-triceps-extension",
    name: "Dumbbell Seated Single-Arm Overhead Triceps Extension",
    category: "Strength",
    muscle: "Triceps",
    ...illustration("dumbbell-seated-single-arm-overhead-triceps-extension"),
    description: "Extend one elbow with a dumbbell overhead while seated.",
    tip: "Start light and keep your torso steady through a comfortable range.",
  },
  {
    id: "ez-barbell-lying-triceps-extension",
    name: "EZ-Bar Lying Triceps Extension",
    category: "Strength",
    muscle: "Triceps",
    ...illustration("ez-barbell-lying-triceps-extension"),
    description: "Extend your elbows with an EZ bar while lying on a bench.",
    tip: "Start light and use a spotter. Ask a trainer to check your setup.",
  },
  {
    id: "ez-barbell-seated-triceps-extension",
    name: "EZ-Bar Seated Triceps Extension",
    category: "Strength",
    muscle: "Triceps",
    ...illustration("ez-barbell-seated-triceps-extension", "jpg"),
    description: "Extend your elbows with an EZ bar overhead while seated.",
    tip: "Use a light weight and avoid forcing your shoulders or arching your back.",
  },
  {
    id: "triceps-dip",
    name: "Triceps Dip",
    category: "Strength",
    muscle: "Triceps · Chest · Shoulders",
    ...illustration("triceps-dip"),
    description: "Lower and raise your body using parallel supports.",
    tip: "Use assistance if needed and avoid lowering into shoulder pain. Ask a trainer to check your form.",
  },
  {
    id: "triceps-dip-floor",
    name: "Floor Triceps Dip",
    category: "Strength",
    muscle: "Triceps · Shoulders",
    ...illustration("triceps-dip-floor", "jpg"),
    description: "A floor-supported dip with bent knees.",
    tip: "Use a small, comfortable range and avoid shoulder or wrist pain.",
  },
  {
    id: "barbell-incline-bench-press",
    name: "Barbell Incline Bench Press",
    category: "Strength",
    muscle: "Chest · Triceps · Shoulders",
    ...illustration("barbell-incline-bench-press"),
    description:
      "Press a barbell above your chest while lying on an incline bench.",
    tip: "Use a spotter or properly set safety supports, and ask a trainer to check your setup.",
  },
  {
    id: "cable-crossover-variation",
    name: "Cable Crossover",
    category: "Strength",
    muscle: "Chest · Shoulders",
    ...illustration("cable-crossover-variation"),
    description: "Bring two high cable handles together in front of your body.",
    tip: "Start light, keep a slight bend in your elbows, and avoid forcing your shoulders.",
  },
  {
    id: "cable-seated-chest-fly",
    name: "Cable Seated Chest Fly",
    category: "Strength",
    muscle: "Chest · Shoulders",
    ...illustration("cable-seated-chest-fly"),
    description:
      "Bring the cable handles together in front of your chest while seated.",
    tip: "Keep the movement controlled and use a comfortable shoulder range.",
  },
  {
    id: "dumbbell-bench-dip",
    name: "Dumbbell Bench Dip",
    category: "Strength",
    muscle: "Triceps · Chest · Shoulders",
    ...illustration("dumbbell-bench-dip", "jpg"),
    description: "A bench-supported dip that can be weighted with a dumbbell.",
    tip: "Start without added weight, keep the range comfortable, and avoid shoulder pain.",
  },
  {
    id: "dumbbell-bench-press",
    name: "Dumbbell Bench Press",
    category: "Strength",
    muscle: "Chest · Triceps · Shoulders",
    ...illustration("dumbbell-bench-press"),
    description:
      "Press dumbbells above your chest while lying on a flat bench.",
    tip: "Start light, control the weights, and ask a trainer or spotter to help with your setup.",
  },
  {
    id: "dumbbell-decline-bench-press",
    name: "Dumbbell Decline Bench Press",
    category: "Strength",
    muscle: "Chest · Triceps · Shoulders",
    ...illustration("dumbbell-decline-bench-press"),
    description:
      "Press dumbbells above your chest while supported on a decline bench.",
    tip: "Start light and ask a trainer or spotter to help you set up safely.",
  },
  {
    id: "dumbbell-decline-fly",
    name: "Dumbbell Decline Fly",
    category: "Strength",
    muscle: "Chest · Shoulders",
    ...illustration("dumbbell-decline-fly"),
    description:
      "Bring dumbbells together above your chest while lying on a decline bench.",
    tip: "Start light and avoid lowering the weights beyond a comfortable shoulder range.",
  },
  {
    id: "dumbbell-fly",
    name: "Dumbbell Fly",
    category: "Strength",
    muscle: "Chest · Shoulders",
    ...illustration("dumbbell-fly"),
    description:
      "Bring dumbbells together above your chest while lying on a flat bench.",
    tip: "Start light, keep a slight bend in your elbows, and avoid forcing the stretch.",
  },
  {
    id: "dumbbell-incline-bench-press",
    name: "Dumbbell Incline Bench Press",
    category: "Strength",
    muscle: "Chest · Triceps · Shoulders",
    ...illustration("dumbbell-incline-bench-press"),
    description:
      "Press dumbbells above your chest while supported on an incline bench.",
    tip: "Start light and ask a trainer or spotter to help with your setup.",
  },
  {
    id: "dumbbell-incline-fly",
    name: "Dumbbell Incline Fly",
    category: "Strength",
    muscle: "Chest · Shoulders",
    ...illustration("dumbbell-incline-fly"),
    description:
      "Bring dumbbells together above your chest while lying on an incline bench.",
    tip: "Use light weights and a comfortable range without forcing your shoulders.",
  },
  {
    id: "dumbbell-one-arm-decline-chest-press",
    name: "Dumbbell One-Arm Decline Chest Press",
    category: "Strength",
    muscle: "Chest · Triceps · Shoulders",
    ...illustration("dumbbell-one-arm-decline-chest-press", "jpg"),
    description:
      "Press one dumbbell above your chest while supported on a decline bench.",
    tip: "Start light, keep your torso stable, and ask a trainer or spotter to help with setup.",
  },
  {
    id: "dumbbell-pullover",
    name: "Dumbbell Pullover",
    category: "Strength",
    muscle: "Chest · Back · Shoulders",
    ...illustration("dumbbell-pullover"),
    description:
      "Move a dumbbell from above your chest toward the space behind your head and back.",
    tip: "Start light, keep a secure grip, and avoid forcing your shoulder range.",
  },
  {
    id: "lever-decline-chest-press",
    name: "Lever Decline Chest Press",
    category: "Strength",
    muscle: "Chest · Triceps · Shoulders",
    ...illustration("lever-decline-chest-press"),
    description: "Press the handles forward on a decline chest press machine.",
    tip: "Adjust the seat and start light. Ask a trainer to check the machine setup.",
  },
  {
    id: "lever-incline-chest-press",
    name: "Lever Incline Chest Press",
    category: "Strength",
    muscle: "Chest · Triceps · Shoulders",
    ...illustration("lever-incline-chest-press"),
    description: "Press the handles upward on an incline chest press machine.",
    tip: "Adjust the seat and start light. Ask a trainer to check the machine setup.",
  },
  {
    id: "lever-incline-fly",
    name: "Lever Incline Fly",
    category: "Strength",
    muscle: "Chest · Shoulders",
    ...illustration("lever-incline-fly"),
    description: "Bring the handles together on an incline fly machine.",
    tip: "Start light and use a comfortable range. Ask a trainer to check the setup.",
  },
  {
    id: "lever-pec-deck-fly",
    name: "Lever Pec Deck Fly",
    category: "Strength",
    muscle: "Chest · Shoulders",
    ...illustration("lever-pec-deck-fly"),
    description:
      "Bring the padded arms of a pec deck machine together in front of your chest.",
    tip: "Adjust the seat and avoid forcing your shoulders back.",
  },
  {
    id: "lever-seated-fly",
    name: "Lever Seated Fly",
    category: "Strength",
    muscle: "Chest · Shoulders",
    ...illustration("lever-seated-fly"),
    description:
      "Bring the handles together in front of your chest on a seated fly machine.",
    tip: "Adjust the seat, start light, and use a comfortable shoulder range.",
  },
  {
    id: "push-up",
    name: "Push-Up",
    category: "Strength",
    muscle: "Chest · Triceps · Shoulders · Core",
    ...illustration("push-up-m"),
    description:
      "Lower and raise your body with your hands and toes supporting you.",
    tip: "Keep your body steady and use an easier variation if needed. Avoid wrist or shoulder pain.",
  },
  {
    id: "smith-bench-press",
    name: "Smith Machine Bench Press",
    category: "Strength",
    muscle: "Chest · Triceps · Shoulders",
    ...illustration("smith-bench-press"),
    description:
      "Press the guided bar above your chest while lying on a flat bench.",
    tip: "Set the safety stops and ask a trainer to check your bench and bar position.",
  },
  {
    id: "smith-decline-bench-press",
    name: "Smith Machine Decline Bench Press",
    category: "Strength",
    muscle: "Chest · Triceps · Shoulders",
    ...illustration("smith-decline-bench-press"),
    description:
      "Press the guided bar above your chest while lying on a decline bench.",
    tip: "Set the safety stops and ask a trainer to check your bench and bar position.",
  },
  {
    id: "smith-incline-bench-press",
    name: "Smith Machine Incline Bench Press",
    category: "Strength",
    muscle: "Chest · Triceps · Shoulders",
    ...illustration("smith-incline-bench-press"),
    description:
      "Press the guided bar above your chest while lying on an incline bench.",
    tip: "Set the safety stops and ask a trainer to check your bench and bar position.",
  },
  {
    id: "goblet-squat",
    name: "Goblet Squat",
    category: "Strength",
    muscle: "Quads · Glutes · Core",
    ...illustration("dumbbell-goblet-squat"),
    description: "Squat while holding a light dumbbell at your chest.",
    tip: "Learn the bodyweight movement first with a trainer. Use a pain-free depth.",
  },
  {
    id: "calf-raise",
    name: "Standing Calf Raise",
    category: "Strength",
    muscle: "Calves",
    ...illustration("standing-calf-raise"),
    description: "Rise onto the balls of your feet, then lower slowly.",
    tip: "Use support for balance if needed, move slowly, and avoid bouncing.",
  },
  {
    id: "barbell-front-squat",
    name: "Barbell Front Squat",
    category: "Strength",
    muscle: "Quads · Glutes · Core",
    ...illustration("barbell-front-squat"),
    description:
      "Squat with a barbell supported across the front of your shoulders.",
    tip: "Start light, use properly set safety supports, and ask a trainer to check your setup.",
  },
  {
    id: "barbell-hip-thrust",
    name: "Barbell Hip Thrust",
    category: "Strength",
    muscle: "Glutes · Hamstrings",
    ...illustration("barbell-hip-thrust"),
    description:
      "Raise your hips with your upper back supported on a bench and a barbell across your hips.",
    tip: "Start light, secure the bench, and avoid overextending your lower back.",
  },
  {
    id: "barbell-romanian-deadlift",
    name: "Barbell Romanian Deadlift",
    category: "Strength",
    muscle: "Hamstrings · Glutes · Back",
    ...illustration("barbell-romanian-deadlift"),
    description:
      "Hinge at your hips while lowering a barbell in front of your legs.",
    tip: "Start light, keep your back neutral, and ask a trainer to check your technique.",
  },
  {
    id: "barbell-squat",
    name: "Barbell Back Squat",
    category: "Strength",
    muscle: "Quads · Glutes · Core",
    ...illustration("barbell-squat"),
    description: "Squat with a barbell supported across your upper back.",
    tip: "Start light, use properly set safety supports, and ask a trainer to check your setup.",
  },
  {
    id: "dumbbell-bulgarian-split-squat",
    name: "Dumbbell Bulgarian Split Squat",
    category: "Strength",
    muscle: "Quads · Glutes",
    ...illustration("dumbbell-bulgarian-split-squat"),
    description:
      "Lower into a split squat with your rear foot supported on a bench.",
    tip: "Practice without weights first and use a stable support for balance if needed.",
  },
  {
    id: "dumbbell-walking-lunge",
    name: "Dumbbell Walking Lunge",
    category: "Strength",
    muscle: "Quads · Glutes",
    ...illustration("dumbbell-walking-lunge"),
    description:
      "Step forward into alternating lunges while holding dumbbells.",
    tip: "Practice without weights first and use a clear, level space.",
  },
  {
    id: "lever-lying-leg-curl",
    name: "Lying Leg Curl",
    category: "Strength",
    muscle: "Hamstrings",
    ...illustration("lever-lying-leg-curl"),
    description:
      "Bend your knees against a padded machine lever while lying face down.",
    tip: "Adjust the machine to fit and use a light, controlled movement.",
  },
  {
    id: "sled-45-degrees-wide-stance-leg-press",
    name: "45-Degree Wide-Stance Leg Press",
    category: "Strength",
    muscle: "Quads · Glutes",
    ...illustration("sled-45-degrees-wide-stance-leg-press", "jpg"),
    description: "Press a sled with your legs using a wider stance.",
    tip: "Start light, use the machine's safety stops, and ask a trainer to check your setup.",
  },
  {
    id: "plank",
    name: "Forearm Plank",
    category: "Strength",
    muscle: "Core · Shoulders",
    ...illustration("front-plank"),
    description:
      "Hold a straight body position supported on forearms and toes.",
    tip: "Keep breathing. Start with a short hold or place your knees on the floor.",
  },
  {
    id: "chest-stretch",
    name: "Standing Chest Stretch",
    category: "Mobility",
    muscle: "Chest · Shoulders",
    image: "./exercises/dynamic-chest-stretch.webp",
    combinedImage: true,
    description: "A gentle standing movement to open the chest.",
    tip: "Open your arms slowly through a comfortable range. Never force the movement or stretch into pain.",
  },
  {
    id: "hamstring-stretch",
    name: "Hamstring Stretch",
    category: "Mobility",
    muscle: "Hamstrings · Hips",
    image: photo("hamstring-stretch"),
    description: "A comfortable seated or standing back-of-leg stretch.",
    tip: "Keep your back long and stop at mild tension, not pain.",
  },
  {
    id: "hip-flexor",
    name: "Hip Flexor Stretch",
    category: "Mobility",
    muscle: "Hips · Legs",
    image: photo("hip-flexor"),
    description: "A supported split-stance stretch for the front of the hip.",
    tip: "Keep your torso upright and gently tuck your pelvis.",
  },
  {
    id: "shoulder-roll",
    name: "Shoulder Rolls",
    category: "Mobility",
    muscle: "Shoulders · Upper back",
    image: photo("shoulder-roll"),
    description: "Slow, relaxed circles to mobilize your shoulders.",
    tip: "Use a small, comfortable range and keep your neck relaxed.",
  },
  {
    id: "cat-cow",
    name: "Cat–Cow Stretch",
    category: "Mobility",
    muscle: "Spine · Core",
    image: photo("cat-cow"),
    description:
      "Gently alternate rounding and extending your back on all fours.",
    tip: "Move with your breath without forcing your back into an extreme position.",
  },
];

export const muscleGroups = {
  Chest: ["Chest"],
  Back: ["Back", "Upper back", "Spine"],
  Biceps: ["Biceps"],
  Triceps: ["Triceps"],
  Shoulders: ["Shoulders"],
  Legs: [
    "Legs",
    "Glutes",
    "Quads",
    "Quadriceps",
    "Hamstrings",
    "Calves",
    "Hips",
  ],
  Core: ["Core"],
  "Full body": ["Full body"],
} as const;
export type MuscleGroup = keyof typeof muscleGroups;

export function targetsMuscleGroup(
  exercise: Exercise,
  group: MuscleGroup,
): boolean {
  const muscles = exercise.muscle.split(" · ");
  return muscleGroups[group].some((muscle) => muscles.includes(muscle));
}

export function workoutFocus(entries: { exerciseId: string }[]): string {
  const movements = entries.map((entry) =>
    exercises.find((exercise) => exercise.id === entry.exerciseId),
  );
  const groups = new Set<MuscleGroup>();
  for (const exercise of movements) {
    if (!exercise || exercise.category !== "Strength") continue;
    const primary = exercise.muscle.split(" · ")[0]!;
    const group = (Object.keys(muscleGroups) as MuscleGroup[]).find((group) =>
      muscleGroups[group].some((muscle) => muscle === primary),
    );
    if (group) groups.add(group);
  }
  if (groups.size) {
    return (Object.keys(muscleGroups) as MuscleGroup[])
      .filter((group) => groups.has(group))
      .join(" / ");
  }
  return (
    [
      ...new Set(
        movements.flatMap((exercise) => (exercise ? [exercise.category] : [])),
      ),
    ].join(" / ") || "Workout"
  );
}

export type WorkoutEntry = {
  exerciseId: string;
  minutes: number;
  sets: number;
  reps: number;
  weight: number;
  steps?: number;
  start?: string;
  end?: string;
  liveId?: string;
};
export type Workout = {
  id: string;
  date: string;
  title: string;
  start: string;
  end: string;
  notes: string;
  entries: WorkoutEntry[];
  coachingStage?: Stage;
  feedback?: WorkoutFeedback;
};

function hasDefaultWorkoutTitle(workout: Workout): boolean {
  if (workout.title === "My daily workout") return true;
  const datedTitle = /^Workout\s*[-\u2013\u2014]\s*(\d{1,2})\s+([a-z]+)$/i.exec(
    workout.title,
  );
  const date = parseDate(workout.date);
  return (
    datedTitle !== null &&
    Number(datedTitle[1]) === date.getDate() &&
    datedTitle[2]!.toLowerCase() ===
      date.toLocaleDateString("en-US", { month: "long" }).toLowerCase()
  );
}

export function normalizeWorkoutTitle(workout: Workout): Workout {
  return hasDefaultWorkoutTitle(workout)
    ? { ...workout, title: workoutFocus(workout.entries) }
    : workout;
}

export function mergeDailyWorkouts(workouts: Workout[]): Workout[] {
  const byDate = new Map<string, Workout[]>();
  for (const workout of workouts) {
    const day = byDate.get(workout.date) ?? [];
    day.push(workout);
    byDate.set(workout.date, day);
  }
  return [...byDate.values()].map((day) => {
    if (day.length === 1) {
      const workout = day[0]!;
      return normalizeWorkoutTitle(workout);
    }
    const ordered = [...day].sort(
      (a, b) => a.start.localeCompare(b.start) || a.id.localeCompare(b.id),
    );
    const seen = new Set<string>();
    const entries = ordered
      .flatMap((workout) =>
        workout.entries.map((entry) => ({
          entry,
          start: entry.start ?? workout.start,
        })),
      )
      .sort((a, b) => a.start.localeCompare(b.start))
      .map(({ entry }) => entry)
      .filter((entry) => {
        if (!entry.liveId) return true;
        const key = JSON.stringify([
          entry.liveId,
          entry.exerciseId,
          entry.minutes,
          entry.sets,
          entry.reps,
          entry.weight,
          entry.steps,
          entry.start,
          entry.end,
        ]);
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    const feedbacks = ordered.flatMap((workout) =>
      workout.feedback ? [workout.feedback] : [],
    );
    const recoveryOrder = { ready: 0, sore: 1, pain: 2, unwell: 3 };
    const feedback: WorkoutFeedback | undefined = feedbacks.length
      ? {
          effort: Math.max(...feedbacks.map((item) => item.effort)),
          technique: feedbacks.some((item) => item.technique === "learning")
            ? "learning"
            : "confident",
          recovery: feedbacks.reduce((worst, item) =>
            recoveryOrder[item.recovery] > recoveryOrder[worst.recovery]
              ? item
              : worst,
          ).recovery,
        }
      : undefined;
    const coachingStage = ordered
      .flatMap((workout) =>
        workout.coachingStage ? [workout.coachingStage] : [],
      )
      .sort((a, b) => stages.indexOf(a) - stages.indexOf(b))[0];
    const sourceNotes = [
      ...new Set(
        ordered.map((workout) => workout.notes).filter((note) => note.trim()),
      ),
    ];
    const originalNotes = sourceNotes.join("\n\n");
    const notes = ordered.flatMap((workout) => {
      const details: string[] = [];
      const nameNote = `Original session name (${workout.start}–${workout.end}): ${workout.title}`;
      if (
        !hasDefaultWorkoutTitle(workout) &&
        workout.title !== workoutFocus(workout.entries) &&
        !originalNotes.includes(nameNote)
      )
        details.push(nameNote);
      if (
        workout.feedback &&
        JSON.stringify(workout.feedback) !== JSON.stringify(feedback)
      ) {
        const feedbackNote = `Original feedback (${workout.start}–${workout.end}): ${JSON.stringify(workout.feedback)}`;
        if (!originalNotes.includes(feedbackNote)) details.push(feedbackNote);
      }
      if (workout.coachingStage && workout.coachingStage !== coachingStage) {
        const stageNote = `Original coaching stage (${workout.start}–${workout.end}): ${workout.coachingStage}`;
        if (!originalNotes.includes(stageNote)) details.push(stageNote);
      }
      return details.filter((note) => note.trim());
    });
    return {
      ...ordered[0]!,
      title: workoutFocus(entries),
      start: ordered[0]!.start,
      end: ordered
        .map((workout) => workout.end)
        .sort()
        .pop()!,
      entries,
      notes: [
        ...sourceNotes.filter(
          (note) =>
            !sourceNotes.some(
              (other) => other !== note && other.includes(note),
            ),
        ),
        ...new Set(notes),
      ].join("\n\n"),
      ...(feedback ? { feedback } : {}),
      ...(coachingStage ? { coachingStage } : {}),
    };
  });
}

export const stages = [
  "foundation",
  "beginner",
  "intermediate",
  "advanced",
  "specialization",
] as const;
export type Stage = (typeof stages)[number];
export const trainingGoals = [
  "Build strength and muscle",
  "Lose fat while building strength",
  "Improve general fitness and consistency",
  "Improve endurance",
] as const;
export const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;
export type WorkoutFeedback = {
  effort: number;
  technique: "learning" | "confident";
  recovery: "ready" | "sore" | "pain" | "unwell";
};
export type CoachProfile = {
  goal: (typeof trainingGoals)[number];
  days: number[];
  sessionMinutes: number;
  experience: "new" | "returning" | "experienced";
  challenge: "steady" | "challenging";
  diabetes: boolean;
  needsReview: boolean;
  restrictions: string;
  stage: Stage;
  stageStartedOn: string;
};
export const contexts = [
  "Fasting",
  "Before breakfast",
  "After breakfast",
  "Post gym",
  "Before lunch",
  "After lunch",
  "Before dinner",
  "After dinner",
  "Bedtime",
  "Other",
] as const;
export type HealthEntry = {
  id: string;
  date: string;
  time: string;
  kind: "weight" | "glucose";
  value: number;
  context: string;
  notes: string;
};
export type AppData = {
  version: 1;
  workouts: Workout[];
  health: HealthEntry[];
  coach?: CoachProfile;
};
export const storageKey = "form-journal-v1";
export function initialData(): AppData {
  return {
    version: 1,
    health: [],
    workouts: [
      {
        id: "first-session",
        date: "2026-12-07",
        title: "The first of many",
        start: "08:00",
        end: "09:05",
        notes: "My first day at the gym!",
        entries: [
          { exerciseId: "cycle", minutes: 10, sets: 0, reps: 0, weight: 0 },
          { exerciseId: "air-cycle", minutes: 10, sets: 0, reps: 0, weight: 0 },
          { exerciseId: "rowing", minutes: 3, sets: 0, reps: 0, weight: 0 },
          { exerciseId: "elliptical", minutes: 5, sets: 0, reps: 0, weight: 0 },
        ],
      },
    ],
  };
}
export function localDate(date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
export function parseDate(date: string): Date {
  return new Date(`${date}T12:00:00`);
}
export function validDate(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(parseDate(value).getTime()) &&
    localDate(parseDate(value)) === value
  );
}
export function elapsed(start: string, end: string): number {
  const toMinutes = (s: string) =>
    Number(s.slice(0, 2)) * 60 + Number(s.slice(3));
  return toMinutes(end) - toMinutes(start);
}
export function activeMinutes(workout: Workout): number {
  return workout.entries.reduce((sum, entry) => sum + entry.minutes, 0);
}
export function weekDates(date: string): string[] {
  const day = parseDate(date);
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => {
    const result = new Date(day);
    result.setDate(day.getDate() + index);
    return localDate(result);
  });
}
const suggestionFocuses: Array<{
  id: string;
  label: string;
  primaryGroup: MuscleGroup;
  groups: MuscleGroup[];
  items: Array<{ exerciseId: string; guidance: string }>;
}> = [
  {
    id: "back-biceps",
    label: "Back & Biceps",
    primaryGroup: "Back",
    groups: ["Back", "Biceps"],
    items: [
      {
        exerciseId: "lat-pulldown",
        guidance: "Back · Biceps · 3 sets of 12, controlled pull",
      },
      {
        exerciseId: "seated-row",
        guidance: "Back · Biceps · 3 sets of 15, neutral spine",
      },
      {
        exerciseId: "dumbbell-hammer-curl",
        guidance: "Biceps · 3 sets of 15, steady elbows",
      },
      {
        exerciseId: "cycle",
        guidance:
          "Optional cardio · 10–15 min easy pace, light resistance; skip if tired",
      },
    ],
  },
  {
    id: "shoulders-arms",
    label: "Shoulders & Arms",
    primaryGroup: "Shoulders",
    groups: ["Shoulders"],
    items: [
      {
        exerciseId: "shoulder-press",
        guidance: "Shoulders · Triceps · 3 sets of 12, light load",
      },
      {
        exerciseId: "lateral-raise",
        guidance: "Shoulders · 3 sets of 12–15, controlled raise",
      },
      {
        exerciseId: "ez-barbell-preacher-curl",
        guidance: "Biceps · 3 sets of 15, controlled lower",
      },
      {
        exerciseId: "cycle",
        guidance:
          "Optional cardio · 10–15 min easy pace, light resistance; skip if tired",
      },
    ],
  },
  {
    id: "legs-core",
    label: "Legs & Core",
    primaryGroup: "Legs",
    groups: ["Legs"],
    items: [
      {
        exerciseId: "goblet-squat",
        guidance: "Quads · Glutes · 3 sets of 12–15, pain-free depth",
      },
      {
        exerciseId: "sled-45-degrees-wide-stance-leg-press",
        guidance: "Quads · Glutes · 3 sets of 10–12, controlled",
      },
      {
        exerciseId: "hamstring-stretch",
        guidance: "Hamstrings · Gentle mobility after legs",
      },
      {
        exerciseId: "walking",
        guidance:
          "Optional cardio · 5–10 min easy, flat walk if comfortable; otherwise rest",
      },
    ],
  },
  {
    id: "chest-triceps",
    label: "Chest & Triceps",
    primaryGroup: "Chest",
    groups: ["Chest", "Triceps"],
    items: [
      {
        exerciseId: "dumbbell-incline-bench-press",
        guidance: "Chest · Triceps · 3 sets of 12–15",
      },
      {
        exerciseId: "cable-seated-chest-fly",
        guidance: "Chest · 2–3 sets of 15–20, smooth control",
      },
      {
        exerciseId: "triceps-pushdown",
        guidance: "Triceps · 3 sets of 15, elbows tucked",
      },
      {
        exerciseId: "cycle",
        guidance:
          "Optional cardio · 10–15 min easy pace, light resistance; skip if tired",
      },
    ],
  },
];

export type SuggestionOption = {
  id: string;
  label: string;
  primaryGroup: MuscleGroup;
  recommended: boolean;
  trainedOnLastDay: boolean;
  items: Array<{ exerciseId: string; guidance: string }>;
};

export function suggestedPlan(workouts: Workout[], date: string) {
  const alreadyTrained = workouts.some((w) => w.date === date);
  const suggestionDate = parseDate(date);
  if (alreadyTrained) suggestionDate.setDate(suggestionDate.getDate() + 1);
  const suggestionDateStr = localDate(suggestionDate);

  const strengthWorkouts = workouts
    .filter((w) => {
      if (w.date >= suggestionDateStr) return false;
      return w.entries.some((e) => {
        const ex = exercises.find((x) => x.id === e.exerciseId);
        return ex?.category === "Strength";
      });
    })
    .sort((a, b) => `${b.date}${b.start}`.localeCompare(`${a.date}${a.start}`));

  if (!strengthWorkouts.length) {
    return {
      completed: alreadyTrained,
      date: suggestionDateStr,
      title: alreadyTrained
        ? "Workout logged. Recovery comes first."
        : "Keep it light. Build the habit.",
      subtitle: alreadyTrained
        ? "No additional workout needed today. These optional ideas are for tomorrow."
        : "Optional beginner-friendly ideas, not a required workout.",
      items: [
        { exerciseId: "cycle", guidance: "Easy pace, light resistance" },
        {
          exerciseId: "walking",
          guidance: "Comfortable pace, indoors or outdoors",
        },
        {
          exerciseId: "hip-flexor",
          guidance: "Gentle mobility, without forcing a stretch",
        },
      ],
      options: [] as SuggestionOption[],
    };
  }

  const lastWorkout = strengthWorkouts[0]!;
  const lastStrengthGroups = new Set<MuscleGroup>();
  const lastTrainedDateByGroup = new Map<MuscleGroup, string>();
  const recentFrom = parseDate(suggestionDateStr);
  recentFrom.setDate(recentFrom.getDate() - 7);
  const recentDaysByGroup = new Map<MuscleGroup, Set<string>>();

  for (const w of strengthWorkouts) {
    for (const e of w.entries) {
      const ex = exercises.find((x) => x.id === e.exerciseId);
      if (!ex || ex.category !== "Strength") continue;
      for (const group of Object.keys(muscleGroups) as MuscleGroup[]) {
        if (targetsMuscleGroup(ex, group)) {
          if (w.date === lastWorkout.date) lastStrengthGroups.add(group);
          const prev = lastTrainedDateByGroup.get(group);
          if (!prev || w.date > prev) lastTrainedDateByGroup.set(group, w.date);
          if (w.date >= localDate(recentFrom)) {
            const days = recentDaysByGroup.get(group) ?? new Set<string>();
            days.add(w.date);
            recentDaysByGroup.set(group, days);
          }
        }
      }
    }
  }

  const scored = suggestionFocuses.map((focus, index) => {
    const trainedOnLastDay = focus.groups.some((g) =>
      lastStrengthGroups.has(g),
    );
    const mostRecentForFocus = focus.groups
      .map((g) => lastTrainedDateByGroup.get(g) ?? "")
      .sort()
      .pop()!;
    const recentDays = new Set(
      focus.groups.flatMap((group) => [
        ...(recentDaysByGroup.get(group) ?? []),
      ]),
    ).size;
    return { focus, trainedOnLastDay, mostRecentForFocus, recentDays, index };
  });

  scored.sort((a, b) => {
    if (a.trainedOnLastDay !== b.trainedOnLastDay) {
      return a.trainedOnLastDay ? 1 : -1;
    }
    if (a.recentDays !== b.recentDays) return a.recentDays - b.recentDays;
    if (a.mostRecentForFocus !== b.mostRecentForFocus) {
      return a.mostRecentForFocus.localeCompare(b.mostRecentForFocus);
    }
    return a.index - b.index;
  });

  const chosen = scored[0]!.focus;
  const lastGroupsLabel = (
    ["Chest", "Back", "Biceps", "Triceps", "Shoulders", "Legs"] as MuscleGroup[]
  ).filter((g) => lastStrengthGroups.has(g));
  const lastSummary = lastGroupsLabel.length
    ? `${lastGroupsLabel.join(" & ")} on ${lastWorkout.date}`
    : lastWorkout.title;

  const options: SuggestionOption[] = scored.map((entry, idx) => ({
    id: entry.focus.id,
    label: entry.focus.label,
    primaryGroup: entry.focus.primaryGroup,
    recommended: idx === 0,
    trainedOnLastDay: entry.trainedOnLastDay,
    items: entry.focus.items,
  }));

  return {
    completed: alreadyTrained,
    date: suggestionDateStr,
    title: alreadyTrained
      ? `Workout logged. Recovery comes first · Next focus: ${chosen.label}`
      : `Suggested focus: ${chosen.label}`,
    subtitle: alreadyTrained
      ? `No additional workout needed today. Based on the past week and your last session (${lastSummary}), here are optional ideas for tomorrow. Cardio is easy and optional.`
      : `Based on the past week and your last workout (${lastSummary}), the strength focus targets well-rested muscles. Cardio is optional; keep it easy or skip it if tired.`,
    items: chosen.items,
    options,
  };
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function text(value: unknown): value is string {
  return typeof value === "string" && value.length <= 10000;
}
function number(value: unknown, min: number, max: number): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= min &&
    value <= max
  );
}
function time(value: unknown): value is string {
  return typeof value === "string" && /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
}
export function validateData(value: unknown): AppData {
  const invalid = () => {
    throw new Error(
      "This backup is not a valid Form journal. No data has been changed.",
    );
  };
  if (
    !record(value) ||
    value.version !== 1 ||
    !Array.isArray(value.workouts) ||
    !Array.isArray(value.health)
  )
    return invalid();
  if (value.coach !== undefined) {
    const c = value.coach;
    if (
      !record(c) ||
      !trainingGoals.some((goal) => goal === c.goal) ||
      !Array.isArray(c.days) ||
      !c.days.length ||
      c.days.length > 7 ||
      c.days.some((day) => !number(day, 0, 6) || !Number.isInteger(day)) ||
      new Set(c.days).size !== c.days.length ||
      !number(c.sessionMinutes, 30, 120) ||
      !Number.isInteger(c.sessionMinutes) ||
      !["new", "returning", "experienced"].some(
        (value) => value === c.experience,
      ) ||
      !["steady", "challenging"].some((value) => value === c.challenge) ||
      typeof c.diabetes !== "boolean" ||
      typeof c.needsReview !== "boolean" ||
      !text(c.restrictions) ||
      !stages.some((stage) => stage === c.stage) ||
      !validDate(c.stageStartedOn)
    )
      return invalid();
  }
  const ids = new Set<string>();
  for (const w of value.workouts) {
    if (
      !record(w) ||
      !text(w.id) ||
      !w.id ||
      ids.has(w.id) ||
      !validDate(w.date) ||
      !text(w.title) ||
      !w.title.trim() ||
      !text(w.notes) ||
      !time(w.start) ||
      !time(w.end) ||
      elapsed(w.start, w.end) <= 0 ||
      !Array.isArray(w.entries) ||
      !w.entries.length
    )
      return invalid();
    ids.add(w.id);
    if (
      w.coachingStage !== undefined &&
      !stages.some((stage) => stage === w.coachingStage)
    )
      return invalid();
    if (w.feedback !== undefined) {
      const feedback = w.feedback;
      if (
        !record(feedback) ||
        !number(feedback.effort, 1, 10) ||
        !Number.isInteger(feedback.effort) ||
        !["learning", "confident"].some(
          (value) => value === feedback.technique,
        ) ||
        !["ready", "sore", "pain", "unwell"].some(
          (value) => value === feedback.recovery,
        )
      )
        return invalid();
    }
    for (const e of w.entries) {
      if (
        !record(e) ||
        !exercises.some((x) => x.id === e.exerciseId) ||
        !number(e.minutes, 0, 1440) ||
        !number(e.sets, 0, 100) ||
        !Number.isInteger(e.sets) ||
        !number(e.reps, 0, 1000) ||
        !Number.isInteger(e.reps) ||
        !number(e.weight, 0, 1000) ||
        (e.steps !== undefined &&
          (!number(e.steps, 0, 1000000) || !Number.isInteger(e.steps))) ||
        ((e.start !== undefined || e.end !== undefined) &&
          (!time(e.start) ||
            !time(e.end) ||
            e.start < w.start ||
            e.end > w.end ||
            e.end < e.start)) ||
        (e.liveId !== undefined && (!text(e.liveId) || !e.liveId)) ||
        !(
          e.minutes > 0 ||
          (e.sets > 0 && e.reps > 0) ||
          (typeof e.steps === "number" && e.steps > 0)
        ) ||
        e.sets > 0 !== e.reps > 0
      )
        return invalid();
    }
    if (
      w.entries.reduce((sum: number, e: WorkoutEntry) => sum + e.minutes, 0) >
      elapsed(w.start, w.end)
    )
      return invalid();
  }
  for (const h of value.health) {
    if (
      !record(h) ||
      !text(h.id) ||
      !h.id ||
      ids.has(h.id) ||
      !validDate(h.date) ||
      !time(h.time) ||
      !["weight", "glucose"].includes(String(h.kind)) ||
      !number(h.value, 0.1, h.kind === "weight" ? 1000 : 2000) ||
      !text(h.context) ||
      !text(h.notes)
    )
      return invalid();
    ids.add(h.id);
  }
  return value as AppData;
}

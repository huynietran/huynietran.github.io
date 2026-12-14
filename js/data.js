/* =====================================================================
   YOUR CONTENT LIVES HERE.
   Everything on the site is generated from this one object, so you
   should never need to touch app.js to update your portfolio.
   ===================================================================== */
window.TRAINER = {
  /* ---------- Title card (landing page) ---------- */
  titleTop: "Tran Huynh's",
  titleMain: "Portfolio",
  titleSub: "Electrical Engineering",
  partnerSeed: "Ohm",              // any word; each one generates a different glowing partner creature

  /* ---------- Continue screen ---------- */
  name: "TRAN",                      // short "trainer name" shown in blue
  fullName: "Tran Huynh",
  school: "Texas A&M University",    // shown where the in-game location would be
  major: "Electrical Engineering",
  classOf: 2029,
  location: "Houston & College Station, TX",
  idNo: "04271",                     // any 5 digits, shown on the Trainer Card
  adventureStarted: "2025-08-01",    // shown on the Trainer Card; change to any date that means something to you

  // Colours for your pixel avatar (cap / jacket)
  avatar: { cap: "#8a1c2c", jacket: "#3a6fd8", hair: "#2a1c14" },

  // Professional photo for the Trainer Card. Put the file next to index.html
  // (e.g. in an img folder) and write its path here, like "img/headshot.jpg".
  // A portrait (taller than wide) photo fits best. Leave "" to show the pixel avatar.
  photo: "img/portfolio_image.jpg",

  /* ---------- Contact (Mystery Gift + Trainer Card) ---------- */
  links: {
    email: "tranhuynh7777777@gmail.com",
    github: "https://github.com/huynietran",
    linkedin: "https://www.linkedin.com/in/tran-huynh-949003333",
    resume: ""   // e.g. "resume.pdf" placed next to index.html; used by SAVE
  },

  /* ---------- TRAINER (About me) ---------- */
  about: [
    "Howdy! I'm Tran, an Honors Electrical Engineering student at Texas A&M University.",
    "I love working where hardware meets software: robotics, embedded systems and AI tools.",
    "Outside of my major, I have a great passion for the arts, from traditional art to designing digital assets for my organizations.",
    "Feel free to reach out!"
  ],
  // Fun facts on the Trainer page. Fill in each value; empty ones show "???".
  // Add, remove or rename rows freely.
  // say: what the dialogue box says when that fact is clicked.
  //   Each "..." in the list is one line; the visitor clicks (or presses Enter) for the next one.
  //   Write one line or several. Leave it empty [] to just show "Favorite food: bun bo hue".
  //   Example: say: ["Bun bo hue is my go-to comfort food!", "Extra lime, always."]
  funFacts: [
    { label: "Favorite artist", value: "Beabadoobee",
      say: ["My favorite album from her is Beatopia! I had the absolute pleasure of going to her concert in 2024, and it's genuinely in my top 5 experiences of all time..."] },
    { label: "Favorite food", value: "bun bo hue",
      say: ["As a Viet bun bo hue is better than pho by a million miles."] },
    { label: "Favorite show", value: "Naruto",
      say: ["Naruto unironically changed my life and he's genuinely my role model, please watch it."] },
    { label: "Favorite game", value: "Pokemon Legends: Arceus",
      say: ["Gen 4 is so peak."] },
    { label: "Favorite Pokémon", value: "Fuecoco",
      say: ["I adore stupid looking Pokémon, very close seconds include Goomy and Rowlet."] },
    { label: "Hobby", value: "drawing",
      say: ["I've always loved art growing up, and even though I don't have time for it nowadays, I try to surround myself with it!"] }
  ],
  // Achievements / awards — shown as badges (up to 8).
  // shape: star | shield | diamond | hex | circle | drop | bolt | leaf
  badges: [
    { name: "Gates Scholar", desc: "The Gates Scholarship: 1 of 750 recipients chosen from 48,000+ applicants for a full-ride scholarship to any chosen college.", shape: "star", color: "#f8c030" },
    { name: "Engineering Honors", desc: "Texas A&M Engineering Honors student.", shape: "shield", color: "#c83850" },
    { name: "GPA 3.76", desc: "3.76 / 4.00 GPA in Electrical Engineering.", shape: "diamond", color: "#58a8f8" },
    { name: "HowdyHack", desc: "Built STAR, a two-microcontroller sea-turtle rescue game, at HowdyHack 2026.", shape: "bolt", color: "#f06030" },
    { name: "Innovation Expo", desc: "Presented the HumansRUS prototype and poster at the Aggies Create Innovation Expo.", shape: "hex", color: "#b070e8" },
    { name: "TGSSI", desc: "150+ hours of service mentoring prospective Gates scholars as a squad leader.", shape: "leaf", color: "#58c878" }
  ],

  /* ---------- POKéMON (Experience) — up to 6 is most authentic ---------- */
  // level = shown as "Lv." (here: months in the role). current: true shows a NOW tag.
  // types = tech / skills used, shown as coloured type badges.
  // moves = key accomplishments (up to 4 is most authentic).
  experience: [
    {
      company: "SpaceCRAFT VR", role: "Undergraduate Student Researcher", start: "Sep 2026", end: "Present",
      location: "College Station, TX", level: 4, current: true,
      types: ["ROS 2", "C++", "Python"],
      memo: "Develops and simulates surface robotics for space: robotic arms and rovers, in C++, Python, ROS 2 and Linux.",
      moves: [
        { name: "Teleop System", type: "ROS 2", desc: "Built keyboard and gamepad teleoperation: a custom node maps /joy input to rover drive velocity and arm Cartesian jogs via Jacobian-based inverse kinematics." },
        { name: "Joystick Sim", type: "Python", desc: "Designed an on-screen joystick simulator for hardware-free testing, and refactored the jogging kinematics into a shared module used by both control paths." },
        { name: "Rover URDF", type: "URDF", desc: "Modeled a 4-wheel differential-drive rover with a mounted arm plus a kinematic sim node, and debugged TF/joint-state issues in real-time RViz." },
        { name: "Command Bridge", type: "C++", desc: "Closed the loop with arm_command_bridge, turning joint states into JointTrajectory commands for ros2_control, and added a scripted scoop/dig action for the team demo." }
      ]
    },
    {
      company: "Aggies Create", role: "HumansRUS Team & Product Lead", start: "Sep 2026", end: "Present",
      location: "College Station, TX", level: 4, current: true,
      types: ["Python", "FastAPI", "PyTorch"],
      memo: "Leads a 4-person team building AI-image detection software for a Texas A&M Cybersecurity faculty client.",
      moves: [
        { name: "Innovation Expo", type: "Leadership", desc: "Presented the prototype and poster at the Aggies Create Innovation Expo." },
        { name: "Detector API", type: "FastAPI", desc: "Built the web app on a FastAPI REST API returning a 0–1 AI-likelihood score, verdict, per-region scores and a stamped download; shipped as a one-command launcher." },
        { name: "CLIP Detector", type: "PyTorch", desc: "Integrated the team's CLIP ViT-L/14 detector (0.975 AUC; catches 74% of unseen-generator images at 1% false positives, up from 12%) behind a swappable checkpoint interface." },
        { name: "Provenance Check", type: "Python", desc: "Built a C2PA/EXIF/PNG provenance check that runs before inference, and hardened uploads against corrupt and forged files, verified with automated smoke tests." }
      ]
    },
    {
      company: "Aggies Create", role: "Media Manager", start: "Apr 2026", end: "Present",
      location: "College Station, TX", level: 9, current: true,
      types: ["Canva", "Marketing"],
      memo: "Runs outreach for Texas A&M's student innovation organization.",
      moves: [
        { name: "Outreach", type: "Marketing", desc: "Manages social media, content marketing and promotion reaching 10,000+ accounts." }
      ]
    },
    {
      company: "TAMU Computing Society", role: "Creative Officer", start: "May 2026", end: "Present",
      location: "College Station, TX", level: 8, current: true,
      types: ["Figma", "Canva"],
      memo: "Designs the society's digital identity.",
      moves: [
        { name: "Creative Design", type: "Figma", desc: "Designs custom digital assets, UI components, website interfaces and media outreach in Figma and Canva." }
      ]
    },
    {
      company: "Aggies Create", role: "Visualization Team Member", start: "Jan 2026", end: "May 2026",
      location: "College Station, TX", level: 5, current: false,
      types: ["Figma", "UI Design"],
      memo: "Worked with multidisciplinary startup teams on their product design.",
      moves: [
        { name: "Startup Design", type: "Figma", desc: "Designed websites, user interfaces, branding and technical deliverables for 5+ startup projects." }
      ]
    }
  ],

  /* ---------- POKéDEX (Projects) ---------- */
  // category = "The ___ Project". A status containing "Shipped" or "Completed" counts as owned.
  // image (optional) = path or URL to a screenshot; otherwise a pixel sprite is generated.
  projects: [
    {
      name: "STAR", category: "Embedded", year: 2026, status: "Completed at HowdyHack",
      types: ["C++", "Arduino"],
      desc: "Sea Turtle Advocacy & Rescue: a two-microcontroller pet game. A handheld with an I2C OLED, buttons and speaker talks to a sensor station (turbidity, temperature, humidity, light). The firmware fits in the Arduino Uno's 2 KB of RAM, with temperature-based hatching, a non-blocking event loop and a streaming serial parser.",
      github: "https://github.com/huynietran/STAR", demo: ""
    },
    {
      name: "HumansRUS", category: "AI Detection", year: 2026, status: "In progress",
      types: ["FastAPI", "PyTorch"],
      desc: "A web app that scores how likely an image is AI-generated, with per-region scores, a provenance check (C2PA/EXIF/PNG) and a stamped download. Its CLIP ViT-L/14 detector reaches 0.975 AUC.",
      github: "https://github.com/huynietran/ai-image-detector", demo: ""
    },
    {
      name: "Rover Teleop", category: "Robotics", year: 2026, status: "In progress",
      types: ["ROS 2", "C++"],
      desc: "Keyboard and gamepad control for a simulated space rover and robotic arm, with inverse-kinematics jogging, an on-screen joystick simulator and a bridge to ros2_control. Built at SpaceCRAFT VR.",
      github: "", demo: ""
    }
  ],

  /* ---------- BAG (Skills) ---------- */
  // level 1–5. icon (optional): disc | potion | gear | key | medal | berry | chip | scroll
  pockets: [
    { name: "Languages", icon: "disc", items: [
      { name: "Python", level: 4, desc: "Robotics nodes, the HumansRUS API and ML work." },
      { name: "C++", level: 4, desc: "ROS 2 nodes and Arduino firmware." },
      { name: "C", level: 3, desc: "Embedded firmware on tight memory budgets." },
      { name: "Java", level: 3, desc: "Object-oriented programming." },
      { name: "Verilog", level: 2, desc: "Digital design for FPGAs." }
    ]},
    { name: "Hardware", icon: "chip", items: [
      { name: "Arduino", level: 4, desc: "Two-board systems with displays, sensors and speakers (STAR)." },
      { name: "I2C / UART", level: 3, desc: "OLED displays over I2C and live serial sensor streams." },
      { name: "FPGA (Vivado)", level: 2, desc: "Synthesizing Verilog designs in Vivado." },
      { name: "Circuit design", level: 3, desc: "Analog and digital circuits, sensor calibration and hardware debugging." }
    ]},
    { name: "Frameworks", icon: "potion", items: [
      { name: "ROS 2", level: 4, desc: "Teleoperation, URDF models, RViz and TF2 at SpaceCRAFT VR." },
      { name: "PyTorch", level: 3, desc: "Integrating a CLIP ViT-L/14 image detector." },
      { name: "FastAPI", level: 4, desc: "The HumansRUS REST API." },
      { name: "OpenCV", level: 3, desc: "Image processing." },
      { name: "NumPy / Pandas", level: 3, desc: "Data wrangling and analysis." },
      { name: "Gradio / HF", level: 3, desc: "Model demos with Gradio and Hugging Face." }
    ]},
    { name: "Tools", icon: "gear", items: [
      { name: "Git / GitHub", level: 4, desc: "Version control and team collaboration." },
      { name: "Linux", level: 4, desc: "Daily environment for ROS 2 development." },
      { name: "VS Code", level: 4, desc: "Main editor." },
      { name: "Figma", level: 4, desc: "UI, websites and branding for 5+ startup projects." },
      { name: "Office", level: 4, desc: "Excel, Word and Outlook." }
    ]},
    { name: "Key Items", icon: "key", items: [
      { name: "Leadership", level: 4, desc: "Lead the 4-person HumansRUS team." },
      { name: "Mentoring", level: 4, desc: "150+ hours as a Gates Scholarship squad leader." },
      { name: "Outreach", level: 4, desc: "Social media and content reaching 10,000+ accounts." }
    ]}
  ]
};

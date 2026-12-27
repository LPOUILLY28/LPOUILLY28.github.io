// All of the site's words live here. Edit this file to change a project.
// A block in `details` can hold: h (heading), p (paragraphs), list (points), media (names in /media), wide.

const PDF = 'PDF/';

export const projects = [
{
  id: 'les-companions', group: 'Robotics', title: 'Teaching a robot to plaster walls',
  org: 'Les Companions, robotics R&D internship', when: 'June to August 2025, Marcq-en-Barœul',
  lead: 'Les Companions builds robots that automate construction work. I took an untested plastering end-effector, debugged it, redesigned the parts that wore out, and got it running in a UR5 robot cell.',
  facts: [['UR5', 'robot cell the prototype now runs in'], ['3 months', 'from untested prototype to full operation']],
  cover: 'lc-machine',
  details: [
    { h: 'What I was asked to do', p: ['My mission was to debug, refine and validate an untested prototype so that it could operate inside a robotic cell. That meant iterative testing, CAD redesign for durability, and measurement protocols to find the ranges in which the system works best.'],
      media: [['lc-machine', 'Robotic automation system'], ['lc-parts', 'Prototype development and iteration']] },
    { h: 'What I contributed', list: ['Tested and optimised a robotic plastering end-effector', 'Redesigned components in CAD for durability and tighter technical specifications', 'Set up measurement protocols that define the operating ranges', 'Integrated the prototype into a robotic cell built around a UR5'] },
    { h: 'What I took from it', p: ['Working in a startup taught me to adapt quickly, to communicate with people from other disciplines, and to feed a company’s R&D roadmap. It also confirmed that robotics and automation are what I want to do.'] },
    { h: 'Confidentiality', p: ['This work is covered by a non-disclosure agreement. Technical specifications, methods and results are not shown here, and the wall in the 3D scene is only an illustration.'] } ]
},
{
  id: 'so-101', group: 'Robotics', title: 'A robot arm that learns by watching',
  org: 'SO-101 leader and follower arms', when: 'Since September 2025', drive: true,
  lead: 'I built this pair for imitation learning. You move the leader, the follower copies it, and every joint is recorded as training data for a neural network.',
  facts: [['6 axes', 'assembled, wired and calibrated'], ['2 arms', 'one to lead, one to follow']],
  cover: 'lr-arm',
  details: [
    { h: 'Why two arms', p: ['The SO-101 is a low-cost, open-source arm made for AI research. A person moves the leader by hand, the follower reproduces the movement, and the recordings become training data. The robot then learns the task from those examples.'],
      media: [['lr-arm', 'The leader and follower arms I assembled']] },
    { h: 'Building them', p: ['I did the full electromechanical integration, turning printed parts and calibrated actuators into one kinematic chain.'],
      list: ['Assembled the pitch, roll and gripper mechanisms, with bearings to keep friction to a minimum', 'Routed servo cables through the hollow parts so nothing binds over the full range of motion', 'Checked that the motors can be back-driven smoothly by hand, which teleoperation depends on'] },
    { h: 'What I am working on now', p: ['I am using the LeRobot framework to train manipulation policies with imitation and reinforcement learning, and validating control, sensor feedback and motion planning step by step.'] } ]
},
{
  id: 'hackathon', group: 'Robotics', title: 'We trained a robot to play tic-tac-toe',
  org: 'AMD Robotics Hackathon, Station F, Paris', when: '2025',
  lead: 'AMD and Hugging Face hosted it. Our robot sees the board, decides with a vision-language model, and moves with a policy learned by imitation. Pick a square and play against this one.',
  facts: [['Team of 4', 'from dataset to playing robot'], ['See, decide, act', 'one complete robotics pipeline']],
  cover: 'lr-setup', game: true,
  details: [
    { h: 'The robot', p: ['We built a complete pipeline with LeRobot. Vision reads the board, a vision-language model chooses the move, and a policy trained by imitation learning carries it out.'],
      media: [['v-lerobot', 'A training episode recorded during the hackathon', 'video'], ['lr-setup', 'Our setup, with the board under the arm']] },
    { h: 'What was hard', p: ['Merging our datasets gave us trouble. It taught me a great deal about imitation learning and about the practical limits of real robots.'],
      media: [['lr-team', 'The team'], ['lr-space', 'Station F during the hackathon']] },
    { h: 'Thank you', p: ['To AMD and Hugging Face, to Steven Palma and Guruprasad MP, and to my teammates Eric Huang, Victor Gomez and Ammar Moise.'] } ]
},
{
  id: 'formula-student', group: 'Vehicles', title: 'A single-seater built from scratch',
  org: 'Formula Student, Arts et Métiers Racing Team', when: 'Since September 2024',
  lead: 'Our team of 20 is building the AM-01 to compete at Silverstone. I lead the powertrain, designed the whole pedal box, and found partners who make parts for free.',
  facts: [['€15,000', 'saved through partnerships I secured'], ['5%', 'pedal box weight within this margin of the CAD']],
  cover: 'fsam-render',
  details: [
    { h: 'Powertrain and vehicle integration', p: ['As Powertrain Lead I oversee the integration of the whole system, from engine management to transmission. I also worked with the chassis and ergonomics department, where careful CAD management keeps the powertrain, suspension and driver cell inside one tubular frame.'],
      list: ['Strict adherence to FSAE rules on safety and dimensions', 'Every gram optimised for performance', 'All subsystems packed into a compact tubular chassis'],
      media: [['v-car', 'Full vehicle CAD assembly', 'video'], ['fsam-cad', 'The frame, suspension and driver in CAD'], ['fsam-cg', 'Measuring the centre of gravity']] },
    { h: 'Pedal box', p: ['I was fully responsible for this safety-critical part. It has to be light, adjustable and rigid enough for panic braking, while giving the driver precise feedback.'],
      list: ['Adjusts for drivers from the 5th to the 95th percentile', 'Aluminium 6061-T6, with FEA topology optimisation to remove material where stress is low', 'Balance bar that sets the split between front and rear brakes'],
      media: [['v-pedals', 'Pedal box design and assembly', 'video'], ['fsam-pedals', 'The finished pedal box']] },
    { h: 'From CAD to the workshop', p: ['I oversaw manufacturing, with CNC machining for the main levers and laser cutting for the base plates. The finished pedal box matched the CAD weight prediction within 5% and passed the high-force actuation tests.', 'I also made a clevis bracket for the upper chassis rail by welding several laser-cut steel plates into one solid block, then welding that block to the tubes.'],
      media: [['v-bracket', 'Chassis bracket and structural mounting', 'video']] },
    { h: 'Fixing the accelerator sensor', p: ['The first mount for the accelerator pedal position sensor flexed slightly, so its two redundant sensors disagreed, which breaks FSAE safety rules. I redesigned the bracket with reinforced ribs and a precise alignment mechanism. It passed scrutineering with zero signal drift.'],
      media: [['v-apps', 'Troubleshooting the sensor integration', 'video']] },
    { h: 'Partnerships worth €15,000', p: ['As Corporate Relations Manager I convinced local companies to support the car.'],
      list: ['€10,000 saved on front and rear wheel hubs, made by MCN Rinxent', '€2,000 saved on sheet metal, made by SCT Chaudronnerie in Offekerque', '€3,000 saved on transport, through Volvo VK Motors Calais, Marck Bois, Comeca, Gressier & Fils and others'],
      media: [['fsam-hubs', 'Front and rear wheel hubs by MCN Rinxent'], ['fsam-workshop', 'Our workshop'], ['fsam-team', 'Part of the team']] } ],
  links: [['FSAM brochure (PDF)', PDF + 'Plaquette%20FSAM.pdf']]
},
{
  id: 'sherco', group: 'Vehicles', title: 'My 50cc Sherco, rebuilt as a 70cc racer',
  org: 'Personal project, Sherco SM-R', when: 'June 2020 to June 2022',
  lead: 'The machine that started it all. I replaced the engine’s internals, retuned ignition and intake, and fitted an inverted fork and blue anodised wheels.',
  facts: [['4 to 20 hp', 'five times the original power'], ['70cc', 'Bidalot RF-WR kit in place of the stock 50cc']],
  cover: 'moto-side',
  details: [
    { h: 'Engine', p: ['The standard AM6 Euro 4 engine had to survive high revs, so I fitted a 70cc cylinder kit with a reinforced crankshaft and redesigned intake and exhaust around it.'],
      list: ['Top end: Bidalot RF-WR 70cc kit', 'Bottom end: Bidalot RF-WR Replica crankshaft and a 4-disc racing clutch', 'Intake: Stage 6 R/T 28 mm carburettor, V-Force reeds, Most 10 mm wedge', 'Ignition: MVT Digital Direct inner rotor', 'Exhaust: Malossi MHR Supermoto, tuned for 70cc'],
      media: [['moto-stock-engine', 'Before: the stock AM6 engine'], ['moto-kit', 'After: the 70cc Bidalot kit']] },
    { h: 'Chassis and suspension', p: ['More power needed a stiffer front end. I replaced the stock fork with an R16V inverted fork from a Rieju MRT Trophy and fitted anodised spoked wheels to cut unsprung weight.'],
      list: ['Fork: R16V inverted, MRT Trophy specification', 'Wheels: blue anodised spoked rims from a Derbi DRD Racing', 'Graphics: Bud Racing kit'],
      media: [['moto-v1', 'Before: the first version'], ['moto-river', 'After: the finished bike'], ['moto-side', 'On the supermoto wheels'], ['moto-v2', 'Front view']] },
    { h: 'Tuning', p: ['Assembly was only half the work. Getting the carburettor jetting and ignition timing right is where I learned to troubleshoot.'] } ]
},
{
  id: 'foundry', group: 'Workshop', title: 'Pouring aluminium at 720°C',
  org: 'Art foundry, gravity die casting', when: 'Arts et Métiers', dark: true,
  lead: 'I cast an aluminium ashtray in a permanent metal mould, from coating and preheating the mould to the pour, the cut and the polish.',
  facts: [['720°C', 'pouring temperature of the Al-Si alloy'], ['300 to 350°C', 'mould preheat, checked by thermocouple']],
  cover: 'foundry-final',
  details: [
    { h: 'Preparing the mould', p: ['A good casting is decided before any metal is poured. Each zone of the mould gets the coating it needs, then the mould is preheated to about 300 to 350°C to avoid thermal shock and misruns.'],
      list: ['White insulating coating on runners and risers, to slow cooling so the mould fills completely', 'Black graphite coating on the cavity walls, to carry heat away, improve the surface and release the part'],
      media: [['foundry-coating', 'Applying the black coating'], ['foundry-heat', 'Heating the mould'], ['foundry-temp', 'Checking temperature before coating']] },
    { h: 'The pour', p: ['The metal is held around 720°C so it stays fluid. The pour must be steady and continuous, because turbulence traps air and leaves pores. We worked in aluminised suits, face shields and gloves.'],
      media: [['v-pour', 'Pouring the aluminium', 'video']] },
    { h: 'Finishing', p: ['Once solid, the part comes out with its sprue, runner, gates and risers. I cut those off, ground the flash lines and polished the surface. The lettering, “La Nuit des Fignoss”, came out sharp.'],
      media: [['foundry-raw', 'Straight out of the mould'], ['foundry-final', 'The finished ashtray'], ['foundry-side', 'Side view'], ['foundry-top', 'Top view']] } ]
},
{
  id: 'shoulder-implant', group: 'Workshop', title: 'A shoulder implant, tested twice',
  org: 'REPCE, biomechanics and materials science', when: 'Arts et Métiers',
  lead: 'I moulded a glenoid implant, loaded it to 150 N in the lab, then rebuilt the test in Abaqus. The simulation and the machine agree.',
  facts: [['0.228 mm', 'measured displacement at 150 N'], ['0.2281 mm', 'displacement predicted by the model']],
  cover: 'sh-press',
  details: [
    { h: 'Making the implant', p: ['We studied the anatomy of the glenohumeral joint to set the geometry, and chose a keeled glenoid design. I moulded it in Zortrax Resin Basic, a photopolymer with a Young’s modulus of about 2.2 GPa, poured into a silicone mould and cured.'],
      media: [['sh-anatomy', 'Studying the joint'], ['sh-pour', 'Pouring the resin'], ['sh-place', 'Placing the implant in its support']] },
    { h: 'Testing it', p: ['The implant sat in a foam block standing in for the scapula. A hydraulic machine pressed on it through a localised indenter, up to 150 N of axial compression. We measured a vertical displacement of 0.228 mm.'],
      media: [['v-press', 'Cyclic compression test', 'video'], ['sh-press', 'The indenter above the implant']] },
    { h: 'Simulating it', p: ['I built a digital twin in Abaqus/CAE with quadratic tetrahedral elements (C3D10). The hard part was the boundary conditions, since the first attempts gave rigid body motion. Partitioning the edges of the contact surface let me apply constraints that behave like the foam.', 'With the Young’s modulus tuned to 2200 MPa, the model gave 0.2281 mm.'],
      media: [['sh-fea', 'Displacement field in Abaqus']] } ],
  links: [['Abaqus report (PDF)', PDF + 'REPCE_ABAQUS_POUILLY_LEO_ANGL.pdf']]
},
{
  id: 'glider-wing', group: 'Workshop', title: 'Sizing a 22‑metre glider wing',
  org: 'Aerodynamics and structures project', when: 'Arts et Métiers',
  lead: 'From choosing the airfoil to sizing the spar, for a 500 kg glider flying at 80 km/h. I used analytical models, CFD in Siemens CCM+ and FEA in Abaqus.',
  facts: [['115', 'best lift-to-drag ratio of the Clark Y, against 70 for the RAF 27'], ['7075-T6', 'aluminium for the rectangular spar']],
  cover: 'wing-glider',
  details: [
    { h: 'Choosing the airfoil', p: ['We compared the RAF 27 and the Clark Y at a Reynolds number of 1.78 × 10⁶. The Clark Y won, with a maximum lift-to-drag ratio of 115 against 70 and a stall angle of 14.7°.'],
      media: [['wing-foils', 'The two airfoils'], ['wing-polars', 'Lift and drag curves'], ['wing-profile', 'The wing section']] },
    { h: 'Simulating the flow', p: ['We checked the coefficients in Siemens CCM+, starting with a mesh convergence study so the results did not depend on the grid. We tested inviscid, laminar and turbulent flow, and chose the k-epsilon model over k-omega for its robustness and stable convergence. The simulation confirmed the lift and showed the turbulent wake at the trailing edge.'],
      media: [['wing-mesh', 'Mesh around the airfoil'], ['wing-ke', 'k-epsilon results']] },
    { h: 'Sizing the spar', p: ['With Euler-Bernoulli beam models and Abaqus, we compared a hollow circular spar with a rectangular one. The rectangular spar in aluminium 7075-T6 was the best solution for deflection, stress and mass, and stayed stable on the ground and in flight.'],
      media: [['wing-fea1', 'Wing deflection in Abaqus'], ['wing-fea2', 'Spar analysis'], ['wing-glider', 'The glider']] } ],
  links: [['Preliminary report (PDF)', PDF + 'PJT%20Aile/CR_PJT_Aile_ANGLAIS.pdf'], ['CFD and mesh report (PDF)', PDF + 'PJT%20Aile/Compte%20rendu%20PJT%20maillage%20(Siemens%20CCM).pdf'], ['Structural report (PDF)', PDF + 'PJT%20Aile/CR_PJT_AILE_D_AVION_GROLET_ANGLAIS.pdf']]
},
{
  id: 'image-classification', group: 'Data', title: 'Teaching a network to read',
  org: 'Supervised image classification with CNNs', when: 'September 2024 to January 2025',
  lead: 'We trained a convolutional network on 70,000 handwritten digits, then reused what it learned to recognise clothes. The digits on this belt are ones it got wrong.',
  facts: [['98%', 'accuracy on MNIST digits'], ['89.8%', 'on Fashion MNIST, with three models voting']],
  cover: 'ai-mnist',
  details: [
    { h: 'Reading digits', p: ['The network alternates convolution layers, which extract features, with pooling layers, and ends in dense layers that classify. On MNIST it reached 98% accuracy.'],
      media: [['ai-layers', 'The layers of the network'], ['ai-matrix', 'Confusion matrix on MNIST'], ['ai-mnist', 'Digits it misread. P is the prediction, T the truth']] },
    { h: 'From digits to clothes', p: ['For Fashion MNIST, with 10 classes of clothing, we used the trained network as a feature extractor and compared a k-nearest neighbours classifier (k = 10) with the standard dense layer. The first model reached 89%. Shirts, T-shirts and coats were the hardest to tell apart.'],
      media: [['ai-fashion', 'Clothes it misread'], ['ai-fmatrix', 'Confusion matrix on Fashion MNIST']] },
    { h: 'Three models voting', p: ['We combined the first network, a version with sigmoid activation and dropout, and a version with ReLU, one layer fewer and dropout. A unanimous answer wins, then a majority of two, with a rule for when all three differ. That raised accuracy to about 89.8%.'],
      media: [['ai-curve1', 'Learning curves, first model'], ['ai-curve2', 'Learning curves, second model']] } ],
  links: [['Project report (PDF)', PDF + 'PJT%20IA%201A%20ANGLAIS.pdf']]
},
{
  id: 'arbitrage', group: 'Data', title: 'Can you bet and never lose?',
  org: 'TIPE research project on sports betting arbitrage', when: 'November 2022 to June 2024',
  lead: 'When bookmakers disagree enough, backing both players locks in a profit. I scraped the odds of over 1,100 tennis matches to see how often that happens.',
  facts: [['5.43%', 'average margin kept by bookmakers'], ['1,100+', 'matches scraped and analysed']],
  cover: 'arb-mean',
  details: [
    { h: 'The condition', p: ['Take the best odds O₁ and O₂ offered on each player. If 1/O₁ + 1/O₂ is less than 1, splitting the stake in inverse proportion to the odds guarantees a profit whoever wins.'],
      media: [['arb-gain', 'Same gain whichever player wins'], ['arb-mean', 'Average bookmaker margin per match']] },
    { h: 'Collecting the odds', p: ['I built a Python pipeline that collects odds from OddsPortal and ATP Tour.'],
      list: ['Selenium drives the browser and handles dynamic pages', 'BeautifulSoup extracts the odds', 'JSON files store and filter the results'] },
    { h: 'What the data says', p: ['The average margin was 5.43%, so the market is generally efficient and weighted against the bettor. On the best odds the margin fell to around 0.0044 and was sometimes negative, which opens a theoretical window.', 'I also modelled a bettor’s bankroll as a random walk, with martingale theory and Doob’s optional stopping theorem. In practice, frozen accounts and betting limits make the strategy hard to scale.'],
      media: [['arb-min', 'Minimum margin per match']] } ],
  links: [['Full presentation (PDF)', PDF + 'TIPE_2024_ANGLAIS.pdf'], ['Methodology, MCOT (PDF)', PDF + 'MCOT_Leo.pdf']]
},
{
  id: 'neaumade', group: 'Ventures', title: 'Drinking water made from air',
  org: 'NeauMade, Les Entrep’ competition', when: 'October 2024 to April 2025',
  lead: 'I co-founded NeauMade in a team of three and led the engineering of an atmospheric water generator for homes in Sub-Saharan Africa, with a solar option for off-grid areas.',
  facts: [['20 litres', 'of clean water a day'], ['Top 5', 'finalist in the regional competition']],
  cover: 'awg',
  details: [
    { h: 'The idea', p: ['About 408 million people in Sub-Saharan Africa lack drinking water. NeauMade takes moisture from the air, which works well in the 80% humidity of the Congo, and turns it into drinking water without any existing infrastructure. It is aimed at rural households and NGOs in the DRC.'],
      media: [['v-neaumade', 'Our promotional film', 'video']] },
    { h: 'The machine', p: ['A fan draws in air, a condenser cools it to the dew point, and the water that forms is collected and filtered in several stages to meet WHO quality standards.'],
      list: ['Air filtration with anti-static and HEPA filters', 'Water treatment with UV sterilisation and an ozone generator', 'Corrosion-resistant chassis in aluminium 5754', 'Production cost brought down to €507 by optimising the bill of materials'],
      media: [['awg', 'The cabinet'], ['awg-inside', 'Inside the generator'], ['neaumade-logo', 'NeauMade']] },
    { h: 'The business', p: ['We planned to sell through NGOs and local distributors, and projected break-even in year 1 with 70 units sold.'],
      list: ['Selling price of €800, against a market average of €2,000', 'Gross margin of about 36.5% per unit', 'Global market of $2.8 billion for atmospheric water generators'] } ],
  links: [['Business plan (PDF)', PDF + "Entrep's/Business%20plan%20NeauMade%20ANGLAIS.pdf"], ['Pitch deck in French (PDF)', PDF + "Entrep's/PROJET%20NeauMade.pdf"]]
},
{
  id: 'amje', group: 'Ventures', title: 'Selling engineering to real companies',
  org: 'AMJE Lille, student-run consultancy', when: 'Since June 2025',
  lead: 'AMJE is the Junior-Enterprise of Arts et Métiers. As a business manager I find clients, scope their projects and coordinate the students who deliver them.',
  facts: [['€30,000', 'revenue last year'], ['+33%', 'growth projected this year']],
  cover: 'amje-actico',
  details: [
    { h: 'What AMJE does', p: ['AMJE sells engineering and business studies to companies, and students carry them out. It runs as a real business, with clients, contracts and deadlines.'],
      media: [['amje-team', 'The AMJE team, 2025'], ['amje-actico', 'The ACTICO prospecting team']] },
    { h: 'What I do', p: ['I work in ACTICO, the client acquisition team.'],
      list: ['Contacted more than 100 potential clients, building a pipeline worth over €20,000', 'Negotiate contracts and pricing', 'Turn a client’s need into a scoped project', 'Follow timelines with the student engineers until delivery'] },
    { h: 'What it taught me', p: ['Engineers should not only design solutions. They should also know how to bring them to market and explain their value.'] } ],
  links: [['AMJE Lille website', 'https://amje-lille.fr/'], ['Brochure (PDF)', PDF + '2025%20-%20Plaquette%20AMJE%20Lille%202.pdf']]
}];

export const GROUPS = ['Robotics', 'Vehicles', 'Workshop', 'Data', 'Ventures'];

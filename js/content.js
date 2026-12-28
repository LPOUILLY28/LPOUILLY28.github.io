// All of the site's words live here. Edit this file to change a project.
// A project with `stop: true` has its own stop on the rail. The others are listed under "Earlier work".
// A block in `details` can hold: h (heading), p (paragraphs), list (points), media (names in /media, caption, 'video', or 'loop' for a silent animation that plays by itself).

const PDF = 'PDF/';

export const projects = [
{
  id: 'visual-inertial-odometry', group: 'Berkeley', stop: true, title: 'Visual-inertial odometry under a compute budget',
  org: 'EECS 216, UC Berkeley', when: 'Fall 2026', team: 'Leo Pouilly, Taerang Lee, Yisha Tang', role: 'the C++ MSCKF filter that fuses camera and IMU',
  lead: 'Without GPS, a drone has to find its path from one small camera and an inertial sensor, with a fixed amount of computing per frame. Our filter stays under 10 million instructions on its most expensive frame.',
  facts: [['Mean position error, 37 hidden flights', '0.569 m'], ['Peak cost per frame, WebAssembly', '8.7 M instr.'], ['Filter state', '450 to 130']],
  tools: 'C++, WebAssembly SIMD, MSCKF, KLT tracking',
  scene: 'Grey, the real path. Inertial sensing alone drifts away. With the camera, the estimate stays on it. Illustration.',
  cover: 'vio-frontier',
  details: [
    { h: 'Problem', p: ['The benchmark gives 320 × 240 images at 20 Hz and inertial readings at 200 Hz, and asks for the drone’s position in metres, with no correction of scale afterwards. It scores both the error and the cost of the single most expensive frame. We set ourselves a target of 10 million WebAssembly instructions for that frame.'] },
    { h: 'Method', p: ['The filter estimates velocity and the distance to 64 persistent landmarks together. In the first version each landmark took six parameters, which made up 384 of the 450 error states. Anchoring each landmark to a past camera pose and estimating only its inverse range brought the state down to 130.', 'Several expensive updates could still fall on the same frame, so we spread them over a six-frame cycle.'],
      media: [['vio-schedule', 'Left, the reduced landmark representation. Right, measured cost of each slot in the six-frame schedule.']] },
    { h: 'Results', p: ['On the 37 hidden flights the final filter reached a mean unaligned error of 0.569 m at 8.7 million instructions. The six-parameter version, with the same schedule, reached 0.560 m but needed 29.5 million.', 'A filter without persistent landmarks was at 1.77 m, and the direction tracker we had before it at 4.20 m.'],
      media: [['vio-frontier', 'Error against peak cost on the hidden benchmark, both on log scales.'], ['vio-fuel', 'Cost of every frame of one flight, before and after the state reduction.']] },
    { h: 'Making it robust', p: ['In a separate experiment on an earlier six-parameter filter, we tested a guard that restarts the filter softly when it diverges. Over 315 perturbed trials on real flights, mean error fell from 2.466 to 0.659 m. The whole gain came from four severe failures on one recording, and the final filter does not use this guard.'] },
    { h: 'A second submission', p: ['Our best leaderboard score, 0.553 m at 3.6 million instructions, came from a separate team submission adapted from the code of another class team, Bayesed Bots. We changed its schedule, its handling of poorly triangulated features and its outlier checks.'] },
    { h: 'Earlier lab: rejecting bad tracks', p: ['In an earlier lab of the same course I wrote the three-point RANSAC that estimates camera velocity from tracked features. Compared with least squares on the same tracks, it cut the error on the x component of velocity by 47% on one dataset and 42% on another. Only about 1% of the tracks are rejected on average.'],
      media: [['vio-ransac', 'Least squares in orange, RANSAC in green, motion capture in black.']] } ],
  links: [['Report (PDF)', PDF + 'Berkeley/VIO_report.pdf'], ['Stage 1 slides (PDF)', PDF + 'Berkeley/VIO_stage1_slides.pdf']]
},
{
  id: 'dual-arm-assembly', group: 'Berkeley', stop: true, title: 'Dual-arm assembly with RRT planning',
  org: 'ME 206A / EECS C106A, UC Berkeley', when: 'Fall 2026', team: 'Louis Labesse, Leo Pouilly, Chaewon Baek, Paul Lee', role: 'the RRT motion planner and its ROS 2 link to the rest of the team’s pipeline',
  lead: 'Two arms find an engine and its cover with cameras, then seat the cover on the engine. I mainly built the planner that carries the cover around obstacles, and connected it to the team’s ROS 2 pipeline.',
  facts: [['Smallest clearance, simulated carry', '21.8 mm'], ['Inverse kinematics seeds per goal', '402'], ['Checks before any motion', '5']],
  tools: 'ROS 2, RRT-Connect, SAM 3, PyKDL, OpenCV',
  scene: 'The cover travels over a foam block to the engine. Illustration, not the real cell.',
  cover: 'dual-bench',
  details: [
    { h: 'Task', p: ['The cell has two arms with parallel grippers, a camera on each wrist and one overview camera. The engine can stand anywhere on the table, with no fixed teach point.'],
      media: [['dual-bench', 'The cover, the foam obstacle and the engine.'], ['dual-sam', 'Finding the cover from a text prompt with SAM 3.']] },
    { h: 'Seeing', p: ['The overview camera gives a rough position that aims the wrist camera. The outline and four holes of the cover are then matched to the edges of the engine.', 'One lesson was about measuring the ruler itself. Correcting the size of the calibration board from 0.093 to 0.094 m removed an error of 5 to 9 mm.'],
      media: [['dual-seat', 'From the picture of the cover to its seat on the engine.']] },
    { h: 'My part: planning the carry', p: ['I started from RRT-Connect and adapted it to the cell. The team’s waypoint becomes a joint goal, solved from 402 inverse kinematics seeds, keeping the collision-free solution closest to the start. The scene comes from calibration and the camera scan. If the straight path is blocked, the planner searches the six joints of the arm.', 'A greedy shortcut then reduces the path, in the foam test from 24 points to 4, and each segment is timed to start and stop at rest. Speed peaks at 0.143 rad/s, under a cap of 0.15.', 'In simulation the arm carried the cover around the foam with a smallest clearance of 21.8 mm. The project ended before the same carry was run on the real cell.'],
      media: [['v-rrt', 'RRT-Connect on an example with two joints. The real planner uses six.', 'video'], ['dual-rviz', 'The planned carry in RViz. The path is the yellow line.'], ['dual-timing', 'Joint speeds in the two-joint example.']] },
    { h: 'My part: from plan to robot', p: ['The planner reads the live joint states and the placement goal that the team’s nodes provide on ROS 2, and writes a plan file. Separate code, which shares nothing with the planner, checks that plan against the real meshes. Only then does the plan go through the team’s controller, and the team’s placing routine takes over.'],
      media: [['dual-plan', 'How a carry is planned and checked. My code is in dark blue, the team’s in grey.']] },
    { h: 'Five checks before moving', list: ['The plan file is unchanged since it was reviewed', 'The plan is not from simulation and is under 30 minutes old', 'The robot is at the start position', 'Separate code confirms the path is free on the live joints', 'The operator confirms, with a hand on the emergency stop'] },
    { h: 'Placing', p: ['Placement errors repeat from run to run, so they can be measured and cancelled. On the seat, the error went from 9.0 mm before correction to 2.2 mm after. With both arms working in parallel it was 5.0 mm, enough to leave the cover on the rim.'],
      media: [['dual-error', 'Distance between the placed cover and its seat.']] } ],
  links: [['Slides, selected pages (PDF)', PDF + 'Berkeley/Dual_arm_slides_excerpt.pdf']]
},
{
  id: 'robot-chain', group: 'Berkeley', stop: true, title: 'Implicit communication along a robot chain',
  org: 'ME C231A / EE C220B, UC Berkeley', when: 'Fall 2026', team: 'Kenneth Chung, Clement Dumeril, Hamza Lawai, Leo Pouilly, Tyler Swanson', role: 'writing the leader’s MPC problem for three robots, where the original paper had two (Section IV of our paper)',
  lead: 'Three robots carry two linked rods and never exchange a message. The leader reads its followers’ forces from the motion of the rods, and from them deduces obstacles it cannot see.',
  facts: [['Goal reached past a hidden post, our scheme', '12 of 12'], ['With the original scheme', '9 of 12'], ['Without inference', '6 of 12']],
  tools: 'Model predictive control, CasADi, IPOPT, Python',
  scene: 'Two runs of our simulation, with the leader in red. Only the last robot can sense the post. The vehicles are drawn for illustration.',
  cover: 'v-chain-post',
  details: [
    { h: 'Idea', p: ['We started from a paper by Bujarbaruah, Borrelli and co-authors (IROS 2021), where two robots carrying a rod avoid obstacles without a radio. The follower copies part of the leader’s force, and the gap between the force the leader expects and the one it infers reveals an obstacle near the follower. We extended this to a chain of three robots. As in that paper, each robot is modelled as a point mass that senses its surroundings with a lidar.'],
      media: [['chain-model', 'The chain. The leader p₁ applies F₁, the followers react.']] },
    { h: 'Why the original scheme breaks', p: ['With two followers acting at the same time, the leader cannot separate their forces. The team proved that the original scheme is singular in every configuration, and that giving each robot its own time slot removes the problem.'] },
    { h: 'My part: the leader’s control problem', p: ['The leader is the only robot that plans. I put its problem into equations for the whole chain, starting from the two-robot version. Every 30 ms it plans five steps ahead, which is 0.15 s, and applies the first force.', 'Three things change. The leader now predicts how both followers will react, using the law they follow and the obstacle forces it has just decoded. Obstacles become constraints instead of a penalty in the cost, checked at 21 points along the rods, which must stay 0.15 m away. Speed is limited to 2 m/s and the angle between the rods to 150°, so that the chain can stop in time and cannot fold onto itself.', 'The constraints are soft, so the leader always has a command to apply. The richer model also predicts better. Over the first 108 steps of the main scenario, the median position error at 0.15 s fell from 13.8 to 8.7 mm.'],
      media: [['v-chain-plan', 'The leader, in orange here, replans at every step. In blue, its plan for the next five steps.', 'loop']] },
    { h: 'Results', p: ['We hid a post from the leader at 12 positions. The chain reached its goal 6 times without inference, 9 times with the original scheme and 12 times with one slot per robot. In four half-turn corridors that are too tight for a rigid rod of 3.2 m, the chain of the same length passed three.', 'When the leader can see the obstacles in time, communication makes no difference.'],
      media: [['v-chain-post', 'One hidden post, three schemes, at half speed. The leader is red and the orange crosses are the obstacles it infers.', 'loop'], ['v-chain-turn', 'A half turn. The rigid rod gets stuck, the chain bends and reaches the goal.', 'loop']] },
    { h: 'A faster and safer controller', p: ['On the two-robot baseline, rewriting the solver with CasADi and IPOPT brought the median solve from 0.41 to 0.14 s. A faster solver was not enough, since the rod still collided until we limited its speed to 2 m/s. With that limit, the goal was reached on 6 of 6 layouts.'],
      media: [['chain-solve', 'Batch and sparse forms of the same problem as the horizon grows.']] },
    { h: 'Limits', p: ['Everything here is in simulation, with a known model and exact measurements. For the chain, the median solve takes 0.71 s for a step of 30 ms, so the controller does not run in real time.'] } ],
  links: [['Paper (PDF)', PDF + 'Berkeley/Robot_chain_paper.pdf'], ['Solver notes (PDF)', PDF + 'Berkeley/MPC_solver_notes.pdf'], ['Video', 'https://youtu.be/XI6Nrh7WoB8']]
},
{
  id: 'capstone-dsrl', group: 'Berkeley', stop: true, title: 'Reinforcement learning for robot manipulation',
  org: 'MA 296 capstone, ICON Lab, UC Berkeley', when: 'Fall 2026', team: 'capstone team 112', role: 'the study shown here, from training the two policies to testing them. The simulated scene was built by a teammate',
  lead: 'A policy trained by imitation succeeds less often in situations its examples rarely showed. I kept that policy frozen and trained a second one, with DSRL, to choose the noise it starts from.',
  facts: [['Success on 200 held-out scenes', '68% to 94%'], ['Success across distances, 12 to 42 cm', '49% to 86%'], ['Reinforcement learning time, laptop GPU', '47 min']],
  tools: 'Diffusion policy, DSRL, MuJoCo, xArm7 model',
  scene: 'Pick and place from a new distance each time. The arm then resets the cube.',
  cover: 'dsrl-distance',
  details: [
    { h: 'Setup', p: ['A simulated xArm7 picks up a cube and places it on a pad. The base diffusion policy learns by copying 100 scripted demonstrations. DSRL, a published method by Wagenmaker and co-authors, then steers the frozen policy by learning which starting noise to give it.', 'The distance between cube and pad changes at every episode, around a mean of 25 cm. The policy reads positions, not images. Training took 3 minutes for the base and 47 minutes for DSRL on a laptop.'] },
    { h: 'Results', p: ['On 200 held-out scenes drawn from the training distribution, success rose from 68% to 94%. On a sweep of distances from 12 to 42 cm, it rose from 49% to 86%.', 'A control matters here. Always starting the base policy from zero noise already gives 89% and 68%. Near typical distances it does as well as DSRL, whose own contribution is at unusual ones. At 12 and 39 cm DSRL succeeds 90% and 75% of the time, against 25% and 5% for the base policy.'],
      media: [['dsrl-distance', 'Success at each distance, 20 scenes per point.'], ['dsrl-gain', 'What DSRL adds over each version of the base policy.'], ['dsrl-test', 'The 200 test scenes, and success by distance.']] },
    { h: 'Limits', p: ['Training was unstable. Success fell to 20% at epoch 35 before recovering, and the study uses a single training run. On the 200 scenes DSRL is also less precise than the zero-noise control, with a final error of 4.2 cm from the pad centre against 3.1 cm, because its reward only says whether the cube is on the pad.', 'Everything is in simulation. A real robot would need camera images or a cube detector.'],
      media: [['dsrl-training', 'Success on 30 held-out scenes during training.']] } ],
  links: [['Report, my sections (PDF)', PDF + 'Berkeley/DSRL_report_excerpt.pdf']]
},
{
  id: 'les-companions', group: 'Robotics', stop: true, title: 'A plastering end-effector for construction robots',
  org: 'Les Companions, robotics R&D internship', when: 'June to August 2025, Marcq-en-Barœul',
  lead: 'Les Companions builds robots that automate construction work. I took an untested plastering end-effector, debugged it, redesigned the parts that wore out, and got it running in a UR5 robot cell.',
  facts: [['Robot cell', 'UR5'], ['From untested prototype to full operation', '3 months']],
  scene: 'Illustration only. The real process is under a non-disclosure agreement.',
  cover: 'lc-machine',
  details: [
    { h: 'What I was asked to do', p: ['My mission was to debug, refine and validate an untested prototype so that it could operate inside a robotic cell. That meant iterative testing, CAD redesign for durability, and measurement protocols to find the ranges in which the system works best.'],
      media: [['lc-machine', 'Robotic automation system'], ['lc-parts', 'Prototype development and iteration']] },
    { h: 'What I contributed', list: ['Tested and optimised a robotic plastering end-effector', 'Redesigned components in CAD for durability and tighter technical specifications', 'Set up measurement protocols that define the operating ranges', 'Integrated the prototype into a robotic cell built around a UR5'] },
    { h: 'What I took from it', p: ['Working in a startup taught me to adapt quickly, to communicate with people from other disciplines, and to feed a company’s R&D roadmap. It also confirmed that robotics and automation are what I want to do.'] },
    { h: 'Confidentiality', p: ['This work is covered by a non-disclosure agreement. Technical specifications, methods and results are not shown here.'] } ]
},
{
  id: 'so-101', group: 'Robotics', stop: true, title: 'Leader and follower arms for imitation learning',
  org: 'SO-101 learning stack, personal project', when: 'Since September 2025', team: '6 people, with five Arts et Métiers classmates', role: 'I started and led the project, on my own SO-101 arms', drive: true,
  lead: 'You move the leader, the follower copies it, and every joint is recorded. From those recordings an ACT policy learns to pick and place. Around it, we built a digital twin, a vision pipeline and a gripper that learns how hard to close.',
  facts: [['Demonstrations recorded for the ACT policy', '50'], ['Training on one A100 GPU, 100,000 steps', 'about 1 h 30'], ['Digital twin, driven by the real leader', '100 Hz']],
  tools: 'LeRobot, MuJoCo, OpenCV, Arduino, Python',
  scene: 'The arm on the pedestal leads and the arm on the rail copies it.',
  cover: 'lr-arm',
  details: [
    { h: 'The two arms', p: ['The SO-101 is a low-cost, open-source arm made for AI research. I assembled and calibrated the pair, from the printed parts to the servo cables routed through them, and checked that the joints can be back-driven smoothly by hand, which teleoperation depends on. The work started around the Hugging Face and AMD hackathon in 2025 and continued at Arts et Métiers.'],
      media: [['lr-arm', 'The leader and follower arms I assembled'], ['so-setup', 'The full setup, with a phone as the external camera']] },
    { h: 'Imitation learning', p: ['We recorded 50 teleoperated episodes of one task, picking a blue object and placing it in a bin, and trained an ACT policy on them. Training took about 1 h 30 for 100,000 steps on an A100. The analysis of the recordings showed a mean control delay of 3 steps, about 100 ms.'] },
    { h: 'Digital twin', p: ['The physical leader drives a virtual follower in MuJoCo at 100 Hz, with a cube and a bin that obey physics. It lets us prepare demonstrations without risking the hardware. A first version with Pinocchio and Rerun only displayed the arm, so we dropped it.'],
      media: [['so-sim', 'The virtual follower, the cube and the bin in MuJoCo']] },
    { h: 'Vision', p: ['An external camera finds the object by colour and gives its position in centimetres in the robot frame, after a chessboard calibration and a hand-eye calibration. An orchestrator then starts the pick only when the object has been recognised, and otherwise keeps the arm still.'],
      media: [['so-vision', 'The detected object and its position in the robot frame']] },
    { h: 'A gripper that learns how hard to close', p: ['A piezoelectric sensor on the gripper, read by an Arduino, measures the contact. A Q-learning agent uses the peak and the slope of that signal to choose one of five closing levels. After 20 trials the grasps chosen by the learned policy all succeeded, which is a small sample.'],
      media: [['so-piezo', 'The piezoelectric sensor on the gripper']] },
    { h: 'Limits and next steps', list: ['The hand-eye error is 5.67 cm, because the calibration poses were too close together', 'The vision assumes a flat table at a fixed height', 'The piezo sensor feels contact but not a sustained force, and soft and rigid objects can look alike', 'Next: a custom policy in LeRobot, a learned detector, and simulated episodes to pre-train policies'] } ],
  links: [['Code on GitHub', 'https://github.com/LPOUILLY28/PROJET_LeROBOT_SO101_ARM']]
},
{
  id: 'hackathon', group: 'Robotics', stop: true, title: 'A robot that plays tic-tac-toe',
  org: 'AMD Robotics Hackathon, Station F, Paris', when: '2025',
  lead: 'AMD and Hugging Face hosted it. Our robot sees the board, decides with a vision-language model, and moves with a policy learned by imitation.',
  facts: [['Team', '4 people'], ['Pipeline', 'see, decide, act']],
  scene: 'You play crosses, the arm places rings.',
  cover: 'lr-setup', game: true,
  details: [
    { h: 'The robot', p: ['We built a complete pipeline with LeRobot. Vision reads the board, a vision-language model chooses the move, and a policy trained by imitation learning carries it out.'],
      media: [['v-lerobot', 'A training episode recorded during the hackathon', 'video'], ['lr-setup', 'Our setup, with the board under the arm']] },
    { h: 'What was hard', p: ['Merging our datasets gave us trouble. It taught me a great deal about imitation learning and about the practical limits of real robots.'],
      media: [['lr-team', 'The team'], ['lr-space', 'Station F during the hackathon']] },
    { h: 'Thank you', p: ['To AMD and Hugging Face, to Steven Palma and Guruprasad MP, and to my teammates Eric Huang, Victor Gomez and Ammar Moise.'] } ]
},
{
  id: 'formula-student', group: 'Vehicles', stop: true, title: 'Formula Student single-seater',
  org: 'Formula Student, Arts et Métiers Racing Team', when: 'Since September 2024',
  lead: 'Our team of 20 is building the AM-01 to compete at Silverstone. I designed the first pedal box, then became Powertrain Lead in my second year and worked on its new version. I also found partners who make parts for free.',
  facts: [['Saved through partnerships I secured', '€15,000'], ['Pedal box weight, against CAD', 'within 5%']],
  scene: 'A tubular frame like the one we designed, simplified.',
  cover: 'fsam-render',
  details: [
    { h: 'Powertrain and vehicle integration', p: ['As Powertrain Lead in my second year, I oversee the integration of the whole system, from engine management to transmission. I also worked with the chassis and ergonomics department, where careful CAD management keeps the powertrain, suspension and driver cell inside one tubular frame.'],
      list: ['Strict adherence to FSAE rules on safety and dimensions', 'Every gram optimised for performance', 'All subsystems packed into a compact tubular chassis'],
      media: [['v-car', 'Full vehicle CAD assembly', 'video'], ['fsam-cad', 'The frame, suspension and driver in CAD'], ['fsam-cg', 'Measuring the centre of gravity']] },
    { h: 'Pedal box', p: ['I was fully responsible for this safety-critical part. It has to be light, adjustable and rigid enough for panic braking, while giving the driver precise feedback.'],
      list: ['Adjusts for drivers from the 5th to the 95th percentile', 'Aluminium 6061-T6, with FEA topology optimisation to remove material where stress is low', 'Balance bar that sets the split between front and rear brakes'],
      media: [['v-pedals', 'Pedal box design and assembly', 'video'], ['fsam-pedals', 'The first pedal box, finished']] },
    { h: 'The new pedal box', p: ['In my second year, as Powertrain Lead, I took part in the design and the manufacturing of the new pedal box. We made it with our partner SCT, a sheet metal company in Offekerque, France.'],
      media: [['fsam-pedals2', 'The new pedal box']] },
    { h: 'From CAD to the workshop', p: ['I oversaw manufacturing, with CNC machining for the main levers and laser cutting for the base plates. The finished first pedal box matched the CAD weight prediction within 5% and passed the high-force actuation tests.', 'I also made a clevis bracket for the upper chassis rail by welding several laser-cut steel plates into one solid block, then welding that block to the tubes.', 'I also helped another student weld the chassis.'],
      media: [['fsam-weld', 'A student I helped, welding the chassis'], ['fsam-bracket', 'Brackets held in place on the chassis tubes']] },
    { h: 'Fixing the accelerator sensor', p: ['The first mount for the accelerator pedal position sensor flexed slightly, so its two redundant sensors disagreed, which breaks FSAE safety rules. I redesigned the bracket with reinforced ribs and a precise alignment mechanism. It passed scrutineering with zero signal drift.'],
      media: [['v-apps', 'Troubleshooting the sensor integration', 'video']] },
    { h: 'Partnerships worth €15,000', p: ['As Corporate Relations Manager I convinced local companies to support the car.'],
      list: ['€10,000 saved on front and rear wheel hubs, made by MCN Rinxent', '€2,000 saved on sheet metal, made by SCT Chaudronnerie in Offekerque', '€3,000 saved on transport, through Volvo VK Motors Calais, Marck Bois, Comeca, Gressier & Fils and others'],
      media: [['fsam-hubs', 'Front and rear wheel hubs by MCN Rinxent'], ['fsam-workshop', 'Our workshop'], ['fsam-team', 'Part of the team']] } ],
  links: [['FSAM brochure (PDF)', PDF + 'Plaquette%20FSAM.pdf']]
},
{
  id: 'sherco', group: 'Vehicles', title: 'Rebuilding a 50cc Sherco as a 70cc',
  org: 'Personal project, Sherco SM-R', when: 'June 2020 to June 2022',
  lead: 'I replaced the engine’s internals, retuned ignition and intake, and fitted an inverted fork and blue anodised wheels.',
  facts: [['Power, before and after', '4 to 20 hp'], ['Displacement, Bidalot RF-WR kit', '50 to 70cc']],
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
  id: 'foundry', group: 'Workshop', title: 'Gravity die casting of an aluminium part',
  org: 'Art foundry, gravity die casting', when: 'Arts et Métiers', dark: true,
  lead: 'I cast an aluminium ashtray in a permanent metal mould, from coating and preheating the mould to the pour, the cut and the polish.',
  facts: [['Pouring temperature of the Al-Si alloy', '720°C'], ['Mould preheat, checked by thermocouple', '300 to 350°C']],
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
  id: 'shoulder-implant', group: 'Workshop', title: 'Shoulder implant, test and simulation',
  org: 'REPCE, biomechanics and materials science', when: 'Arts et Métiers',
  lead: 'I moulded a glenoid implant, loaded it to 150 N in the lab, then rebuilt the test in Abaqus. The simulation and the machine agree.',
  facts: [['Measured displacement at 150 N', '0.228 mm'], ['Displacement predicted by the model', '0.2281 mm']],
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
  facts: [['Best lift-to-drag ratio of the Clark Y, against 70 for the RAF 27', '115'], ['Aluminium for the rectangular spar', '7075-T6']],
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
  id: 'image-classification', group: 'Data', title: 'Image classification with a CNN',
  org: 'Supervised image classification with CNNs', when: 'September 2024 to January 2025',
  lead: 'We trained a convolutional network on 70,000 handwritten digits, then reused what it learned to recognise clothes.',
  facts: [['Accuracy on MNIST digits', '98%'], ['On Fashion MNIST, with three models voting', '89.8%']],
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
  id: 'arbitrage', group: 'Data', title: 'Arbitrage in tennis betting odds',
  org: 'TIPE research project on sports betting arbitrage', when: 'November 2022 to June 2024',
  lead: 'When bookmakers disagree enough, backing both players locks in a profit. I scraped the odds of over 1,100 tennis matches to see how often that happens.',
  facts: [['Average margin kept by bookmakers', '5.43%'], ['Matches scraped and analysed', '1,100+']],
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
  id: 'neaumade', group: 'Ventures', title: 'NeauMade, drinking water from air',
  org: 'NeauMade, Les Entrep’ competition', when: 'October 2024 to April 2025',
  lead: 'I co-founded NeauMade in a team of three and led the engineering of an atmospheric water generator for homes in Sub-Saharan Africa, with a solar option for off-grid areas.',
  facts: [['Clean water per day', '20 litres'], ['Regional competition', 'Top 5 finalist']],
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
  id: 'amje', group: 'Ventures', title: 'AMJE Lille, student engineering consultancy',
  org: 'AMJE Lille, student-run consultancy', when: 'Since June 2025',
  lead: 'AMJE is the Junior-Enterprise of Arts et Métiers. As a business manager I find clients, scope their projects and coordinate the students who deliver them.',
  facts: [['Revenue last year', '€30,000'], ['Growth projected this year', '+33%']],
  cover: 'amje-actico',
  details: [
    { h: 'What AMJE does', p: ['AMJE sells engineering and business studies to companies, and students carry them out. It runs as a real business, with clients, contracts and deadlines.'],
      media: [['amje-team', 'The AMJE team, 2025'], ['amje-actico', 'The ACTICO prospecting team']] },
    { h: 'What I do', p: ['I work in ACTICO, the client acquisition team.'],
      list: ['Contacted more than 100 potential clients, building a pipeline worth over €20,000', 'Negotiate contracts and pricing', 'Turn a client’s need into a scoped project', 'Follow timelines with the student engineers until delivery'] },
    { h: 'What it taught me', p: ['Engineers should not only design solutions. They should also know how to bring them to market and explain their value.'] } ],
  links: [['AMJE Lille website', 'https://amje-lille.fr/'], ['Brochure (PDF)', PDF + '2025%20-%20Plaquette%20AMJE%20Lille%202.pdf']]
}];

export const GROUPS = [['Berkeley', 'Robotics at Berkeley'], ['Robotics', 'Robotics before Berkeley'], ['Vehicles', 'Vehicles'], ['Workshop', 'Making and testing'], ['Data', 'Data'], ['Ventures', 'Ventures']];

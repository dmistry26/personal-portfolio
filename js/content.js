/* Your content: name, email and the six portfolio sections. Edit this file to change what the site says. */
'use strict';

/* ============ Edit your content here ============ */
const SITE = { name: 'Devshree Mistry', email: 'mistrydevshree26@gmail.com' };
const SECTIONS = [
  { id:'about', label:'About', sub:'Who’s flying the drone', koi:'kohaku', variety:'Kohaku', accent:'#d4432a', size:1.0,
    title:'Hi, I’m Devshree.', lede:'A junior at Valley Christian High School in San Jose. I run an AI education nonprofit, send experiments to space, and write code for competition robots.',
    body:`<div class="cols"><p>I founded YOUTH x AI to make high-quality AI education free for students everywhere. It has reached 45,000+ people, with students from 18 countries in our programs. At Quest for Space I lead a research group building an autonomous biofilm bioreactor to test a new therapy in space.</p><p>On FIRST robotics team WarriorBorgs 3256 I’m vice president and a systems developer. I also speak and coach speakers for TEDxValleyChristianHighSchool, choreograph for the NAACHE fusion dance team, and serve as an officer of my school’s software and research clubs.</p></div>
    <dl class="facts"><div><dt>Based in</dt><dd>San Jose, California</dd></div><div><dt>Currently</dt><dd>Junior, Valley Christian High School</dd></div><div><dt>Building</dt><dd>YOUTH x AI</dd></div></dl>` },
  { id:'work', label:'Work', sub:'Selected projects', koi:'showa', variety:'Showa', accent:'#c8361f', size:1.16,
    title:'Selected work', lede:'Four projects I’m proud of, from a nonprofit to hardware that flew on the International Space Station.',
    body:`<div class="cards">
      <article class="card"><div class="th" style="--a:#d4432a;--b:#f4ede3;--c:#1e1d21"></div><h3>YOUTH x AI</h3><p>A nonprofit giving students free AI and machine-learning education, including a research bootcamp and hackathons. 45k+ reached across 18 countries.</p><p class="meta">Founder &amp; CEO · 2025 – now · <a href="https://youthxai.org" target="_blank" rel="noopener">youthxai.org</a></p></article>
      <article class="card"><div class="th" style="--a:#3f6f8f;--b:#e3ecef;--c:#d8613a"></div><h3>Biofilm bioreactor</h3><p>An autonomous bioreactor to test a new biofilm therapy in space. Accepted at ASGSR 2026.</p><p class="meta">Research group lead, Quest for Space · 2026</p></article>
      <article class="card"><div class="th" style="--a:#1e1d21;--b:#e9e1d3;--c:#c8361f"></div><h3>Deep-space shielding</h3><p>A physics experiment on radiation shielding for deep space. It ran on the ISS and I presented it at ASGSR 2025.</p><p class="meta">Researcher &amp; engineer, Quest for Space · 2025</p></article>
      <article class="card"><div class="th" style="--a:#c99a1c;--b:#f3ead2;--c:#3f6f8f"></div><h3>EcoBin</h3><p>A bin that detects how full it is and uses a machine-learning model to sort recyclables from trash. 1st place at Synopsys and top 300 nationally in Thermo Fisher JIC.</p><p class="meta">Python, Arduino, C++ · 2024</p></article>
    </div>` },
  { id:'experience', label:'Experience', sub:'Where I’ve worked', koi:'chagoi', variety:'Chagoi', accent:'#9a6a3c', size:1.06,
    title:'Experience', lede:'Research, robotics, public speaking and a nonprofit, all at the same time.',
    body:`<ol class="tl">
      <li><span class="yr">Aug 2025 – now</span><div><h3>Founder &amp; CEO, YOUTH x AI</h3><p>Started and run a nonprofit for free AI education. 45k+ people reached and students from 18 countries in its programs.</p></div></li>
      <li><span class="yr">May 2025 – now</span><div><h3>Quest for Space</h3><p><b>Research group lead</b> (May 2026 – now): building an autonomous biofilm bioreactor to test a new therapy in space, accepted at ASGSR 2026.<br><b>Researcher &amp; engineer</b> (May 2025 – May 2026): deep-space shielding physics experiment that ran on the ISS, presented at ASGSR 2025.</p></div></li>
      <li><span class="yr">Feb 2025 – now</span><div><h3>TEDxValleyChristianHighSchool</h3><p><b>Organizer &amp; speech coach</b> (Jan 2026 – now): co-organize the event and lead speaker selection and coaching.<br><b>Speaker</b> (Feb 2025): spoke at the first-ever event about effective leadership.</p></div></li>
      <li><span class="yr">Jun 2024 – now</span><div><h3>WarriorBorgs 3256, FIRST Robotics</h3><p><b>Vice president</b> (May 2026 – now).<br><b>Business outreach organizer</b> (Jun 2025 – now): local and global outreach.<br><b>Systems (software) developer</b> (Jun 2024 – now): programming and debugging robot systems in Java.</p></div></li>
    </ol>` },
  { id:'writing', label:'Talks', sub:'Talks and interviews', koi:'asagi', variety:'Asagi', accent:'#3f6f8f', size:0.94,
    title:'Talks', lede:'I love to talk about leadership, AI, and how students can build things that matter.',
    body:`<ul class="posts">
      <li><div><h3><a href="https://www.youtube.com/watch?v=rcA9sQUnI3Q" target="_blank" rel="noopener">Forget Everything You Know About Leadership</a></h3><p>My TEDx talk on leadership strategies that are realistic and still work.</p></div><span class="meta">TEDxValley Christian HS · 2025</span></li>
      <li><div><h3><a href="https://www.youtube.com/watch?v=FEMNqff1QqQ" target="_blank" rel="noopener">Making AI education free for everyone</a></h3><p>Episode 148 of Raq the Boat with Raquel Borras, on safe and ethical AI and YOUTH x AI.</p></div><span class="meta">Podcast · 2026</span></li>
      <li><div><h3><a href="https://youthxai.org" target="_blank" rel="noopener">AI and the future of space science</a></h3><p>A YOUTH x AI interview with Dr. Lauren Sanders of the Blue Marble Space Institute of Science on why adaptability matters most in the AI age.</p></div><span class="meta">Interview · 2026</span></li>
    </ul>` },
  { id:'playground', label:'Awards', sub:'Honors and recognition', koi:'tancho', variety:'Tancho', accent:'#d23a2a', size:0.86,
    title:'Awards', lede:'Science fairs, debate rounds and a few trophies picked up along the way.',
    body:`<div class="tiles">
      <div class="tile"><h3>Thermo Fisher JIC Top 300</h3><p class="meta">Top 300 of 1,862 nominees nationally, for EcoBin · 2024</p></div>
      <div class="tile"><h3>Synopsys Championship, 1st place</h3><p class="meta">Environmental Engineering, EcoBin · 2024</p></div>
      <div class="tile"><h3>California Science &amp; Engineering Fair</h3><p class="meta">Honorable Mention in 2024 (Environmental Engineering) and 2023 (Chemistry)</p></div>
      <div class="tile"><h3>Synopsys Championship, 1st place</h3><p class="meta">Chemistry, Colorful Chromatography · 2023</p></div>
      <div class="tile"><h3>IEEE Electro-Technology Award</h3><p class="meta">Synopsys Championship, for EcoBin · 2024</p></div>
      <div class="tile"><h3>Debate</h3><p class="meta">1st place speaker of 246 at Cal Invitational, UC Berkeley; CHSSA State Qualifiers finalist · 2025</p></div>
    </div>` },
  { id:'contact', label:'Contact', sub:'Say hello', koi:'yamabuki', variety:'Yamabuki Ogon', accent:'#b98a12', size:0.98,
    title:'Say hello', lede:'I love to talk. Reach out about YOUTH x AI, research, robotics or speaking.',
    body:`<div class="mail"><b id="mailAddr"></b><button class="copy" id="copyMail">Copy email</button></div>
    <ul class="socials"><li><span>LinkedIn</span><a href="https://www.linkedin.com/in/devshree-mistry-0452a4307/" target="_blank" rel="noopener">devshree-mistry</a></li><li><span>YOUTH x AI</span><a href="https://youthxai.org" target="_blank" rel="noopener">youthxai.org</a></li><li><span>TEDx talk</span><a href="https://www.youtube.com/watch?v=rcA9sQUnI3Q" target="_blank" rel="noopener">Watch on YouTube</a></li></ul>` },
];
/* ================================================= */

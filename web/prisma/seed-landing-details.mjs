// Enriches the applicants of "Build a simple landing page" with a longer bio,
// application message and CV facts (MatchProfile), so AI ranking has real input.
// Safe to re-run.
import "dotenv/config";
import pg from "pg";
import { randomUUID } from "node:crypto";
const db = new pg.Client({ connectionString: process.env.DIRECT_URL });
await db.connect();
const id = () => "c" + randomUUID().replace(/-/g, "").slice(0, 24);

// email -> { bio, skills, message, cv: {summary, skills, experience, education, languages} }
const data = {
  "kevin@example.com": {
    bio: "Full-stack developer with 5 years of experience building web apps for small businesses in Suriname. I care about fast, mobile-friendly pages that are easy for the owner to update.",
    skills: ["react", "typescript", "node", "tailwind", "next"],
    message: "Hi Anita, I have built several one-page sites for local businesses, including a restaurant and a car rental. I would build this in React with Tailwind, make it fully responsive and deploy it for you. I can deliver a first version in 4 days and include two rounds of changes. Happy to share links to previous work.",
    cv: ["Full-stack developer, 5 years. Built and launched 12 client websites and 3 web apps.", ["react", "typescript", "node", "next", "tailwind", "postgres"], ["Full-stack developer, freelance, 2021-now: 12 business sites", "Junior developer at a Paramaribo software company, 2019-2021"], ["BSc Information Technology, Anton de Kom University"], ["Dutch", "English", "Sranan Tongo"]],
  },
  "miguel@example.com": {
    bio: "Frontend developer who loves clean, accessible interfaces. I have built landing pages for startups and a tourism site, with strong attention to layout, speed and mobile screens.",
    skills: ["react", "css", "typescript", "html", "accessibility"],
    message: "I have built 10+ landing pages, including one for a tour operator in Brokopondo. I can deliver in one week, fully responsive, with a contact form and WhatsApp button. My price is fair and I include one month of small fixes.",
    cv: ["Frontend developer, 4 years, focused on marketing sites and landing pages.", ["react", "typescript", "css", "html", "figma", "lighthouse"], ["Frontend developer at a digital agency, 2022-now: 10+ landing pages", "Freelance web developer, 2020-2022"], ["Associate degree Web Development"], ["Dutch", "English"]],
  },
  "priya@example.com": {
    bio: "UX/UI designer who also codes. I design in Figma and build the result myself, so you get a page that looks good and works well on phones. Strong with branding, colours and layout for small brands.",
    skills: ["figma", "html", "css", "branding", "ux"],
    message: "I can handle both the design and the build, which means no hand-off problems. I would first send you a mock-up in Figma, then build it in HTML and CSS. I have done sites for a bakery and a salon. Portfolio available on request.",
    cv: ["UX/UI designer and front-end builder, 6 years, strong in branding and small-business sites.", ["figma", "html", "css", "branding", "ux", "photoshop"], ["UX/UI designer, freelance, 2020-now: 20 small-business projects", "Graphic designer at a print shop, 2018-2020"], ["Diploma Graphic Design"], ["Dutch", "English", "Hindi"]],
  },
  "dennis@example.com": {
    bio: "Self-taught web developer in Commewijne. I have made a few small websites for family and friends and I am learning fast. Looking for my first paid projects.",
    skills: ["javascript", "html", "css"],
    message: "I am cheap and fast, and I really need the experience. I have made 3 simple sites for friends but no big clients yet. I can start right now and I will not leave you hanging.",
    cv: ["Self-taught developer, 1 year of experience with simple static websites.", ["javascript", "html", "css"], ["Personal projects: 3 small static sites for friends and family"], ["Secondary school diploma; online HTML and CSS courses"], ["Dutch", "Sranan Tongo"]],
  },
  "lisa@example.com": {
    bio: "WordPress freelancer focused on search engine visibility. I build small sites that the owner can edit alone, and I set up Google Business and basic SEO so customers can find you.",
    skills: ["wordpress", "seo", "copywriting", "html"],
    message: "I would build your landing page in WordPress so you can edit text and photos yourself, with good SEO and fast loading. I have done 15 small business sites in Paramaribo. Hosting setup is included in my price.",
    cv: ["WordPress developer and SEO specialist, 5 years, 15 small business sites.", ["wordpress", "seo", "html", "css", "google analytics"], ["Freelance WordPress developer, 2021-now", "Marketing assistant at a retail company, 2019-2021"], ["Bachelor Business Administration"], ["Dutch", "English", "Chinese"]],
  },
  "jerry@example.com": {
    bio: "Backend developer with experience in APIs and databases. I rarely do design, but I can build working pages with simple templates.",
    skills: ["node", "postgres", "express"],
    message: "I am more of a backend person, but I can handle a simple landing page using a template. I would keep it basic and reliable. I am not strong at visual design, so I would need your brand colours and logo.",
    cv: ["Backend developer, 6 years, APIs and databases. Limited front-end and design experience.", ["node", "postgres", "express", "docker", "rest apis"], ["Backend developer at a fintech company, 2020-now", "Junior developer at a government IT office, 2018-2020"], ["BSc Computer Science"], ["Dutch", "English"]],
  },
  "sunita@example.com": {
    bio: "Digital marketer and copywriter. I know what makes people click and call, and I write clear texts for small businesses. I can set the page up with a page builder.",
    skills: ["seo", "copywriting", "marketing", "canva"],
    message: "I can write the text, pick the photos and set up the page using a page builder like Wix or Carrd. I am not a programmer, but I know how to make a landing page convert visitors into customers. I can also run a small Facebook ad afterwards.",
    cv: ["Digital marketer and copywriter, 4 years, social media and landing page content.", ["seo", "copywriting", "marketing", "canva", "facebook ads"], ["Marketing specialist at a tourism company, 2021-now", "Social media freelancer, 2019-2021"], ["Bachelor Communication"], ["Dutch", "English"]],
  },
  "marvin@example.com": {
    bio: "Mobile and web developer with a strong focus on tourism and hospitality. I built a booking site for a guesthouse and a landing page for a river tour company. I work fast and communicate clearly.",
    skills: ["react", "node", "react native", "tailwind"],
    message: "Tour websites are my specialty. I have built a booking page for a guesthouse in Albina and a landing page for a river tour company, both responsive with photo galleries and a contact form. I am available immediately and can deliver in 5 days.",
    cv: ["Web and mobile developer, 5 years, specialised in tourism and hospitality sites.", ["react", "node", "react native", "tailwind", "firebase"], ["Freelance developer for tourism businesses, 2021-now: 8 sites", "Mobile developer at a startup, 2019-2021"], ["BSc Information Technology"], ["Dutch", "English", "Spanish"]],
  },
  "chantal@example.com": {
    bio: "Photographer and photo editor. I take professional pictures for tourism and food businesses and can provide images for the site. I have little web experience.",
    skills: ["photography", "photoshop", "lightroom"],
    message: "I can supply professional photos of your company for the page, which makes a big difference for a tour company. I do not build websites myself, but I can team up with a developer or help with the visuals.",
    cv: ["Photographer and editor, 7 years, tourism and food photography.", ["photography", "photoshop", "lightroom", "video editing"], ["Freelance photographer, 2018-now", "Photo editor for a travel magazine, 2016-2018"], ["Diploma Photography"], ["Dutch", "English"]],
  },
  "rohit@example.com": {
    bio: "Computer science student in my final year. Strong with Python and learning web development. Looking for a first paid project to build my portfolio.",
    skills: ["python", "html", "css", "javascript"],
    message: "I am a student looking for a first paid project. I have made a personal portfolio site and a small Flask app for school. I work carefully and will ask questions early. My price is low because I am still building experience.",
    cv: ["Computer science student, final year. Personal and school projects only, no client work yet.", ["python", "html", "css", "javascript", "flask"], ["School project: Flask web app for a library", "Personal portfolio website"], ["BSc Computer Science (in progress), Anton de Kom University"], ["Dutch", "English"]],
  },
  "esther@example.com": {
    bio: "Senior front-end developer with 8 years of experience. I build fast, responsive, accessible sites with React and Next.js and I take care of performance and SEO from the start. Several tourism and hospitality clients.",
    skills: ["react", "next", "tailwind", "typescript", "seo", "accessibility"],
    message: "This is exactly the kind of job I do every week. I would build it with Next.js and Tailwind, make it fully responsive and accessible, score 90+ on Lighthouse and deploy it for you on Vercel. Delivery in 3 to 5 days, with two revision rounds. References and live examples available.",
    cv: ["Senior front-end developer, 8 years, performance-focused sites for tourism and hospitality.", ["react", "next", "tailwind", "typescript", "seo", "accessibility", "vercel"], ["Senior front-end developer at a web agency, 2019-now: 30+ sites", "Front-end developer, freelance, 2016-2019"], ["BSc Information Technology"], ["Dutch", "English"]],
  },
};

const job = (await db.query(`select id from "Job" where title='Build a simple landing page'`)).rows[0].id;
let n = 0;
for (const [email, d] of Object.entries(data)) {
  const u = (await db.query(`select id from "User" where email=$1`, [email])).rows[0]?.id;
  if (!u) { console.log("missing user", email); continue; }
  await db.query(`update "User" set bio=$2, skills=$3, "updatedAt"=now() where id=$1`, [u, d.bio, d.skills]);
  await db.query(`update "JobApplication" set message=$3, "updatedAt"=now() where "jobId"=$1 and "userId"=$2`, [job, u, d.message]);
  const [summary, skills, exp, edu, lang] = d.cv;
  await db.query(
    `insert into "MatchProfile"(id,"userId","cvFileName","cvSummary","cvSkills","cvExperience","cvEducation","cvLanguages","cvUploadedAt","updatedAt")
     values($1,$2,$3,$4,$5,$6,$7,$8,now(),now())
     on conflict ("userId") do update set "cvFileName"=$3,"cvSummary"=$4,"cvSkills"=$5,"cvExperience"=$6,"cvEducation"=$7,"cvLanguages"=$8,"cvUploadedAt"=now(),"updatedAt"=now()`,
    [id(), u, `cv-${email.split("@")[0]}.pdf`, summary, skills, exp, edu, lang]);
  n++;
}
console.log("applicants enriched:", n);
console.log((await db.query(`select count(*) from "JobApplication" where "jobId"=$1`, [job])).rows[0]);
await db.end();

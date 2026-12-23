// Adds 20 varied applicants to Anita's jobs. Safe to re-run.
import "dotenv/config";
import pg from "pg";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
const db = new pg.Client({ connectionString: process.env.DIRECT_URL });
await db.connect();
const id = () => "c" + randomUUID().replace(/-/g, "").slice(0, 24);
const hash = await bcrypt.hash("password123", 12);
const anita = (await db.query(`select id from "User" where email='anita@example.com'`)).rows[0].id;
const jobs = (await db.query(`select id,title from "Job" where "creatorId"=$1`, [anita])).rows;
const J = t => jobs.find(j => j.title.includes(t)).id;
const tap = J("tap"), web = J("landing");

const people = [
  ["Miguel Sewdien", "miguel", "Frontend developer, loves clean UIs.", "Paramaribo", ["react", "css", "typescript"], web, "I have built 10+ landing pages and can deliver in a week."],
  ["Priya Jairam", "priya", "UX/UI designer turned developer.", "Paramaribo", ["figma", "html", "css"], web, "I can design and build it. Portfolio on request."],
  ["Dennis Kartodikromo", "dennis", "Self-taught web developer.", "Commewijne", ["javascript", "html"], web, "Cheap and fast, I need the experience."],
  ["Lisa Wong", "lisa", "WordPress freelancer.", "Paramaribo", ["wordpress", "seo"], web, "I can do it in WordPress with good SEO."],
  ["Jerry Abdoel", "jerry", "Backend developer.", "Wanica", ["node", "postgres"], web, "More of a backend person, but can handle a simple page."],
  ["Sunita Mohan", "sunita", "Digital marketer.", "Paramaribo", ["seo", "copywriting"], web, "I can write the text and set up the page."],
  ["Marvin Tolud", "marvin", "Mobile and web developer.", "Paramaribo", ["react", "node"], web, "Available immediately, tour websites are my specialty."],
  ["Chantal Brunings", "chantal", "Photographer and editor.", "Paramaribo", ["photography", "photoshop"], web, "I can supply photos for the tour company too."],
  ["Rohit Ganpat", "rohit", "Computer science student.", "Paramaribo", ["python", "html"], web, "Student looking for a first paid project."],
  ["Esther Lont", "esther", "Freelance front-end dev, 8 years.", "Lelydorp", ["react", "next", "tailwind"], web, "Fast, responsive and accessible sites."],
  ["Wilfred Amoksi", "wilfred", "Licensed plumber, 15 years.", "Wanica", ["plumbing", "repairs"], tap, "I can come tomorrow morning with all parts."],
  ["Ashwin Bhola", "ashwin", "General repairs and installations.", "Paramaribo", ["repairs", "plumbing"], tap, "Fair price, I can look at it today."],
  ["Gerda Pocorni", "gerda", "Handywoman, small home repairs.", "Wanica", ["repairs", "painting"], tap, "I fix taps and sinks regularly."],
  ["Ramon Sital", "ramon", "Electrician who also does plumbing.", "Wanica", ["electrical", "plumbing"], tap, "I can fix it and check your wiring too."],
  ["Joyce Linger", "joyce", "Cleaning and household services.", "Paramaribo", ["cleaning"], tap, "I'm not a plumber, but my husband is. Can he call you?"],
  ["Bryan Pansa", "bryan", "Apprentice plumber.", "Wanica", ["plumbing"], tap, "Cheap rate, supervised by my boss."],
  ["Farida Kasiram", "farida", "Home maintenance coordinator.", "Paramaribo", ["repairs", "project management"], tap, "I can send a team within 24 hours."],
  ["Otmar Nelom", "otmar", "Welder and metalworker.", "Wanica", ["welding", "repairs"], tap, "I can replace the pipe if the tap is not the problem."],
  ["Tamara Rijsdijk", "tamara", "Property manager.", "Paramaribo", ["repairs", "dutch"], tap, "I manage 20 homes and know reliable plumbers."],
  ["Vikash Dewdat", "vikash", "Plumbing and AC technician.", "Wanica", ["plumbing", "ac repair"], tap, "Available Thursday, 2 hours work."],
];
let added = 0;
for (const [name, slug, bio, loc, skills, job, msg] of people) {
  const email = `${slug}@example.com`;
  let u = (await db.query(`select id from "User" where email=$1`, [email])).rows[0]?.id;
  if (!u) {
    u = id();
    await db.query(`insert into "User"(id,name,email,"passwordHash",bio,location,skills,"updatedAt") values($1,$2,$3,$4,$5,$6,$7,now())`, [u, name, email, hash, bio, loc, skills]);
  }
  const r = await db.query(`insert into "JobApplication"(id,message,"jobId","userId","updatedAt") values($1,$2,$3,$4,now()) on conflict do nothing`, [id(), msg, job, u]);
  added += r.rowCount;
}
console.log("applications added:", added);
console.log((await db.query(`select j.title, count(*) from "JobApplication" a join "Job" j on j.id=a."jobId" where j."creatorId"=$1 group by 1`, [anita])).rows);
await db.end();

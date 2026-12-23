// Sample data for local development. Safe to re-run (skips existing emails).
import "dotenv/config";
import pg from "pg";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";

const db = new pg.Client({ connectionString: process.env.DIRECT_URL });
await db.connect();
const id = () => "c" + randomUUID().replace(/-/g, "").slice(0, 24);
const hash = await bcrypt.hash("password123", 12);

const users = [
  ["Admin User", "admin@example.com", true, "Site administrator.", "Paramaribo", []],
  ["Anita Ramdin", "anita@example.com", false, "Graphic designer who loves local brands.", "Paramaribo", ["design", "photoshop", "branding"]],
  ["Kevin Lie A Fo", "kevin@example.com", false, "Full-stack developer, 5 years of experience.", "Wanica", ["react", "typescript", "node"]],
  ["Shanti Doerga", "shanti@example.com", false, "Bookkeeper and admin support.", "Paramaribo", ["excel", "bookkeeping", "dutch"]],
  ["Ricardo Pinas", "ricardo@example.com", false, "Handyman: plumbing, painting, repairs.", "Lelydorp", ["plumbing", "painting", "repairs"]],
  ["Naomi Tjon", "naomi@example.com", false, "Student and freelance translator.", "Nickerie", ["translation", "english", "dutch"]],
];
const uid = {};
for (const [name, email, admin, bio, loc, skills] of users) {
  const ex = await db.query('select id from "User" where email=$1', [email]);
  if (ex.rows[0]) { uid[email] = ex.rows[0].id; continue; }
  uid[email] = id();
  await db.query(
    'insert into "User"(id,name,email,"passwordHash","isAdmin",bio,location,skills,"updatedAt") values($1,$2,$3,$4,$5,$6,$7,$8,now())',
    [uid[email], name, email, hash, admin, bio, loc, skills]);
}

const jobs = [
  ["Design a logo for a bakery", "Need a simple, modern logo and colour palette for a new bakery.", 400, "Paramaribo", ["design", "branding"], "shanti@example.com"],
  ["Fix leaking kitchen tap", "Tap leaks under the sink. Needs a plumber this week.", 150, "Wanica", ["plumbing", "repairs"], "anita@example.com"],
  ["Translate flyer Dutch to English", "One-page flyer, about 300 words.", 80, "Remote", ["translation", "dutch", "english"], "kevin@example.com"],
  ["Build a simple landing page", "One-page site for a small tour company, responsive.", 900, "Paramaribo", ["react", "typescript"], "anita@example.com"],
  ["Monthly bookkeeping for a shop", "Record sales and expenses in Excel, once a month.", 250, "Paramaribo", ["excel", "bookkeeping"], "ricardo@example.com"],
  ["Paint two bedrooms", "Interior painting, paint supplied.", 350, "Lelydorp", ["painting"], "naomi@example.com"],
];
const jobIds = [];
for (const [title, desc, budget, loc, skills, owner] of jobs) {
  const ex = await db.query('select id from "Job" where title=$1', [title]);
  if (ex.rows[0]) { jobIds.push(ex.rows[0].id); continue; }
  const j = id(); jobIds.push(j);
  await db.query('insert into "Job"(id,title,description,budget,location,skills,"creatorId","updatedAt") values($1,$2,$3,$4,$5,$6,$7,now())',
    [j, title, desc, budget, loc, skills, uid[owner]]);
}

const apps = [[0, "anita@example.com", "I can start tomorrow."], [3, "kevin@example.com", "Happy to build this."], [1, "ricardo@example.com", "I can come Thursday."]];
for (const [ji, who, msg] of apps) {
  await db.query('insert into "JobApplication"(id,message,"jobId","userId","updatedAt") values($1,$2,$3,$4,now()) on conflict do nothing',
    [id(), msg, jobIds[ji], uid[who]]);
}

const projects = [
  ["Local music app", "Building an app to promote Surinamese artists. Looking for collaborators.", "COLLABORATION", "kevin@example.com"],
  ["Intro to freelancing", "Mentorship for students starting out as freelancers.", "MENTORSHIP", "naomi@example.com"],
];
for (const [title, desc, type, owner] of projects) {
  const ex = await db.query('select 1 from "Project" where title=$1', [title]);
  if (ex.rows[0]) continue;
  await db.query('insert into "Project"(id,title,description,type,"creatorId","updatedAt") values($1,$2,$3,$4,$5,now())',
    [id(), title, desc, type, uid[owner]]);
}
const counts = await db.query('select (select count(*) from "User") u,(select count(*) from "Job") j,(select count(*) from "JobApplication") a,(select count(*) from "Project") p');
console.log(counts.rows[0]);
await db.end();

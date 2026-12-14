import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const required = [
  'public/images/portraits/1wb.png',
  'public/images/portraits/2wb.png',
  'public/images/portraits/3wb.png',
  'public/images/portraits/1.jpg',
  'public/images/portraits/2.jpg',
  'public/images/portraits/3.png',
  'public/models/face-textured.glb',
  'public/models/face-raw.glb',
  'public/models/body-textured.glb',
  'public/resumes/tamesh-bhave-resume.pdf',
  'public/resumes/tamesh-bhave-resume.jpg',
  'src/resume/Tamesh resume.pdf',
  'src/resume/Tamesh resume.jpeg',
];

let failed = false;
for (const file of required) {
  if (!existsSync(file)) {
    console.error(`MISSING ${file}`);
    failed = true;
  }
}

const certDir = 'src/assets/certificates';
const certs = readdirSync(certDir).filter((name) => /\.(png|jpe?g|webp|gif)$/i.test(name));
if (certs.length === 0) {
  console.error(`MISSING certificates in ${certDir}`);
  failed = true;
} else {
  console.log(`certificates: ${certs.length} found`);
}

if (failed) process.exit(1);
console.log('All required assets present.');

import 'dotenv/config';
import { copyFile, mkdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { connectDatabase } from '../config/db.js';
import { uploadDirectory } from '../config/uploads.js';
import Item from '../models/Item.js';
import User from '../models/User.js';

const publicServerUrl = (process.env.PUBLIC_SERVER_URL || `http://localhost:${process.env.PORT || 5000}`).replace(/\/+$/, '');
const assetsDirectory = fileURLToPath(new URL('../assets/', import.meta.url));

const demoUsers = [
  { name: 'Aarav Mehta', email: 'aarav.demo@findit.local', password: 'FindItDemo!2026' },
  { name: 'Mira Shah', email: 'mira.demo@findit.local', password: 'FindItDemo!2026' },
];

const demoReports = [
  {
    title: 'Navy canvas backpack', type: 'LOST', category: 'Bags',
    description: 'Navy canvas backpack with a yellow zipper pull. It contains a notebook and a water bottle.',
    city: 'Pune', area: 'Fergusson College library', additionalDetails: 'Last seen near the reading room on the ground floor.',
    owner: 'aarav.demo@findit.local', imageFilename: 'findit-demo-backpack.png',
    imageSource: path.join(assetsDirectory, 'findit-demo-backpack.png'),
  },
  {
    title: 'Silver wireless earbuds', type: 'FOUND', category: 'Electronics',
    description: 'A pair of silver wireless earbuds in a small charging case, found beside the east entrance.',
    city: 'Pune', area: 'Deccan Gymkhana', additionalDetails: 'Please describe the case sticker to claim them.',
    owner: 'mira.demo@findit.local', imageFilename: 'findit-demo-earbuds.png',
    imageSource: path.join(assetsDirectory, 'findit-demo-earbuds.png'),
  },
  {
    title: 'Blue student ID card', type: 'FOUND', category: 'Documents',
    description: 'Blue student identification card found after the afternoon lecture near the main steps.',
    city: 'Pune', area: 'Fergusson College main building', additionalDetails: 'Name and ID number are withheld for verification.',
    owner: 'mira.demo@findit.local', imageFilename: 'findit-demo-student-id.png',
    imageSource: path.join(assetsDirectory, 'findit-demo-student-id.png'),
  },
  {
    title: 'Black umbrella', type: 'LOST', category: 'Other',
    description: 'Compact black folding umbrella with a wooden handle, likely left in the campus cafe.',
    city: 'Pune', area: 'FC Road campus cafe', additionalDetails: 'Has a small red thread tied around the wrist strap.',
    owner: 'aarav.demo@findit.local', imageFilename: 'findit-demo-umbrella.png',
    imageSource: path.join(assetsDirectory, 'findit-demo-umbrella.png'),
  },
];

async function seedDemo() {
  await connectDatabase();

  const users = new Map();
  for (const details of demoUsers) {
    let user = await User.findOne({ email: details.email });
    if (!user) user = await User.create(details);
    users.set(details.email, user);
  }

  await mkdir(uploadDirectory, { recursive: true });

  const reportDate = new Date();
  reportDate.setDate(reportDate.getDate() - 2);
  for (const report of demoReports) {
    const user = users.get(report.owner);
    await copyFile(report.imageSource, path.join(uploadDirectory, report.imageFilename));
    const fields = {
      title: report.title,
      type: report.type,
      category: report.category,
      description: report.description,
      location: { city: report.city, area: report.area },
      date: reportDate,
      additionalDetails: report.additionalDetails,
      status: 'OPEN',
    };
    const imageUrl = `${publicServerUrl}/uploads/${report.imageFilename}`;
    await Item.findOneAndUpdate(
      { title: report.title, createdBy: user._id },
      {
        $set: { imageUrl, imageFilename: report.imageFilename },
        $setOnInsert: { ...fields, createdBy: user._id },
      },
      { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true },
    );
  }

  console.log(`Demo seed ready: ${demoUsers.length} users, ${demoReports.length} reports, and ${demoReports.length} images.`);
}

seedDemo()
  .catch((error) => {
    console.error('Demo seed failed:', error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    const mongoose = await import('mongoose');
    await mongoose.default.disconnect();
  });

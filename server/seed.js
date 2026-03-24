import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User.js';
import Team from './models/Team.js';
import Pulse from './models/Pulse.js';
// No need to hash here; the User pre-save hook will hash passwords

dotenv.config();

const seedDatabase = async () => {
  try {
    // 1. Connect to Database
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB for seeding...");

    // 2. Clear existing data (Optional - Be careful!)
    await User.deleteMany({});
    await Team.deleteMany({});
    await Pulse.deleteMany({});

    // 3. Create a Team
    const testTeam = await Team.create({
      name: "Alpha Developers",
      inviteCode: "123456"
    });

    // 4. Create Users (1 Admin, 3 Members)
    const plainPassword = "password123";

    const admin = await User.create({
      name: "Admin User",
      email: "admin@teampulse.com",
      password: plainPassword,
      role: "Admin",
      teamId: testTeam._id
    });

    const users = [];
    for (let i = 1; i <= 3; i++) {
      const user = await User.create({
        name: `Developer ${i}`,
        email: `dev${i}@teampulse.com`,
        password: plainPassword,
        role: "Member",
        teamId: testTeam._id
      });
      users.push(user);
    }

    // 5. Generate 7 Days of Pulse Data
    const moods = ['great', 'good', 'ok', 'low', 'struggling'];
    const blockersList = [
      "No blockers, feeling productive!",
      "Struggling with the new API integration.",
      "Too many meetings today.",
      "Internet issues are slowing me down.",
      "Waiting for code review feedback.",
      "Feeling a bit burnt out from the sprint."
    ];

    for (let d = 0; d < 7; d++) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      const dayKey = date.toISOString().split('T')[0];

      for (const user of [...users, admin]) {
        await Pulse.create({
          userId: user._id,
          teamId: testTeam._id,
          mood: moods[Math.floor(Math.random() * moods.length)],
          blockers: blockersList[Math.floor(Math.random() * blockersList.length)],
          dayKey: dayKey,
          createdAt: date
        });
      }
    }

    console.log("Database Seeded Successfully! Log in with dev1@teampulse.com / password123");
    process.exit();
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

seedDatabase();
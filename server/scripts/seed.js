const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const VolunteerProfile = require('../models/VolunteerProfile');
const Organization = require('../models/Organization');
const Opportunity = require('../models/Opportunity');
const Application = require('../models/Application');
const Match = require('../models/Match');
const Schedule = require('../models/Schedule');
const Task = require('../models/Task');
const ParticipationRecord = require('../models/ParticipationRecord');
const Feedback = require('../models/Feedback');
const Notification = require('../models/Notification');
const RecommendationAuditLog = require('../models/RecommendationAuditLog');

const seedData = async () => {
  console.log('[Seed] Seeding database with production demo data...');

  // 1. Clear existing records
  await User.deleteMany({});
  await VolunteerProfile.deleteMany({});
  await Organization.deleteMany({});
  await Opportunity.deleteMany({});
  await Application.deleteMany({});
  await Match.deleteMany({});
  await Schedule.deleteMany({});
  await Task.deleteMany({});
  await ParticipationRecord.deleteMany({});
  await Feedback.deleteMany({});
  await Notification.deleteMany({});
  await RecommendationAuditLog.deleteMany({});

  // 2. Create Admin User
  const adminUser = await User.create({
    name: 'Sarah Jenkins (Admin)',
    email: 'admin@volunteermatch.ai',
    password: 'Password123!',
    role: 'admin',
    status: 'active',
  });

  // 3. Create NGO Users & Organizations
  const ngo1User = await User.create({
    name: 'Green Earth Alliance',
    email: 'contact@greenearth.org',
    password: 'Password123!',
    role: 'ngo',
    status: 'active',
  });

  const ngo1 = await Organization.create({
    user: ngo1User._id,
    name: 'Green Earth Alliance',
    category: 'Environmental Conservation',
    mission: 'Restoring urban biodiversity through community afforestation and waste cleanup initiatives.',
    description: 'Green Earth Alliance is a grassroots non-profit dedicated to making urban spaces greener, cleaner, and ecologically resilient.',
    registrationNumber: 'NGO-ENV-2023-8891',
    website: 'https://greenearth.org',
    email: 'contact@greenearth.org',
    phone: '+91 98765 43210',
    location: { city: 'Bangalore', state: 'Karnataka', address: 'Indiranagar 100ft Road' },
    isVerified: true,
    verifiedAt: new Date(),
  });

  const ngo2User = await User.create({
    name: 'Hope Children Education Foundation',
    email: 'admin@hopechildren.org',
    password: 'Password123!',
    role: 'ngo',
    status: 'active',
  });

  const ngo2 = await Organization.create({
    user: ngo2User._id,
    name: 'Hope Children Education Foundation',
    category: 'Education & Literacy',
    mission: 'Bridging the digital divide and providing free foundational literacy and STEM mentoring to underprivileged students.',
    description: 'Empowering children from underserved communities with after-school tutoring, digital literacy, and creative arts workshops.',
    registrationNumber: 'NGO-EDU-2022-4412',
    website: 'https://hopechildren.org',
    email: 'admin@hopechildren.org',
    phone: '+91 98765 12345',
    location: { city: 'Mumbai', state: 'Maharashtra', address: 'Bandra West' },
    isVerified: true,
    verifiedAt: new Date(),
  });

  const ngo3User = await User.create({
    name: 'City Food Rescue Network',
    email: 'team@cityfoodrescue.org',
    password: 'Password123!',
    role: 'ngo',
    status: 'active',
  });

  const ngo3 = await Organization.create({
    user: ngo3User._id,
    name: 'City Food Rescue Network',
    category: 'Hunger & Poverty Relief',
    mission: 'Eliminating food waste and distributing nutritious meals to shelters and vulnerable families daily.',
    description: 'Recovering surplus meals from commercial kitchens, hotels, and events to combat hunger and reduce carbon emissions.',
    registrationNumber: 'NGO-HUN-2024-1102',
    website: 'https://cityfoodrescue.org',
    email: 'team@cityfoodrescue.org',
    phone: '+91 98765 77788',
    location: { city: 'Delhi', state: 'Delhi NCR', address: 'Connaught Place' },
    isVerified: true,
    verifiedAt: new Date(),
  });

  // 4. Create Volunteers
  const vol1User = await User.create({
    name: 'Rahul Sharma',
    email: 'rahul.sharma@gmail.com',
    password: 'Password123!',
    role: 'volunteer',
    status: 'active',
  });

  await VolunteerProfile.create({
    user: vol1User._id,
    headline: 'Environmental Campaign Organizer & Arborist Enthusiast',
    bio: 'Avid civic volunteer with 3 years experience organizing community tree plantations, cleanups, and waste segregation drives.',
    phone: '+91 91234 56789',
    location: { city: 'Bangalore', state: 'Karnataka', address: 'Koramangala 4th Block' },
    skills: [
      { name: 'Environmental Awareness', level: 'advanced' },
      { name: 'Event Management', level: 'intermediate' },
      { name: 'Communication', level: 'advanced' },
      { name: 'Team Coordination', level: 'advanced' },
    ],
    interests: ['Environmental Conservation', 'Community Outreach', 'Urban Forestry'],
    experienceYears: 3.0,
    preferredModes: ['on-site', 'hybrid'],
    availability: [
      { day: 'Saturday', slots: ['morning', 'afternoon'] },
      { day: 'Sunday', slots: ['morning'] },
    ],
    totalHoursServed: 42,
    completedActivitiesCount: 8,
    rating: 4.9,
    profileCompleted: true,
  });

  const vol2User = await User.create({
    name: 'Ananya Sen',
    email: 'ananya.sen@gmail.com',
    password: 'Password123!',
    role: 'volunteer',
    status: 'active',
  });

  await VolunteerProfile.create({
    user: vol2User._id,
    headline: 'Computer Science Student & STEM Youth Mentor',
    bio: 'Passionate about teaching programming to school students and organizing coding workshops for underprivileged youth.',
    phone: '+91 92345 67890',
    location: { city: 'Mumbai', state: 'Maharashtra', address: 'Powai' },
    skills: [
      { name: 'Python', level: 'advanced' },
      { name: 'Teaching', level: 'intermediate' },
      { name: 'Web Development', level: 'intermediate' },
      { name: 'Public Speaking', level: 'intermediate' },
    ],
    interests: ['Education & Literacy', 'Technology & STEM', 'Youth Empowerment'],
    experienceYears: 1.5,
    preferredModes: ['remote', 'hybrid'],
    availability: [
      { day: 'Saturday', slots: ['afternoon', 'evening'] },
      { day: 'Sunday', slots: ['morning', 'afternoon'] },
    ],
    totalHoursServed: 28,
    completedActivitiesCount: 5,
    rating: 4.8,
    profileCompleted: true,
  });

  const vol3User = await User.create({
    name: 'Aisha Patel',
    email: 'aisha.patel@gmail.com',
    password: 'Password123!',
    role: 'volunteer',
    status: 'active',
  });

  await VolunteerProfile.create({
    user: vol3User._id,
    headline: 'Nutritionist & Food Drive Coordinator',
    bio: 'Dedicated to community health and zero food waste. Experienced in coordinating food packing and shelter delivery.',
    phone: '+91 93456 78901',
    location: { city: 'Delhi', state: 'Delhi NCR', address: 'Vasant Kunj' },
    skills: [
      { name: 'Food Safety', level: 'advanced' },
      { name: 'Logistics', level: 'intermediate' },
      { name: 'First Aid', level: 'intermediate' },
      { name: 'Customer Service', level: 'intermediate' },
    ],
    interests: ['Hunger & Poverty Relief', 'Healthcare & Wellness'],
    experienceYears: 2.0,
    preferredModes: ['on-site', 'hybrid'],
    availability: [
      { day: 'Friday', slots: ['evening'] },
      { day: 'Saturday', slots: ['morning', 'afternoon'] },
    ],
    totalHoursServed: 35,
    completedActivitiesCount: 6,
    rating: 5.0,
    profileCompleted: true,
  });

  // 5. Create Opportunities
  const opp1 = await Opportunity.create({
    organization: ngo1._id,
    title: 'Urban Afforestation & Native Tree Planting Drive',
    description: 'Join Green Earth Alliance in planting 500 indigenous saplings in Bangalore city outskirts. Volunteers will help dig pits, plant saplings, install protective guards, and coordinate community groups.',
    category: 'Environmental Conservation',
    requiredSkills: ['Team Coordination', 'Environmental Awareness'],
    optionalSkills: ['Event Management', 'First Aid'],
    experienceLevel: 'intermediate',
    workingMode: 'on-site',
    location: { city: 'Bangalore', state: 'Karnataka', address: 'Bannerghatta Agro-Park' },
    startDate: new Date(Date.now() + 86400000 * 3),
    endDate: new Date(Date.now() + 86400000 * 4),
    scheduleTime: 'Saturdays 08:30 AM - 12:30 PM',
    scheduleSlots: [{ day: 'Saturday', slots: ['morning'] }],
    capacity: 20,
    enrolledCount: 12,
    status: 'active',
  });

  const opp2 = await Opportunity.create({
    organization: ngo1._id,
    title: 'Lake Shoreline Cleanup & Waste Segregation Campaign',
    description: 'Mobilizing community volunteers to clean Bellandur Lake shoreline, segregating plastic waste for recycling and measuring water quality metrics.',
    category: 'Environmental Conservation',
    requiredSkills: ['Communication', 'Environmental Awareness'],
    optionalSkills: ['Photography'],
    experienceLevel: 'beginner',
    workingMode: 'on-site',
    location: { city: 'Bangalore', state: 'Karnataka', address: 'Bellandur Lake Viewpoint' },
    startDate: new Date(Date.now() + 86400000 * 7),
    scheduleTime: 'Sundays 07:00 AM - 10:30 AM',
    scheduleSlots: [{ day: 'Sunday', slots: ['morning'] }],
    capacity: 30,
    enrolledCount: 18,
    status: 'active',
  });

  const opp3 = await Opportunity.create({
    organization: ngo2._id,
    title: 'Weekend Python & Scratch Coding Camp for Kids',
    description: 'Mentor bright middle school students from low-income families in foundational programming logic, web development basics, and game creation in Scratch.',
    category: 'Education & Literacy',
    requiredSkills: ['Python', 'Teaching'],
    optionalSkills: ['Web Development', 'Curriculum Design'],
    experienceLevel: 'intermediate',
    workingMode: 'hybrid',
    location: { city: 'Mumbai', state: 'Maharashtra', address: 'Hope Learning Hub, Powai' },
    startDate: new Date(Date.now() + 86400000 * 5),
    scheduleTime: 'Saturdays 02:00 PM - 05:00 PM',
    scheduleSlots: [{ day: 'Saturday', slots: ['afternoon'] }],
    capacity: 8,
    enrolledCount: 5,
    status: 'active',
  });

  const opp4 = await Opportunity.create({
    organization: ngo2._id,
    title: 'Remote Digital Literacy Tutor for High Schoolers',
    description: 'Conduct 1-on-1 virtual mentoring sessions teaching basic computer literacy, Google Docs, spreadsheet skills, and safe internet navigation.',
    category: 'Education & Literacy',
    requiredSkills: ['Teaching', 'Communication'],
    optionalSkills: ['English Fluency'],
    experienceLevel: 'beginner',
    workingMode: 'remote',
    location: { city: 'Mumbai' },
    startDate: new Date(Date.now() + 86400000 * 2),
    scheduleTime: 'Flexible Weekend Slots',
    scheduleSlots: [
      { day: 'Saturday', slots: ['afternoon', 'evening'] },
      { day: 'Sunday', slots: ['afternoon'] },
    ],
    capacity: 15,
    enrolledCount: 9,
    status: 'active',
  });

  const opp5 = await Opportunity.create({
    organization: ngo3._id,
    title: 'Night Food Rescue & Shelter Distribution Driver',
    description: 'Assist our logistics teams in collecting surplus banquet meals, checking thermal food safety, packaging boxes, and distributing hot meals to night shelters.',
    category: 'Hunger & Poverty Relief',
    requiredSkills: ['Food Safety', 'Logistics'],
    optionalSkills: ['First Aid', 'Driving'],
    experienceLevel: 'intermediate',
    workingMode: 'on-site',
    location: { city: 'Delhi', state: 'Delhi NCR', address: 'Central Distribution Depot, Connaught Place' },
    startDate: new Date(Date.now() + 86400000 * 1),
    scheduleTime: 'Fridays & Saturdays 07:00 PM - 10:30 PM',
    scheduleSlots: [
      { day: 'Friday', slots: ['evening'] },
      { day: 'Saturday', slots: ['evening'] },
    ],
    capacity: 10,
    enrolledCount: 6,
    status: 'active',
  });

  // 6. Create Pre-seeded Applications
  const app1 = await Application.create({
    opportunity: opp1._id,
    volunteer: vol1User._id,
    organization: ngo1._id,
    personalStatement: 'I have led 5 community plantation drives in Bangalore and look forward to contributing.',
    status: 'approved',
    reviewedAt: new Date(Date.now() - 86400000),
    notes: 'Outstanding background in forestry management.',
  });

  const app2 = await Application.create({
    opportunity: opp3._id,
    volunteer: vol2User._id,
    organization: ngo2._id,
    personalStatement: 'As a CS student, teaching Python to children is my greatest passion.',
    status: 'approved',
    reviewedAt: new Date(Date.now() - 86400000 * 2),
    notes: 'Excellent programming test scores.',
  });

  const app3 = await Application.create({
    opportunity: opp5._id,
    volunteer: vol3User._id,
    organization: ngo3._id,
    personalStatement: 'Trained nutritionist eager to assist in meal hygiene and safe packaging.',
    status: 'shortlisted',
    reviewedAt: new Date(),
  });

  // 7. Create Pre-seeded Matches with Scores
  await Match.create({
    volunteer: vol1User._id,
    opportunity: opp1._id,
    compatibilityScore: 92.5,
    confidence: 88.0,
    breakdown: {
      skillsScore: 95.0,
      interestScore: 100.0,
      availabilityScore: 90.0,
      experienceScore: 100.0,
      locationScore: 100.0,
      workingModeScore: 100.0,
      preferencesScore: 85.0,
    },
    matchedSkills: ['Environmental Awareness', 'Team Coordination', 'Event Management'],
    missingSkills: [],
    recommendedSkills: ['First Aid certification'],
    aiExplanation: 'Rahul Sharma is a 92.5% match for Urban Afforestation Drive because he possesses verified capabilities in Environmental Awareness and Team Coordination with matching Saturday morning availability.',
    status: 'accepted',
    feedbackAction: 'hired',
  });

  await Match.create({
    volunteer: vol2User._id,
    opportunity: opp3._id,
    compatibilityScore: 94.0,
    confidence: 86.0,
    breakdown: {
      skillsScore: 100.0,
      interestScore: 100.0,
      availabilityScore: 90.0,
      experienceScore: 90.0,
      locationScore: 100.0,
      workingModeScore: 95.0,
      preferencesScore: 80.0,
    },
    matchedSkills: ['Python', 'Teaching', 'Web Development'],
    missingSkills: ['Curriculum Design'],
    recommendedSkills: ['Explore interactive youth pedagogy'],
    aiExplanation: 'Ananya Sen matches 94.0% with the Python Coding Camp. Her programming background and weekend availability directly align with student teaching needs.',
    status: 'accepted',
    feedbackAction: 'hired',
  });

  await Match.create({
    volunteer: vol3User._id,
    opportunity: opp5._id,
    compatibilityScore: 89.0,
    confidence: 85.0,
    breakdown: {
      skillsScore: 90.0,
      interestScore: 95.0,
      availabilityScore: 85.0,
      experienceScore: 90.0,
      locationScore: 90.0,
      workingModeScore: 100.0,
      preferencesScore: 80.0,
    },
    matchedSkills: ['Food Safety', 'Logistics'],
    missingSkills: ['Driving'],
    recommendedSkills: ['Commercial food distribution logistics'],
    aiExplanation: 'Aisha Patel brings certified nutrition and food safety skills that match City Food Rescue needs with Friday evening availability.',
    status: 'recommended',
    feedbackAction: 'shortlisted',
  });

  // 8. Create Schedules
  await Schedule.create({
    opportunity: opp1._id,
    volunteer: vol1User._id,
    organization: ngo1._id,
    title: 'Tree Planting Shift A',
    date: new Date(Date.now() + 86400000 * 3),
    startTime: '08:30',
    endTime: '12:30',
    status: 'confirmed',
  });

  await Schedule.create({
    opportunity: opp3._id,
    volunteer: vol2User._id,
    organization: ngo2._id,
    title: 'Python Camp Session 1',
    date: new Date(Date.now() + 86400000 * 5),
    startTime: '14:00',
    endTime: '17:00',
    status: 'confirmed',
  });

  // 9. Create Tasks
  await Task.create({
    opportunity: opp1._id,
    volunteer: vol1User._id,
    organization: ngo1._id,
    title: 'Inspect Tree Guards & Tool Inventory',
    description: 'Ensure 50 sapling protectors and digging spades are loaded in depot truck.',
    dueDate: new Date(Date.now() + 86400000 * 2),
    priority: 'high',
    status: 'in_progress',
  });

  await Task.create({
    opportunity: opp3._id,
    volunteer: vol2User._id,
    organization: ngo2._id,
    title: 'Prepare Scratch Loops Exercise Handouts',
    description: 'Print 15 worksheets on coding logic and conditional loops for students.',
    dueDate: new Date(Date.now() + 86400000 * 4),
    priority: 'medium',
    status: 'todo',
  });

  // 10. Create Feedback & Audit Logs
  await Feedback.create({
    opportunity: opp1._id,
    fromUser: vol1User._id,
    organization: ngo1._id,
    rating: 5,
    comment: 'Incredible organization! Green Earth team supplied excellent tools and sapling guidance. Loved working with the community.',
    sentiment: 'positive',
    aiKeywords: ['organization', 'sapling', 'community', 'tools'],
  });

  await RecommendationAuditLog.create({
    volunteerId: String(vol1User._id),
    opportunityId: String(opp1._id),
    weightsUsed: { skills: 0.30, interest: 0.20, availability: 0.15, experience: 0.10, location: 0.10, workingMode: 0.10, preferences: 0.05 },
    compatibilityScore: 92.5,
    confidenceScore: 88.0,
    modelEngineVersion: 'Python-Weighted-Engine-1.0',
    auditPassed: true,
  });

  console.log('[Seed] Database successfully seeded with demo accounts!');
};

if (require.main === module) {
  const { connectDB, disconnectDB } = require('../config/db');
  (async () => {
    await connectDB();
    await seedData();
    await disconnectDB();
    process.exit(0);
  })();
}

module.exports = seedData;

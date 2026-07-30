/**
 * seed_data.js — Full KrishiYug Database Seeder
 * Seeds: Admin, Insurance Company, Insurance Officer, Farmers, Policies, Policy Purchases, Claims, Notifications
 *
 * Run: node seed_data.js
 */

import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/user.model.js';

dotenv.config({ path: './.env' });

// ── Dynamic model imports (models use mongoose.model internally) ─────────────
const { default: Policy }         = await import('./src/models/policy.model.js');
const { default: PolicyPurchase } = await import('./src/models/policyPurchase.model.js');
const { default: Claim }          = await import('./src/models/claim.model.js');
const { default: Notification }   = await import('./src/models/notification.model.js');

// ─────────────────────────────────────────────────────────────────────────────

async function seed() {
  await mongoose.connect(process.env.MONGO_URI, { dbName: 'krishiyug' });
  console.log('✅ Connected to MongoDB — krishiyug DB');

  // ── 1. Admin ──────────────────────────────────────────────────────────────
  let admin = await User.findOne({ role: 'admin' });
  if (!admin) {
    admin = await User.create({
      name: 'Super Admin',
      email: 'admin@krishiyug.com',
      phoneNumber: '9800000000',
      password: 'AdminPassword123!',
      role: 'admin',
      status: 'active',
    });
    console.log('  ✅ Admin created:', admin.email);
  } else {
    console.log('  ℹ️  Admin already exists:', admin.email);
  }

  // ── 2. Insurance Company ─────────────────────────────────────────────────
  let insCompany = await User.findOne({ phoneNumber: '9847226990' });
  if (!insCompany) {
    insCompany = await User.create({
      name: 'Alpha Insurance Ltd',
      phoneNumber: '9847226990',
      password: 'InsurancePass123!',
      role: 'insurance_company',
      companyName: 'Alpha Insurance Ltd',
      status: 'active',
    });
    console.log('  ✅ Insurance company created:', insCompany.name);
  } else {
    console.log('  ℹ️  Insurance company already exists:', insCompany.name);
  }

  // ── 3. Insurance Officer ─────────────────────────────────────────────────
  let insOfficer = await User.findOne({ phoneNumber: '9841110000' });
  if (!insOfficer) {
    insOfficer = await User.create({
      name: 'Insurance Officer Sharma',
      phoneNumber: '9841110000',
      password: 'OfficerPass123!',
      role: 'insurance_agent',
      status: 'active',
    });
    console.log('  ✅ Insurance officer created:', insOfficer.name);
  } else {
    console.log('  ℹ️  Insurance officer already exists:', insOfficer.name);
  }

  // ── 4. Farmers ────────────────────────────────────────────────────────────
  const farmersData = [
    {
      name: 'Ram Bahadur Thapa',
      phoneNumber: '9841000001',
      password: 'Farmer@1234',
      role: 'farmer',
      status: 'active',
      farmerDetails: {
        farmType: 'crop',
        farmSize: 5,
        cropTypes: ['Paddy', 'Wheat'],
        location: { district: 'Morang', village: 'Biratnagar', palika: 'Biratnagar-3', ward: '3', lat: 26.4525, lng: 87.2718 },
      },
    },
    {
      name: 'Sita Devi Rai',
      phoneNumber: '9841000002',
      password: 'Farmer@1234',
      role: 'farmer',
      status: 'active',
      farmerDetails: {
        farmType: 'crop',
        farmSize: 3,
        cropTypes: ['Maize', 'Vegetables'],
        location: { district: 'Sunsari', village: 'Dharan', palika: 'Dharan-5', ward: '5', lat: 26.8126, lng: 87.2832 },
      },
    },
    {
      name: 'Hari Prasad Adhikari',
      phoneNumber: '9841000003',
      password: 'Farmer@1234',
      role: 'farmer',
      status: 'active',
      farmerDetails: {
        farmType: 'livestock',
        farmSize: 2,
        cropTypes: [],
        location: { district: 'Kaski', village: 'Pokhara', palika: 'Pokhara-11', ward: '11', lat: 28.2096, lng: 83.9856 },
      },
    },
  ];

  const farmers = [];
  for (const fd of farmersData) {
    let farmer = await User.findOne({ phoneNumber: fd.phoneNumber });
    if (!farmer) {
      farmer = await User.create(fd);
      console.log('  ✅ Farmer created:', farmer.name);
    } else {
      console.log('  ℹ️  Farmer already exists:', farmer.name);
    }
    farmers.push(farmer);
  }

  // ── 5. Policies ───────────────────────────────────────────────────────────
  const policiesData = [
    {
      name: 'Paddy Crop Shield',
      description: 'Comprehensive coverage for paddy crops against flood, drought, and pest damage.',
      premium: 1500,
      coverageAmount: 50000,
      policyType: 'crop',
      applicableRegions: ['Morang', 'Sunsari', 'Jhapa'],
      insuranceCompanyId: insCompany._id,
      isActive: true,
    },
    {
      name: 'Wheat Saver Plan',
      description: 'Protection plan for wheat farmers covering hailstorm and drought losses.',
      premium: 1200,
      coverageAmount: 40000,
      policyType: 'crop',
      applicableRegions: ['Kaski', 'Sitanagar', 'Chitwan'],
      insuranceCompanyId: insCompany._id,
      isActive: true,
    },
    {
      name: 'Multi-Crop Weather Guard',
      description: 'Covers multiple crops including maize, vegetables, and lentils against adverse weather.',
      premium: 2000,
      coverageAmount: 80000,
      policyType: 'weather',
      applicableRegions: ['Morang', 'Kaski', 'Kathmandu'],
      insuranceCompanyId: insCompany._id,
      isActive: true,
    },
    {
      name: 'Livestock Guardian',
      description: 'Insurance for cattle, goats, and poultry against disease and natural disasters.',
      premium: 2500,
      coverageAmount: 100000,
      policyType: 'livestock',
      applicableRegions: ['Morang', 'Sunsari', 'Kaski'],
      insuranceCompanyId: insCompany._id,
      isActive: true,
    },
    {
      name: 'Basic Crop Cover',
      description: 'Entry-level crop insurance for small farmers with minimum land holdings.',
      premium: 800,
      coverageAmount: 25000,
      policyType: 'crop',
      applicableRegions: ['Morang'],
      insuranceCompanyId: insCompany._id,
      isActive: false, // inactive to demonstrate toggle feature
    },
  ];

  const policies = [];
  for (const pd of policiesData) {
    let policy = await Policy.findOne({ name: pd.name });
    if (!policy) {
      policy = await Policy.create(pd);
      console.log('  ✅ Policy created:', policy.name);
    } else {
      console.log('  ℹ️  Policy already exists:', policy.name);
    }
    policies.push(policy);
  }

  // ── 6. Policy Purchases ───────────────────────────────────────────────────
  const purchasesData = [
    {
      farmerId:  farmers[0]._id,
      policyId:  policies[0]._id,
      paymentStatus: 'completed',
      status: 'approved',
      transactionUuid: `TXN-SEED-001-${Date.now()}`,
      applicationDetails: {
        farmSize: 5,
        cropTypes: ['Paddy'],
        citizenshipNumber: 'MO-12345',
        wardNumber: '3',
        municipalityName: 'Biratnagar',
        landOwnershipNo: 'LO-001',
        bankName: 'NIC Asia',
        bankAccountNo: '1234567890',
        nomineeName: 'Parbati Thapa',
        nomineePhone: '9841000099',
      },
      esewaDetails: { transactionCode: 'SEED001', totalAmount: 1500, productCode: 'EPAYTEST', verifiedAt: new Date() },
    },
    {
      farmerId:  farmers[1]._id,
      policyId:  policies[2]._id,
      paymentStatus: 'pending',
      status: 'pending',
      transactionUuid: `TXN-SEED-002-${Date.now()}`,
      applicationDetails: {
        farmSize: 3,
        cropTypes: ['Maize', 'Vegetables'],
        citizenshipNumber: 'SU-67890',
        wardNumber: '5',
        municipalityName: 'Dharan',
        landOwnershipNo: 'LO-002',
        bankName: 'Laxmi Bank',
        bankAccountNo: '0987654321',
        nomineeName: 'Babu Rai',
        nomineePhone: '9841000088',
      },
    },
    {
      farmerId:  farmers[2]._id,
      policyId:  policies[3]._id,
      paymentStatus: 'completed',
      status: 'admin_verified',
      transactionUuid: `TXN-SEED-003-${Date.now()}`,
      applicationDetails: {
        farmSize: 2,
        cropTypes: [],
        citizenshipNumber: 'KA-11111',
        wardNumber: '11',
        municipalityName: 'Pokhara',
        landOwnershipNo: 'LO-003',
        bankName: 'Nabil Bank',
        bankAccountNo: '1122334455',
        nomineeName: 'Kamala Adhikari',
        nomineePhone: '9841000077',
      },
      esewaDetails: { transactionCode: 'SEED003', totalAmount: 2500, productCode: 'EPAYTEST', verifiedAt: new Date() },
    },
  ];

  const purchases = [];
  for (const pd of purchasesData) {
    const existing = await PolicyPurchase.findOne({ transactionUuid: pd.transactionUuid.split('-').slice(0, 3).join('-') }).lean();
    const purchase = await PolicyPurchase.create(pd);
    console.log('  ✅ Policy purchase created for farmer:', purchase.farmerId);
    purchases.push(purchase);
  }

  // ── 7. Claims ─────────────────────────────────────────────────────────────
  const claimsData = [
    {
      farmerId:   farmers[0]._id,
      policyId:   policies[0]._id,
      purchaseId: purchases[0]._id,
      description: 'Heavy flooding on July 15th destroyed approximately 60% of paddy crop.',
      damageType: 'Flood',
      estimatedLoss: 30000,
      status: 'admin_verified',
      adminRemarks: 'Site inspection confirmed flood damage.',
      insuranceCompanyId: insCompany._id,
    },
    {
      farmerId:   farmers[1]._id,
      policyId:   policies[2]._id,
      purchaseId: purchases[1]._id,
      description: 'Hailstorm on July 20th destroyed maize crop. Requesting compensation.',
      damageType: 'Hailstorm',
      estimatedLoss: 18000,
      status: 'pending',
      insuranceCompanyId: insCompany._id,
    },
    {
      farmerId:   farmers[2]._id,
      policyId:   policies[3]._id,
      purchaseId: purchases[2]._id,
      description: 'Foot and mouth disease affected 5 cattle. Veterinary report attached.',
      damageType: 'Disease',
      tagNumber: 'TAG-998877',
      estimatedLoss: 45000,
      status: 'refund_approved',
      adminRemarks: 'Veterinary documents verified.',
      insuranceDecision: 'approved',
      insuranceRemarks: 'Claim approved per livestock policy terms.',
      insuranceCompanyId: insCompany._id,
    },
  ];

  for (const cd of claimsData) {
    const claim = await Claim.create(cd);
    console.log('  ✅ Claim created:', claim.damageType, '— Status:', claim.status);

    // Create matching notification
    await Notification.create({
      userId:  cd.farmerId,
      title:   `Claim ${cd.status === 'approved' ? 'Approved' : cd.status === 'pending' ? 'Submitted' : 'Under Review'}`,
      message: `Your ${cd.damageType} claim for ₹${cd.estimatedLoss.toLocaleString()} is ${cd.status.replace('_', ' ')}.`,
      type:    cd.status === 'approved' ? 'success' : 'info',
      isRead:  false,
    });
  }

  console.log('\n🎉 Seeding complete!\n');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  USERS');
  console.log('  Admin         : admin@krishiyug.com / AdminPassword123!');
  console.log('  Insurance Co  : 9847226990 / InsurancePass123!');
  console.log('  Ins Officer   : 9841110000 / OfficerPass123!');
  console.log('  Farmer 1      : 9841000001 / Farmer@1234');
  console.log('  Farmer 2      : 9841000002 / Farmer@1234');
  console.log('  Farmer 3      : 9841000003 / Farmer@1234');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  SWAGGER DOCS  : http://localhost:3000/api-docs');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seeding failed:', err.message);
  console.error(err);
  process.exit(1);
});

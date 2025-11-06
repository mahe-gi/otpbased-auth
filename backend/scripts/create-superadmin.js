#!/usr/bin/env node

/**
 * Create First SuperAdmin User
 * 
 * This script helps you create the initial superadmin user
 * Run this after setting up the database
 */

import { PrismaClient } from '@prisma/client';
import readline from 'readline';

const prisma = new PrismaClient();

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(query) {
  return new Promise((resolve) => {
    rl.question(query, resolve);
  });
}

async function createSuperAdmin() {
  console.log('\n🔐 Create First SuperAdmin User\n');
  console.log('This user will have full access to the system.\n');

  try {
    // Get user details
    const name = await question('Enter name: ');
    const email = await question('Enter email: ');

    if (!name || !email) {
      console.error('❌ Name and email are required');
      process.exit(1);
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.error('❌ Invalid email format');
      process.exit(1);
    }

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      console.error(`❌ User with email ${email} already exists`);
      process.exit(1);
    }

    // Create user
    const user = await prisma.user.create({
      data: {
        name,
        email,
        role: 'superadmin',
        isActive: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
      },
    });

    console.log('\n✅ SuperAdmin user created successfully!\n');
    console.log('User Details:');
    console.log('─────────────────────────────────────');
    console.log(`ID:         ${user.id}`);
    console.log(`Name:       ${user.name}`);
    console.log(`Email:      ${user.email}`);
    console.log(`Role:       ${user.role}`);
    console.log(`Created:    ${user.createdAt}`);
    console.log('─────────────────────────────────────\n');
    console.log('Next steps:');
    console.log('1. Configure AWS SES credentials in .env');
    console.log('2. Start the server: npm run dev');
    console.log('3. Request OTP: POST /api/auth/request-otp');
    console.log(`   Body: { "email": "${email}" }`);
    console.log('4. Check your email for the OTP code');
    console.log('5. Verify OTP: POST /api/auth/verify-otp');
    console.log(`   Body: { "email": "${email}", "otp": "123456" }\n`);

  } catch (error) {
    console.error('❌ Error creating user:', error.message);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
    rl.close();
  }
}

createSuperAdmin();

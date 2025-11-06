#!/usr/bin/env node

/**
 * Quick Test Script for OTP Authentication System
 * 
 * This script helps you test the authentication flow
 * Make sure your server is running and .env is configured
 */

const BASE_URL = 'http://localhost:3025/api';

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
};

const log = {
  success: (msg) => console.log(`${colors.green}✓ ${msg}${colors.reset}`),
  error: (msg) => console.log(`${colors.red}✗ ${msg}${colors.reset}`),
  info: (msg) => console.log(`${colors.blue}ℹ ${msg}${colors.reset}`),
  warn: (msg) => console.log(`${colors.yellow}⚠ ${msg}${colors.reset}`),
  title: (msg) => console.log(`\n${colors.bright}${colors.blue}${msg}${colors.reset}\n`),
};

async function makeRequest(method, endpoint, body = null, token = null) {
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const options = {
    method,
    headers,
  };

  if (body) {
    options.body = JSON.stringify(body);
  }

  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, options);
    const data = await response.json();
    return { status: response.status, data };
  } catch (error) {
    return { error: error.message };
  }
}

async function testHealthCheck() {
  log.title('1. Health Check');
  const result = await makeRequest('GET', '/health');
  
  if (result.data?.success) {
    log.success('Server is running');
    console.log(JSON.stringify(result.data, null, 2));
  } else {
    log.error('Server is not responding');
  }
}

async function testRequestOTP(email) {
  log.title('2. Request OTP');
  log.info(`Requesting OTP for: ${email}`);
  
  const result = await makeRequest('POST', '/auth/request-otp', { email });
  
  if (result.data?.success) {
    log.success('OTP sent successfully!');
    console.log(JSON.stringify(result.data, null, 2));
    log.warn('Check your email for the OTP code');
  } else {
    log.error('Failed to send OTP');
    console.log(JSON.stringify(result.data, null, 2));
  }
}

async function testVerifyOTP(email, otp) {
  log.title('3. Verify OTP');
  log.info(`Verifying OTP for: ${email}`);
  
  const result = await makeRequest('POST', '/auth/verify-otp', { email, otp });
  
  if (result.data?.success) {
    log.success('Login successful!');
    console.log(JSON.stringify(result.data, null, 2));
    return result.data.data.token;
  } else {
    log.error('OTP verification failed');
    console.log(JSON.stringify(result.data, null, 2));
    return null;
  }
}

async function testGetCurrentUser(token) {
  log.title('4. Get Current User (Protected Route)');
  
  const result = await makeRequest('GET', '/auth/me', null, token);
  
  if (result.data?.success) {
    log.success('User data retrieved');
    console.log(JSON.stringify(result.data, null, 2));
  } else {
    log.error('Failed to get user data');
    console.log(JSON.stringify(result.data, null, 2));
  }
}

async function testGetUsers(token) {
  log.title('5. Get All Users (Protected - Manager/SuperAdmin only)');
  
  const result = await makeRequest('GET', '/users', null, token);
  
  if (result.data?.success) {
    log.success('Users retrieved');
    console.log(JSON.stringify(result.data, null, 2));
  } else {
    log.error('Failed to get users');
    console.log(JSON.stringify(result.data, null, 2));
  }
}

async function main() {
  console.clear();
  log.title('🔐 OTP Authentication System - Test Script');
  
  // Get email from command line args
  const email = process.argv[2];
  const otp = process.argv[3];
  
  if (!email) {
    log.error('Please provide an email address');
    log.info('Usage: node test-auth.js <email> [otp]');
    log.info('Example: node test-auth.js admin@example.com');
    log.info('         node test-auth.js admin@example.com 123456');
    process.exit(1);
  }
  
  // Test 1: Health Check
  await testHealthCheck();
  
  // Test 2: Request OTP
  await testRequestOTP(email);
  
  // If OTP provided, continue with verification
  if (otp) {
    // Test 3: Verify OTP
    const token = await testVerifyOTP(email, otp);
    
    if (token) {
      // Test 4: Get Current User
      await testGetCurrentUser(token);
      
      // Test 5: Get All Users (may fail if not manager/superadmin)
      await testGetUsers(token);
      
      log.title('✅ Testing Complete!');
      log.info(`Your JWT Token (save this for future requests):`);
      console.log(`\n${colors.bright}${token}${colors.reset}\n`);
    }
  } else {
    log.warn('\nOTP not provided. After receiving the OTP email, run:');
    log.info(`node test-auth.js ${email} <OTP-CODE>`);
  }
}

// Run the tests
main().catch((error) => {
  log.error(`Test failed: ${error.message}`);
  console.error(error);
  process.exit(1);
});

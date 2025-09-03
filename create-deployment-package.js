#!/usr/bin/env node

import { execSync } from 'child_process';
import { existsSync, rmSync, mkdirSync, copyFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = join(__filename, '..');

console.log('📦 Creating deployment package...');

try {
  // Create deployment directory
  const deployDir = join(__dirname, 'deployment');
  if (existsSync(deployDir)) {
    rmSync(deployDir, { recursive: true, force: true });
  }
  mkdirSync(deployDir, { recursive: true });

  // Build executable first
  console.log('🔨 Building executable...');
  execSync('npm run build:exe', { stdio: 'inherit' });

  // Copy executable
  const platform = process.platform;
  let executableName;
  
  if (platform === 'win32') {
    executableName = 'auth-service.exe';
  } else if (platform === 'linux') {
    executableName = 'auth-service-linux';
  } else if (platform === 'darwin') {
    executableName = 'auth-service-macos';
  } else {
    throw new Error(`Unsupported platform: ${platform}`);
  }

  const executablePath = join(__dirname, 'dist', executableName);
  if (existsSync(executablePath)) {
    copyFileSync(executablePath, join(deployDir, executableName));
    console.log(`✅ Copied ${executableName}`);
  } else {
    throw new Error(`Executable not found: ${executablePath}`);
  }

  // Copy environment template
  const envExamplePath = join(__dirname, '.env.example');
  if (existsSync(envExamplePath)) {
    copyFileSync(envExamplePath, join(deployDir, '.env.template'));
    console.log('✅ Copied .env.template');
  }

  // Copy run scripts
  if (platform === 'win32') {
    copyFileSync(join(__dirname, 'run-auth-service.bat'), join(deployDir, 'run-auth-service.bat'));
    console.log('✅ Copied run-auth-service.bat');
  } else {
    copyFileSync(join(__dirname, 'run-auth-service.sh'), join(deployDir, 'run-auth-service.sh'));
    console.log('✅ Copied run-auth-service.sh');
  }

  // Copy documentation
  copyFileSync(join(__dirname, 'EXECUTABLE_BUILD_README.md'), join(deployDir, 'README.md'));
  console.log('✅ Copied README.md');

  // Create quick start guide
  const quickStartContent = `# Quick Start Guide

## 1. Setup Environment
Copy \`.env.template\` to \`.env\` and fill in your configuration values.

## 2. Run the Service
${platform === 'win32' ? 'Double-click \`run-auth-service.bat\` or run \`auth-service.exe\`' : 'Run \`./run-auth-service.sh\` or \`./auth-service-linux\`'}

## 3. Access the Service
- API: http://localhost:3000
- Health Check: http://localhost:3000/api/auth/health
- API Docs: http://localhost:3000/api-docs

## Need Help?
See README.md for complete documentation and troubleshooting.
`;

  writeFileSync(join(deployDir, 'QUICK_START.md'), quickStartContent);
  console.log('✅ Created QUICK_START.md');

  // Create deployment info
  const deploymentInfo = {
    platform: platform,
    architecture: process.arch,
    nodeVersion: process.version,
    buildDate: new Date().toISOString(),
    executableName: executableName,
    files: [
      executableName,
      '.env.template',
      platform === 'win32' ? 'run-auth-service.bat' : 'run-auth-service.sh',
      'README.md',
      'QUICK_START.md'
    ]
  };

  writeFileSync(join(deployDir, 'deployment-info.json'), JSON.stringify(deploymentInfo, null, 2));
  console.log('✅ Created deployment-info.json');

  console.log('\n🎉 Deployment package created successfully!');
  console.log(`📁 Location: ${deployDir}`);
  console.log('\n📋 Package contents:');
  deploymentInfo.files.forEach(file => console.log(`   - ${file}`));
  
  console.log('\n💡 To deploy:');
  console.log(`   1. Copy the entire '${deployDir}' folder to target computer`);
  console.log('   2. Follow QUICK_START.md instructions');
  console.log('   3. Run the service');

} catch (error) {
  console.error('❌ Failed to create deployment package:', error.message);
  process.exit(1);
}

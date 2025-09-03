#!/usr/bin/env node

import { execSync } from 'child_process';
import { existsSync, rmSync, mkdirSync, copyFileSync, writeFileSync } from 'fs';
import { join } from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = join(__filename, '..');

console.log('🏗️  Starting Windows Installer build process...');

try {
  // Check if we're on Windows
  if (process.platform !== 'win32') {
    throw new Error('Windows installer can only be built on Windows');
  }

  // Clean and recreate build directories
  const buildDir = join(__dirname, 'build-resources');
  const installersDir = join(__dirname, 'installers');
  
  if (existsSync(installersDir)) {
    console.log('🧹 Cleaning installers directory...');
    rmSync(installersDir, { recursive: true, force: true });
  }
  
  if (!existsSync(buildDir)) {
    mkdirSync(buildDir, { recursive: true });
  }

  // Check for required NSIS files
  const requiredFiles = [
    'installer.nsi',
    'LICENSE.txt',
    'icon.ico',
    'header.bmp',
    'welcome.bmp'
  ];

  console.log('📋 Checking required NSIS files...');
  for (const file of requiredFiles) {
    const filePath = join(buildDir, file);
    if (!existsSync(filePath)) {
      console.log(`⚠️  Warning: ${file} not found in build-resources/`);
      if (file === 'icon.ico' || file === 'header.bmp' || file === 'welcome.bmp') {
        console.log(`   Replace build-resources/${file} with your actual file`);
      }
    } else {
      console.log(`✅ Found ${file}`);
    }
  }

  // Build the executable first
  console.log('🔨 Building executable...');
  execSync('npm run build:exe', { stdio: 'inherit' });

  // Verify executable was created
  const exePath = join(__dirname, 'dist', 'auth-service.exe');
  if (!existsSync(exePath)) {
    throw new Error('Executable not found after build. Check build:exe script.');
  }

  console.log('✅ Executable built successfully');

  // Check if NSIS is available
  console.log('🔍 Checking NSIS installation...');
  let nsisAvailable = false;
  
  try {
    // Try to find NSIS in common locations
    const nsisPaths = [
      'C:\\Program Files\\NSIS\\makensis.exe',
      'C:\\Program Files (x86)\\NSIS\\makensis.exe',
      'makensis.exe' // If in PATH
    ];
    
    for (const nsisPath of nsisPaths) {
      try {
        execSync(`"${nsisPath}" /VERSION`, { stdio: 'pipe' });
        console.log(`✅ NSIS found at: ${nsisPath}`);
        nsisAvailable = true;
        break;
      } catch {
        // Continue to next path
      }
    }
    
    if (!nsisAvailable) {
      throw new Error('NSIS not found in common locations');
    }
  } catch (error) {
    console.log('❌ NSIS not found. Installing NSIS...');
    console.log('\n📥 To install NSIS:');
    console.log('   1. Download from: https://nsis.sourceforge.io/Download');
    console.log('   2. Install with default settings');
    console.log('   3. Restart your terminal');
    console.log('   4. Run this script again');
    throw new Error('NSIS installation required');
  }

  // Build the installer using NSIS
  console.log('📦 Building Windows installer with NSIS...');
  
  // Change to build-resources directory for NSIS
  const originalCwd = process.cwd();
  process.chdir(buildDir);
  
  try {
    execSync('makensis installer.nsi', { stdio: 'inherit' });
  } finally {
    // Restore original directory
    process.chdir(originalCwd);
  }

  // Check if installer was created
  const installerPath = join(__dirname, 'build-resources', 'auth-service-setup-1.0.0.exe');
  if (existsSync(installerPath)) {
    console.log('✅ Installer created successfully!');
    
    // Create installers directory and move installer
    mkdirSync(installersDir, { recursive: true });
    const finalInstallerPath = join(installersDir, 'auth-service-setup-1.0.0.exe');
    copyFileSync(installerPath, finalInstallerPath);
    
    // Clean up build-resources
    rmSync(installerPath);
    
    console.log(`📁 Installer moved to: ${finalInstallerPath}`);
  } else {
    throw new Error('Installer creation failed. Check NSIS output for errors.');
  }

  // List installer contents
  console.log('\n📁 Installer contents:');
  if (existsSync(installersDir)) {
    const files = execSync('dir /b installers', { encoding: 'utf8' });
    console.log(files);
  }

  console.log('\n🎉 Windows Installer built successfully!');
  console.log('\n📋 What was created:');
  console.log('   - Windows executable (dist/auth-service.exe)');
  console.log('   - Windows installer (installers/auth-service-setup-1.0.0.exe)');
  
  console.log('\n💡 Next steps:');
  console.log('   1. Test the installer on a clean Windows machine');
  console.log('   2. Verify installation to Program Files');
  console.log('   3. Check that uninstall works properly');
  console.log('   4. Distribute the .exe installer file');

  console.log('\n🔧 Installer features:');
  console.log('   - Installs to Program Files (requires admin)');
  console.log('   - Creates desktop and start menu shortcuts');
  console.log('   - Includes environment template file');
  console.log('   - Proper uninstall via Control Panel');
  console.log('   - Registry entries for system integration');

} catch (error) {
  console.error('❌ Installer build failed:', error.message);
  console.error('\n🔍 Troubleshooting:');
  console.error('   1. Ensure you\'re running on Windows');
  console.error('   2. Check that all dependencies are installed');
  console.error('   3. Verify the executable builds successfully');
  console.error('   4. Install NSIS if not available');
  console.error('   5. Check NSIS script for syntax errors');
  process.exit(1);
}

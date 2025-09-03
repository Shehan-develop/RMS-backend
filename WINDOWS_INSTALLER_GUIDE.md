# Windows Installer Guide

This guide explains how to build and use a proper Windows installer for your Auth Service that installs to Program Files with a professional installation wizard.

## 🎯 What We've Built

Instead of just a portable executable, you now have a complete Windows installer system that:

- ✅ **Installs to Program Files** (proper system integration)
- ✅ **Shows installation wizard** (professional user experience)
- ✅ **Creates shortcuts** (desktop and start menu)
- ✅ **Registry integration** (appears in Add/Remove Programs)
- ✅ **Proper uninstall** (clean removal via Control Panel)
- ✅ **Environment setup** (includes configuration template)

## 🚀 Building the Installer

### Prerequisites

- Windows operating system (installer can only be built on Windows)
- Node.js 18+ installed
- All project dependencies installed

### Build Commands

```bash
# Full installer build (recommended)
npm run build:installer:full

# Alternative installer builds
npm run build:installer        # Basic installer build
npm run build:installer:clean  # Clean build with rimraf
```

### What Each Command Does

- **`build:installer:full`**: 
  - Complete installer build process
  - Handles all prerequisites and verification
  - Provides detailed feedback and troubleshooting
  - Recommended for most users

- **`build:installer`**: 
  - Direct electron-builder execution
  - Requires executable to already exist
  - Faster but less comprehensive

- **`build:installer:clean`**: 
  - Cleans installers directory first
  - Ensures fresh build
  - Good for troubleshooting

## 📁 Generated Files

After building, you'll find these files:

```
installers/
├── auth-service-setup-1.0.0.exe    # Main installer (distribute this)
├── win-unpacked/                    # Unpacked application
│   ├── Auth Service.exe            # Main executable
│   ├── resources/                  # Application resources
│   └── [other files]
└── builder-debug.yml               # Build configuration log
```

## 🔧 Installer Features

### Installation Process

1. **Welcome Screen**: Professional welcome message
2. **License Agreement**: MIT license display
3. **Installation Directory**: Defaults to `C:\Program Files\Auth Service`
4. **Component Selection**: Choose what to install
5. **Installation Progress**: Visual progress bar
6. **Completion**: Success message with next steps

### What Gets Installed

- **Application Files**: All necessary executables and resources
- **Environment Template**: `.env.template` file for configuration
- **README**: Installation and setup instructions
- **Shortcuts**: Desktop and start menu shortcuts
- **Registry Entries**: System integration for uninstall

### Installation Location

```
C:\Program Files\Auth Service\
├── auth-service.exe          # Main executable
├── .env.template            # Environment configuration template
├── README.txt               # Setup instructions
└── [other application files]
```

## 🖥️ User Experience

### Installation Wizard

The installer provides a professional, step-by-step wizard:

1. **Welcome**: Professional branding and description
2. **License**: MIT license agreement
3. **Location**: Choose installation directory
4. **Progress**: Visual installation progress
5. **Complete**: Success message and shortcuts created

### Post-Installation

After installation, users will find:

- **Desktop Shortcut**: "Auth Service" icon on desktop
- **Start Menu**: "Auth Service" folder in start menu
- **Program Files**: Application installed to system directory
- **Control Panel**: Appears in Add/Remove Programs

## ⚙️ Configuration

### Environment Setup

Users must still configure the environment:

1. Navigate to `C:\Program Files\Auth Service\`
2. Copy `.env.template` to `.env`
3. Fill in required configuration values
4. Run the service

### Required Environment Variables

```env
# Required
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY=your-private-key
FIREBASE_CLIENT_EMAIL=your-client-email
MAILJET_API_KEY=your-api-key
MAILJET_API_SECRET=your-api-secret
JWT_SECRET=your-jwt-secret

# Optional (have defaults)
MONGODB_URI=mongodb://localhost:27017/auth-service
REDIS_HOST=localhost
REDIS_PORT=6379
PORT=3000
```

## 🗑️ Uninstallation

### Uninstall Methods

1. **Control Panel**: Programs and Features → Auth Service → Uninstall
2. **Start Menu**: Start Menu → Auth Service → Uninstall
3. **Registry**: Manual removal (not recommended)

### What Gets Removed

- ✅ Application files from Program Files
- ✅ Desktop and start menu shortcuts
- ✅ Registry entries
- ✅ Environment files (if created by user)

### What Stays Behind

- ❌ User-created `.env` files
- ❌ User data or logs
- ❌ Database files (if any)

## 📦 Distribution

### Single File Distribution

The installer is a single `.exe` file that contains everything:

- **File**: `auth-service-setup-1.0.0.exe`
- **Size**: ~70-80 MB (includes all dependencies)
- **Requirements**: Windows 10+ (64-bit)
- **Admin Rights**: Required for installation

### Distribution Methods

1. **Direct Download**: Host installer file on website
2. **Email**: Send installer file to users
3. **USB/Network**: Copy installer to shared locations
4. **Software Distribution**: Enterprise software distribution tools

### User Requirements

- **Operating System**: Windows 10 or later
- **Architecture**: 64-bit (x64)
- **Permissions**: Administrator rights for installation
- **Dependencies**: None (everything is bundled)

## 🔍 Troubleshooting

### Common Installation Issues

1. **"Access Denied"**
   - Run installer as Administrator
   - Check Windows User Account Control settings

2. **"Installation Failed"**
   - Ensure sufficient disk space (100MB+)
   - Check Windows Defender/antivirus settings
   - Verify installer file integrity

3. **"Shortcuts Not Created"**
   - Check desktop and start menu permissions
   - Verify installation completed successfully

### Build Issues

1. **"electron-builder not found"**
   ```bash
   npm install --save-dev electron-builder
   ```

2. **"Icon file missing"**
   - Replace `build-resources/icon.ico` with real icon
   - Use online ICO converters for PNG/JPG files

3. **"Build fails on non-Windows"**
   - Installer can only be built on Windows
   - Use Windows machine or virtual machine

## 🎨 Customization

### Icon and Branding

1. **Application Icon**: Replace `build-resources/icon.ico`
2. **Company Name**: Update `electron-builder.json`
3. **Product Name**: Change "Auth Service" to your name
4. **Version**: Update version in `package.json`

### Installer Behavior

Modify `electron-builder.json` for:

- Installation directory defaults
- Shortcut creation options
- Registry key names
- Uninstall behavior

### NSIS Scripts

Customize `build-resources/installer.nsh` for:

- Additional installation steps
- Custom file operations
- Enhanced registry entries
- Special uninstall procedures

## 📊 Comparison: Installer vs Portable

| Feature | Windows Installer | Portable Executable |
|---------|------------------|---------------------|
| **Installation** | Professional wizard | None (just copy) |
| **Location** | Program Files | Anywhere |
| **Shortcuts** | Auto-created | Manual creation |
| **Uninstall** | Control Panel | Manual deletion |
| **Registry** | System integration | None |
| **Updates** | Replace installer | Replace executable |
| **Distribution** | Single .exe file | Folder with files |
| **User Experience** | Professional | Basic |

## 🚀 Next Steps

### For Developers

1. **Test Installation**: Build and test on clean Windows machine
2. **Customize Branding**: Update icons, names, and descriptions
3. **Test Uninstall**: Verify clean removal process
4. **Package Distribution**: Create distribution strategy

### For Users

1. **Download Installer**: Get installer file from distribution source
2. **Run as Administrator**: Right-click → Run as Administrator
3. **Follow Wizard**: Complete installation steps
4. **Configure Environment**: Set up `.env` file
5. **Start Service**: Use desktop shortcut or start menu

## 📚 Additional Resources

- **[EXECUTABLE_BUILD_README.md](./EXECUTABLE_BUILD_README.md)** - Portable executable guide
- **[EXECUTABLE_SUMMARY.md](./EXECUTABLE_SUMMARY.md)** - Complete system overview
- **[README.md](./README.md)** - Main project documentation

Your Auth Service now has a professional Windows installer that provides a superior user experience compared to portable executables! 🎯

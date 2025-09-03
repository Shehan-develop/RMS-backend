# NSIS Installation Guide

This guide explains how to install NSIS (Nullsoft Scriptable Install System) which is required to build the Windows installer for your Auth Service.

## 🎯 What is NSIS?

NSIS is a professional-grade system for creating Windows installers. It provides:

- Professional installation wizard interface
- Custom installation options
- Registry integration
- Proper uninstall functionality
- Multi-language support
- Advanced scripting capabilities

## 📥 Installation Steps

### Step 1: Download NSIS

1. **Visit the official website**: https://nsis.sourceforge.io/Download
2. **Download the latest version**: Look for "NSIS 3.x.x" (latest stable)
3. **Choose the installer**: Download the Windows installer (.exe file)

### Step 2: Install NSIS

1. **Run the installer**: Double-click the downloaded .exe file
2. **Accept license**: Click "I Agree" to the license agreement
3. **Choose installation location**: Use the default location (recommended)
4. **Select components**: Keep all components selected (default)
5. **Choose start menu folder**: Use default "NSIS" folder
6. **Install**: Click "Install" and wait for completion
7. **Finish**: Click "Close" when installation completes

### Step 3: Verify Installation

1. **Restart your terminal**: Close and reopen PowerShell/Command Prompt
2. **Test NSIS**: Run this command to verify installation:
   ```bash
   makensis /VERSION
   ```
3. **Expected output**: Should show NSIS version (e.g., "NSIS 3.08")

## 🔧 Alternative Installation Methods

### Using Chocolatey (if you have it installed)
```bash
choco install nsis
```

### Using Winget (Windows 10/11)
```bash
winget install NSIS.NSIS
```

### Manual PATH Addition
If NSIS is installed but not in PATH:
1. Find NSIS installation (usually `C:\Program Files\NSIS\`)
2. Add `C:\Program Files\NSIS\` to your system PATH
3. Restart terminal

## 🚀 After NSIS Installation

Once NSIS is installed, you can build the Windows installer:

```bash
# Build the installer
npm run build:installer:full

# Or use the clean build
npm run build:installer:clean
```

## 📁 What Gets Created

After successful installation and build:

```
installers/
└── auth-service-setup-1.0.0.exe    # Windows installer (distribute this)
```

## 🔍 Troubleshooting

### Common Issues

1. **"NSIS not found" after installation**
   - Restart your terminal/command prompt
   - Check if NSIS is in your system PATH
   - Verify installation in `C:\Program Files\NSIS\`

2. **"Access denied" during installation**
   - Run installer as Administrator
   - Check Windows User Account Control settings

3. **"makensis not recognized"**
   - NSIS is not in your PATH
   - Restart terminal after installation
   - Check system environment variables

4. **Build fails with NSIS errors**
   - Check NSIS script syntax
   - Verify all required files exist
   - Check file permissions

### Verification Commands

```bash
# Check NSIS version
makensis /VERSION

# Check NSIS location
where makensis

# Check PATH environment
echo $env:PATH
```

## 📚 Additional Resources

- **NSIS Documentation**: https://nsis.sourceforge.io/Docs/
- **NSIS Scripting Reference**: https://nsis.sourceforge.io/Docs/Chapter4.html
- **NSIS Examples**: https://nsis.sourceforge.io/Examples/

## 🎉 Next Steps

After installing NSIS:

1. **Test the build**: Run `npm run build:installer:full`
2. **Verify installer**: Check that `auth-service-setup-1.0.0.exe` is created
3. **Test installation**: Run the installer on a test machine
4. **Customize**: Modify the NSIS script for your needs

Your Auth Service will then have a professional Windows installer that provides a superior user experience! 🎯

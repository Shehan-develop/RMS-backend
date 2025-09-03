; NSIS Installer Script for Auth Service
; This script creates a professional Windows installer

!define APP_NAME "Auth Service"
!define APP_VERSION "1.0.0"
!define APP_PUBLISHER "Development Team"
!define APP_EXE "auth-service.exe"
!define APP_ID "com.authservice.app"

; Include modern UI
!include "MUI2.nsh"
!include "nsDialogs.nsh"
!include "LogicLib.nsh"

; General
Name "${APP_NAME}"
OutFile "auth-service-setup-${APP_VERSION}.exe"
InstallDir "$PROGRAMFILES64\${APP_NAME}"
InstallDirRegKey HKLM "Software\${APP_NAME}" "Install_Dir"

; Request application privileges
RequestExecutionLevel admin

; Interface Settings
!define MUI_ABORTWARNING
!define MUI_ICON "icon.ico"
!define MUI_UNICON "icon.ico"
!define MUI_HEADERIMAGE
!define MUI_HEADERIMAGE_BITMAP "header.bmp"
!define MUI_WELCOMEFINISHPAGE_BITMAP "welcome.bmp"

; Pages
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "LICENSE.txt"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH

!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES

; Languages
!insertmacro MUI_LANGUAGE "English"

; Installer Sections
Section "Main Application" SecMain
    SectionIn RO
    
    SetOutPath "$INSTDIR"
    
    ; Main executable and files
    File "..\dist\${APP_EXE}"
    File "..\dist\*.js"
    File "..\dist\*.d.ts"
    
    ; Copy directories
    SetOutPath "$INSTDIR\application"
    File /r "..\dist\application\*"
    
    SetOutPath "$INSTDIR\config"
    File /r "..\dist\config\*"
    
    SetOutPath "$INSTDIR\domain"
    File /r "..\dist\domain\*"
    
    SetOutPath "$INSTDIR\infrastructure"
    File /r "..\dist\infrastructure\*"
    
    SetOutPath "$INSTDIR\presentation"
    File /r "..\dist\presentation\*"
    
    SetOutPath "$INSTDIR\types"
    File /r "..\dist\types\*"
    
    ; Create environment template
    SetOutPath "$INSTDIR"
    FileOpen $0 "$INSTDIR\.env.template" w
    FileWrite $0 "# Auth Service Environment Configuration$\r$\n"
    FileWrite $0 "# Copy this file to .env and fill in your values$\r$\n$\r$\n"
    FileWrite $0 "# Database Configuration$\r$\n"
    FileWrite $0 "MONGODB_URI=mongodb://localhost:27017/auth-service$\r$\n"
    FileWrite $0 "MONGODB_DB_NAME=auth-service$\r$\n$\r$\n"
    FileWrite $0 "# Redis Configuration$\r$\n"
    FileWrite $0 "REDIS_HOST=localhost$\r$\n"
    FileWrite $0 "REDIS_PORT=6379$\r$\n$\r$\n"
    FileWrite $0 "# Firebase Configuration (Required)$\r$\n"
    FileWrite $0 "FIREBASE_PROJECT_ID=your-project-id$\r$\n"
    FileWrite $0 "FIREBASE_PRIVATE_KEY=your-private-key$\r$\n"
    FileWrite $0 "FIREBASE_CLIENT_EMAIL=your-client-email$\r$\n$\r$\n"
    FileWrite $0 "# Mailjet Configuration (Required)$\r$\n"
    FileWrite $0 "MAILJET_API_KEY=your-api-key$\r$\n"
    FileWrite $0 "MAILJET_API_SECRET=your-api-secret$\r$\n$\r$\n"
    FileWrite $0 "# JWT Configuration (Required)$\r$\n"
    FileWrite $0 "JWT_SECRET=your-jwt-secret$\r$\n$\r$\n"
    FileWrite $0 "# Server Configuration$\r$\n"
    FileWrite $0 "PORT=3000$\r$\n"
    FileClose $0
    
    ; Create README
    FileOpen $0 "$INSTDIR\README.txt" w
    FileWrite $0 "${APP_NAME} - Installation Complete$\r$\n$\r$\n"
    FileWrite $0 "Your Auth Service has been installed to:$\r$\n"
    FileWrite $0 "$INSTDIR$\r$\n$\r$\n"
    FileWrite $0 "Next Steps:$\r$\n"
    FileWrite $0 "1. Copy .env.template to .env$\r$\n"
    FileWrite $0 "2. Fill in your configuration values$\r$\n"
    FileWrite $0 "3. Run ${APP_EXE} to start the service$\r$\n$\r$\n"
    FileWrite $0 "The service will be available at:$\r$\n"
    FileWrite $0 "- API: http://localhost:3000$\r$\n"
    FileWrite $0 "- Health Check: http://localhost:3000/api/auth/health$\r$\n"
    FileWrite $0 "- API Docs: http://localhost:3000/api-docs$\r$\n$\r$\n"
    FileWrite $0 "To uninstall, use Add/Remove Programs from Control Panel.$\r$\n"
    FileClose $0
    
    ; Create desktop shortcut
    CreateShortCut "$DESKTOP\${APP_NAME}.lnk" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\${APP_EXE}" 0
    
    ; Create start menu shortcuts
    CreateDirectory "$SMPROGRAMS\${APP_NAME}"
    CreateShortCut "$SMPROGRAMS\${APP_NAME}\${APP_NAME}.lnk" "$INSTDIR\${APP_EXE}" "" "$INSTDIR\${APP_EXE}" 0
    CreateShortCut "$SMPROGRAMS\${APP_NAME}\README.lnk" "$INSTDIR\README.txt" "" "$INSTDIR\README.txt" 0
    CreateShortCut "$SMPROGRAMS\${APP_NAME}\Uninstall.lnk" "$INSTDIR\Uninstall.exe" "" "$INSTDIR\Uninstall.exe" 0
    
    ; Write registry information for uninstall
    WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APP_NAME}" "DisplayName" "${APP_NAME}"
    WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APP_NAME}" "UninstallString" "$INSTDIR\Uninstall.exe"
    WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APP_NAME}" "DisplayIcon" "$INSTDIR\${APP_EXE}"
    WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APP_NAME}" "Publisher" "${APP_PUBLISHER}"
    WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APP_NAME}" "DisplayVersion" "${APP_VERSION}"
    WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APP_NAME}" "EstimatedSize" "70000"
    WriteRegDWORD HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APP_NAME}" "NoModify" 1
    WriteRegDWORD HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APP_NAME}" "NoRepair" 1
    
    ; Write uninstaller
    WriteUninstaller "$INSTDIR\Uninstall.exe"
SectionEnd

; Uninstaller Section
Section "Uninstall"
    ; Remove shortcuts
    Delete "$DESKTOP\${APP_NAME}.lnk"
    RMDir /r "$SMPROGRAMS\${APP_NAME}"
    
    ; Remove registry entries
    DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\${APP_NAME}"
    
    ; Remove installation directory
    RMDir /r "$INSTDIR"
SectionEnd

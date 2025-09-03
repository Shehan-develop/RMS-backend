!macro customInstall
  ; Create environment file template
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

  ; Create README file
  FileOpen $0 "$INSTDIR\README.txt" w
  FileWrite $0 "Auth Service - Installation Complete$\r$\n$\r$\n"
  FileWrite $0 "Your Auth Service has been installed to:$\r$\n"
  FileWrite $0 "$INSTDIR$\r$\n$\r$\n"
  FileWrite $0 "Next Steps:$\r$\n"
  FileWrite $0 "1. Copy .env.template to .env$\r$\n"
  FileWrite $0 "2. Fill in your configuration values$\r$\n"
  FileWrite $0 "3. Run auth-service.exe to start the service$\r$\n$\r$\n"
  FileWrite $0 "The service will be available at:$\r$\n"
  FileWrite $0 "- API: http://localhost:3000$\r$\n"
  FileWrite $0 "- Health Check: http://localhost:3000/api/auth/health$\r$\n"
  FileWrite $0 "- API Docs: http://localhost:3000/api-docs$\r$\n$\r$\n"
  FileWrite $0 "To uninstall, use Add/Remove Programs from Control Panel.$\r$\n"
  FileClose $0

  ; Create desktop shortcut
  CreateShortCut "$DESKTOP\Auth Service.lnk" "$INSTDIR\auth-service.exe" "" "$INSTDIR\auth-service.exe" 0

  ; Create start menu shortcuts
  CreateDirectory "$SMPROGRAMS\Auth Service"
  CreateShortCut "$SMPROGRAMS\Auth Service\Auth Service.lnk" "$INSTDIR\auth-service.exe" "" "$INSTDIR\auth-service.exe" 0
  CreateShortCut "$SMPROGRAMS\Auth Service\README.lnk" "$INSTDIR\README.txt" "" "$INSTDIR\README.txt" 0
  CreateShortCut "$SMPROGRAMS\Auth Service\Uninstall.lnk" "$INSTDIR\Uninstall.exe" "" "$INSTDIR\Uninstall.exe" 0

  ; Write registry information for uninstall
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Auth Service" "DisplayName" "Auth Service"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Auth Service" "UninstallString" "$INSTDIR\Uninstall.exe"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Auth Service" "DisplayIcon" "$INSTDIR\auth-service.exe"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Auth Service" "Publisher" "Development Team"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Auth Service" "DisplayVersion" "1.0.0"
  WriteRegStr HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Auth Service" "EstimatedSize" "70000"
  WriteRegDWORD HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Auth Service" "NoModify" 1
  WriteRegDWORD HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Auth Service" "NoRepair" 1
!macroend

!macro customUnInstall
  ; Remove shortcuts
  Delete "$DESKTOP\Auth Service.lnk"
  RMDir /r "$SMPROGRAMS\Auth Service"
  
  ; Remove registry entries
  DeleteRegKey HKLM "Software\Microsoft\Windows\CurrentVersion\Uninstall\Auth Service"
  
  ; Remove installation directory
  RMDir /r "$INSTDIR"
!macroend

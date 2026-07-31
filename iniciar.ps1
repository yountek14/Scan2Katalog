$javaHome = "$env:USERPROFILE\.jdks\openjdk-25.0.2"
$mavenHome = "$env:USERPROFILE\apache-maven-3.9.9"
$backendJava = "$PSScriptRoot\backend-java"
$backendPython = "$PSScriptRoot\backend-python"

Write-Host "=== Scan2Katalog ===" -ForegroundColor Magenta

$cmd = "set JAVA_HOME=$javaHome && set MAVEN_HOME=$mavenHome && set PATH=%JAVA_HOME%\bin;%MAVEN_HOME%\bin;%PATH% && cd /d ""$backendJava"" && mvn spring-boot:run"
Start-Process cmd -ArgumentList "/k", $cmd

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$backendPython'; python app.py"

Write-Host "Java:  http://localhost:8080" -ForegroundColor Green
Write-Host "Flask: http://localhost:5000" -ForegroundColor Green
Write-Host "App:   http://localhost:5000" -ForegroundColor Yellow

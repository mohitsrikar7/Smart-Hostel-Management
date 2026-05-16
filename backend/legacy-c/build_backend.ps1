$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
$mysqlRoot = "C:\Program Files\MySQL\MySQL Connector C 6.1"
$gcc = "C:\Program Files (x86)\Dev-Cpp\MinGW64\bin\gcc.exe"
$objdump = "C:\Program Files (x86)\Dev-Cpp\MinGW64\bin\objdump.exe"
$dlltool = "C:\Program Files (x86)\Dev-Cpp\MinGW64\bin\dlltool.exe"
$mysqlDll = Join-Path $mysqlRoot "lib\libmysql.dll"
$mysqlHeader = Join-Path $mysqlRoot "include\mysql.h"
$defFile = Join-Path $projectRoot "libmysql_mingw.def"
$importLib = Join-Path $projectRoot "libmysql_mingw.a"
$outputExe = Join-Path $projectRoot "hostel_app.exe"

if (-not (Test-Path $gcc)) {
    throw "x64 MinGW GCC not found at $gcc"
}

if (-not (Test-Path $objdump)) {
    throw "objdump not found at $objdump"
}

if (-not (Test-Path $dlltool)) {
    throw "dlltool not found at $dlltool"
}

if (-not (Test-Path $mysqlHeader)) {
    throw "mysql.h not found at $mysqlHeader"
}

if (-not (Test-Path $mysqlDll)) {
    throw "libmysql.dll not found at $mysqlDll"
}

$exports = & $objdump -p $mysqlDll |
    Select-String -Pattern "^\s*\[\s*\d+\]\s+mysql_" |
    ForEach-Object { ($_ -split "\]\s+")[1].Trim() }

if (-not $exports) {
    throw "No mysql_* exports were detected in libmysql.dll"
}

Set-Content -Path $defFile -Value @("LIBRARY libmysql.dll", "EXPORTS")
Add-Content -Path $defFile -Value $exports

& $dlltool -d $defFile -l $importLib -D libmysql.dll -m i386:x86-64

$sources = @(
    "main.c",
    "auth\auth.c",
    "database\db_connection.c",
    "src\complaint.c",
    "src\mess.c",
    "src\payment.c",
    "src\room.c",
    "src\student.c",
    "src\utils.c",
    "src\warden.c",
    "reports\report.c"
)

Push-Location $projectRoot
try {
    & $gcc -g @sources -o $outputExe "-I.\include" "-I$($mysqlRoot)\include" $importLib
    Write-Host "Build complete: $outputExe"
    Write-Host "Run with:"
    Write-Host "`$env:PATH = '$($mysqlRoot)\lib;' + `$env:PATH"
    Write-Host ".\hostel_app.exe"
}
finally {
    Pop-Location
}

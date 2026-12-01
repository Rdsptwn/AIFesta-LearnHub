@echo off
rem Menu dubbing suara Festi. VoiceStudio harus sudah dibuka, dengan mesin Supertonic-3 terpasang.
setlocal
cd /d "%~dp0"
title Dubbing Festi

where node >nul 2>nul
if errorlevel 1 goto tanpanode
where ffmpeg >nul 2>nul
if errorlevel 1 goto tanpaffmpeg

:menu
echo.
echo  1. Buat contoh suara, hasilnya di folder contoh-suara
echo  2. Tes 20 kalimat, hasilnya di folder coba-suara
echo  3. Dubbing semua kalimat yang belum ada suaranya
echo  4. Dubbing ulang SEMUA, rekaman lama ikut ditimpa
echo  5. Keluar
set "pilih="
set /p "pilih=Pilih angka lalu Enter: "
if "%pilih%"=="1" goto contoh
if "%pilih%"=="2" goto tanya
if "%pilih%"=="3" goto tanya
if "%pilih%"=="4" goto tanya
if "%pilih%"=="5" exit /b 0
goto menu

:contoh
node tools/dubbing.mjs --mesin supertonic3 --pratinjau
if exist contoh-suara start "" contoh-suara
goto menu

:tanya
set "suara=F4"
set "nada=1.15"
set /p "suara=Suara F3, F4, atau F5 [F4]: "
set /p "nada=Nada 1, 1.15, atau 1.25 [1.15]: "
if "%pilih%"=="2" goto tes
if "%pilih%"=="3" goto semuabaru
set "yakin="
set /p "yakin=Semua rekaman lama akan ditimpa. Ketik YA untuk lanjut: "
if /i not "%yakin%"=="YA" goto menu
node tools/dubbing.mjs --mesin supertonic3 --suara "%suara%" --nada "%nada%" --semua
goto menu

:tes
if exist coba-suara rmdir /s /q coba-suara
node tools/dubbing.mjs --mesin supertonic3 --suara "%suara%" --nada "%nada%" --batas 20 --keluar coba-suara
if exist coba-suara start "" coba-suara
goto menu

:semuabaru
node tools/dubbing.mjs --mesin supertonic3 --suara "%suara%" --nada "%nada%"
goto menu

:tanpanode
echo Node.js belum terpasang. Buka Command Prompt, jalankan:
echo    winget install OpenJS.NodeJS.LTS
echo Setelah selesai, tutup jendela ini lalu buka dubbing.bat lagi.
goto akhir

:tanpaffmpeg
echo ffmpeg belum terpasang. Buka Command Prompt, jalankan:
echo    winget install Gyan.FFmpeg
echo Setelah selesai, tutup jendela ini lalu buka dubbing.bat lagi.

:akhir
pause

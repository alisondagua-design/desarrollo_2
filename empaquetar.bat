@echo off
setlocal
echo.
echo =====================================================
echo  EMPAQUETADO - Version 1.1
echo  Juego de la Loteria - Desarrollo de Software II
echo =====================================================
echo.

set NOMBRE=loteria-v1.1
set DESTINO=%USERPROFILE%\Desktop\%NOMBRE%.zip

echo Empaquetando archivos...
powershell -NoProfile -Command ^
  "Compress-Archive -Path 'C:\xampp\htdocs\subir\index.php', ^
    'C:\xampp\htdocs\subir\controller.php', ^
    'C:\xampp\htdocs\subir\model.php', ^
    'C:\xampp\htdocs\subir\view.php', ^
    'C:\xampp\htdocs\subir\style.css', ^
    'C:\xampp\htdocs\subir\juego.sql', ^
    'C:\xampp\htdocs\subir\imagenes', ^
    'C:\xampp\htdocs\subir\tests' ^
    -DestinationPath '%DESTINO%' -Force"

if %errorlevel% equ 0 (
    echo.
    echo  Paquete generado exitosamente en:
    echo  %DESTINO%
) else (
    echo.
    echo  ERROR al generar el paquete.
)
echo =====================================================
echo.
pause

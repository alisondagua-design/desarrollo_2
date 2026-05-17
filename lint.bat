@echo off
setlocal
echo.
echo =====================================================
echo  PHP LINT - Integracion Continua (CI)
echo  Juego de la Loteria - Desarrollo de Software II
echo =====================================================
echo.

set ERRORES=0

echo [1/5] Verificando index.php...
php -l index.php
if %errorlevel% neq 0 set ERRORES=1

echo.
echo [2/5] Verificando controller.php...
php -l controller.php
if %errorlevel% neq 0 set ERRORES=1

echo.
echo [3/5] Verificando model.php...
php -l model.php
if %errorlevel% neq 0 set ERRORES=1

echo.
echo [4/5] Verificando view.php...
php -l view.php
if %errorlevel% neq 0 set ERRORES=1

echo.
echo [5/5] Verificando tests/test_jugar.php...
php -l tests/test_jugar.php
if %errorlevel% neq 0 set ERRORES=1

echo.
echo =====================================================
if %ERRORES% equ 0 (
    echo  RESULTADO: OK - Sin errores de sintaxis
) else (
    echo  RESULTADO: FALLO - Se encontraron errores
)
echo =====================================================
echo.
exit /b %ERRORES%

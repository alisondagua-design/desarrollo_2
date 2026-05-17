<?php
/**
 * Pruebas unitarias para el metodo jugar() del Controller.
 * Ejecucion: php tests/test_jugar.php
 */

// ------------------------------------------------------------------
// Mock de Model para no depender de la base de datos en los tests
// Debe declararse antes de incluir controller.php para que model.php
// lo omita gracias al guard class_exists() que tiene.
// ------------------------------------------------------------------
class Model {
    public function guardarPuntaje($puntaje) { /* sin BD en tests */ }
}

// session_start() lo llama controller.php; solo limpiamos la sesion.
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}
$_SESSION = [];

require_once __DIR__ . '/../controller.php';

// ------------------------------------------------------------------
// Mini framework de asserts
// ------------------------------------------------------------------
$pasados = 0;
$fallados = 0;

function ok($condicion, $mensaje) {
    global $pasados, $fallados;
    if ($condicion) {
        echo "  [PASS] " . $mensaje . PHP_EOL;
        $pasados++;
    } else {
        echo "  [FAIL] " . $mensaje . PHP_EOL;
        $fallados++;
    }
}

// ------------------------------------------------------------------
// Tests
// ------------------------------------------------------------------
echo PHP_EOL . "=== Pruebas del metodo jugar() ===" . PHP_EOL . PHP_EOL;

// Test 1: Puntaje inicial es 2000 cuando la sesion esta vacia
$_SESSION = [];
$c = new Controller();
$c->jugar();
$puntajePos = $_SESSION['puntaje'];
ok($puntajePos === 2200 || $puntajePos === 1990,
    "Puntaje cambia correctamente desde 2000 (obtenido: $puntajePos)");

// Test 2: Sesion contiene la clave 'puntaje' despues de jugar
ok(isset($_SESSION['puntaje']),
    "Clave 'puntaje' existe en sesion tras jugar");

// Test 3: Sesion contiene la clave 'resultado' despues de jugar
ok(isset($_SESSION['resultado']),
    "Clave 'resultado' existe en sesion tras jugar");

// Test 4: Resultado es uno de los valores validos
$resultadoValido = in_array($_SESSION['resultado'], ['Ganaste', 'Perdiste', 'Game Over']);
ok($resultadoValido,
    "Resultado es 'Ganaste', 'Perdiste' o 'Game Over' (obtenido: '{$_SESSION['resultado']}')");

// Test 5: Sesion contiene la clave 'numeros'
ok(isset($_SESSION['numeros']) && is_array($_SESSION['numeros']),
    "Clave 'numeros' es un array en sesion");

// Test 6: Los tres numeros estan entre 1 y 3
$nums = $_SESSION['numeros'];
$numerosValidos = (
    $nums[0] >= 1 && $nums[0] <= 3 &&
    $nums[1] >= 1 && $nums[1] <= 3 &&
    $nums[2] >= 1 && $nums[2] <= 3
);
ok($numerosValidos,
    "Los tres numeros estan entre 1 y 3 (obtenidos: {$nums[0]}, {$nums[1]}, {$nums[2]})");

// Test 7: El puntaje nunca es negativo (aunque el saldo sea muy bajo)
$_SESSION = ['puntaje' => 5];
$c = new Controller();
for ($i = 0; $i < 10; $i++) {
    $c->jugar();
}
ok($_SESSION['puntaje'] >= 0,
    "Puntaje nunca es negativo (obtenido: {$_SESSION['puntaje']})");

// Test 8: Si el puntaje llega a 0, el resultado es 'Game Over'
$_SESSION = ['puntaje' => 0];
$c = new Controller();
$c->jugar();
ok($_SESSION['resultado'] === 'Game Over',
    "Puntaje 0 produce 'Game Over' (obtenido: '{$_SESSION['resultado']}')");

// Test 9: Ganar suma 200 puntos al puntaje anterior
//   Forzamos un escenario donde los tres numeros son iguales ejecutando jugar()
//   multiples veces y verificando al menos una ganancia en sesiones distintas.
$ganaVisto = false;
for ($intento = 0; $intento < 50; $intento++) {
    $_SESSION = ['puntaje' => 1000];
    $c = new Controller();
    $c->jugar();
    if ($_SESSION['resultado'] === 'Ganaste') {
        $ganaVisto = true;
        ok($_SESSION['puntaje'] === 1200,
            "Al ganar, el puntaje sube de 1000 a 1200 (obtenido: {$_SESSION['puntaje']})");
        break;
    }
}
if (!$ganaVisto) {
    ok(false, "No se observo 'Ganaste' en 50 intentos (puede ser probabilistico)");
}

// Test 10: Perder resta 10 puntos al puntaje anterior
$pierdeVisto = false;
for ($intento = 0; $intento < 50; $intento++) {
    $_SESSION = ['puntaje' => 1000];
    $c = new Controller();
    $c->jugar();
    if ($_SESSION['resultado'] === 'Perdiste') {
        $pierdeVisto = true;
        ok($_SESSION['puntaje'] === 990,
            "Al perder, el puntaje baja de 1000 a 990 (obtenido: {$_SESSION['puntaje']})");
        break;
    }
}
if (!$pierdeVisto) {
    ok(false, "No se observo 'Perdiste' en 50 intentos (puede ser probabilistico)");
}

// ------------------------------------------------------------------
// Resumen
// ------------------------------------------------------------------
$total = $pasados + $fallados;
echo PHP_EOL . "=== Resultados: $pasados/$total pasados";
if ($fallados > 0) {
    echo " | $fallados fallados";
}
echo " ===" . PHP_EOL . PHP_EOL;

exit($fallados > 0 ? 1 : 0);

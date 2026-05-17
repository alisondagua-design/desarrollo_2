<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <link rel="stylesheet" href="style.css">
    <title>&#10024; Loteria Girl &#10024;</title>
</head>
<body>

    <div class="marquee-stars">
        <span class="marquee-inner">
            &#11088; Juego de la Loteria &#11088; &nbsp;&nbsp;
            &#128150; Buena suerte &#128150; &nbsp;&nbsp;
            &#10024; Desarrollo de Software II &#10024; &nbsp;&nbsp;
            &#11088; Universidad del Valle &#11088; &nbsp;&nbsp;
        </span>
    </div>

    <?php
    $puntaje   = isset($_SESSION['puntaje']) ? $_SESSION['puntaje'] : 2000;
    $resultado = $_SESSION['resultado'] ?? '';
    $numeros   = $_SESSION['numeros']   ?? [1, 1, 1];

    $clase = $icono = '';
    if ($resultado === 'Ganaste') {
        $clase = 'ganaste';
        $icono = '&#127881;';
    } elseif ($resultado === 'Perdiste') {
        $clase = 'perdiste';
        $icono = '&#128148;';
    } elseif ($resultado === 'Game Over') {
        $clase = 'gameover';
        $icono = '&#128128;';
    }
    ?>

    <div class="container">

        <div class="stars-row">&#9733; &#9733; &#9733; &#9733; &#9733;</div>

        <h1>&#10024; Loteria &#10024;</h1>
        <p class="titulo-juego">&#128150; El Juego de la Suerte &#128150;</p>

        <div class="score-display">
            <span class="score-label">&#128142; Puntaje &#128142;</span>
            <span><?php echo htmlspecialchars($puntaje); ?></span>
        </div>

        <div class="imagenes">
            <img src="imagenes/<?php echo (int)$numeros[0]; ?>.jpg" alt="Imagen 1">
            <img src="imagenes/<?php echo (int)$numeros[1]; ?>.jpg" alt="Imagen 2">
            <img src="imagenes/<?php echo (int)$numeros[2]; ?>.jpg" alt="Imagen 3">
        </div>

        <div class="resultado-wrap">
            <?php if ($resultado): ?>
                <div class="resultado <?php echo $clase; ?>">
                    <?php echo $icono . ' ' . htmlspecialchars($resultado) . ' ' . $icono; ?>
                </div>
            <?php endif; ?>
        </div>

        <div class="botones">
            <?php if ($resultado === 'Game Over'): ?>
                <button class="btn btn-reiniciar"
                        onclick="location.href='index.php'">
                    &#127775; Vuelve a jugar &#127775;
                </button>
            <?php else: ?>
                <button class="btn btn-jugar"
                        onclick="location.href='index.php?action=jugar'">
                    &#127922; Juguemos &#127922;
                </button>
                <button class="btn btn-guardar"
                        onclick="location.href='index.php?action=guardar'">
                    &#128190; Guardar &#128190;
                </button>
            <?php endif; ?>
        </div>

        <div class="stars-row">&#10022; &#10022; &#10022; &#10022; &#10022;</div>
        <p class="footer-deco">~*~ Desarrollado con amor ~*~</p>

    </div>

</body>
</html>

<?php
$id = $routeParams[0];
?>

<!-- Hero -->
<div class="container-fluid background-image-cap">
    <div class="container px-4">
        <span class="negreta gran italic-text cap">
           Victimaris<br> Escribes, juristes i la cúria</span>
        </span>
    </div>
</div>

<div class="container fitxaRepresaliat">

        <div id="info"> </div>

        <hr style="margin-top:30px">

        <div id="taulaVictimari">
        </div>
</div>


<style>
    .row {
        margin-top: 0px !important;
        margin-right: 0px !important;
        margin-left: 0px !important;
    }

    .fitxaRepresaliat {
        margin-top: 50px;
        margin-bottom: 50px;
        background-color: #F1EEE0;
        border: none;
        padding: 30px !important;
    }

    /* Para móvil */
    @media (max-width: 767.98px) {

        .fitxaRepresaliat {
            padding-left: 15px !important;
            padding-right: 15px !important;
        }

        .fitxaRepresaliat2 {
            padding-left: 15px !important;
            padding-right: 15px !important;
        }
    }

    /* Para tablets y arriba, quitar si molesta */
    @media (min-width: 768px) {
        .fitxaRepresaliat2 {
            padding-left: 40px !important;
            padding-right: 40px !important;
        }
    }
</style>
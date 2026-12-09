<?php
$id = $routeParams[0];
?>

<div class="container fitxaRepresaliat">

    <div class="container fitxaRepresaliat2" style="padding: 100px">

        <div id="info"> </div>

        <hr style="margin-top:30px">

        <div id="taulaVictimari">
        </div>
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
        padding-right: 0px !important;
        padding-left: 0px !important;
        border-top-left-radius: 30px;
    }

    .fitxaRepresaliat2 {

        background-color: #F1EEE0;
        border: none;
        border-left: 1px solid #C2AF96B2;
        border-right: 1px solid #C2AF96B2;
        border-bottom: 1px solid #C2AF96B2;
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
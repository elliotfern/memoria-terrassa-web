<?php
$id = $routeParams[0];
?>

<div class="container fitxaRepresaliat">

        <div id="info"> </div>

        <hr style="margin-top:30px">

        <div id="taulaVictimari">
        </div>

</div>


<style>
    .fitxaRepresaliat {
        margin-top: 50px;
        margin-bottom: 50px;
        background-color: #5c542f!important;
        border: none;
        padding-right: 0px !important;
        padding-left: 0px !important;
        border-top-left-radius: 30px;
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
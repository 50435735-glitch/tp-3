
const API_KEY = "0623f0d31df5563bdbc37253e329c2c1";

const API_URL = "https://v3.football.api-sports.io";

const boton = document.getElementById("btnBuscar");
const liga = document.getElementById("liga");
const temporada = document.getElementById("temporada");
const buscador = document.getElementById("buscador");
const jugadores = document.getElementById("jugadores");
const mensaje = document.getElementById("mensaje");

let listaJugadores = [];


// Buscar jugadores en la API
async function obtenerJugadores() {

    try {

        boton.disabled = true;
        mensaje.textContent = "Cargando jugadores...";
        jugadores.innerHTML = "";

        const respuesta = await fetch(
            `${API_URL}/players?league=${liga.value}&season=${temporada.value}&page=1`,
            {
                method: "GET",
                headers: {
                    "x-apisports-key": API_KEY
                }
            }
        );

        const datos = await respuesta.json();

        console.log("Respuesta de la API:", datos);

        if (!respuesta.ok) {
            throw new Error("Error HTTP: " + respuesta.status);
        }

        if (Object.keys(datos.errors || {}).length > 0) {
            throw new Error(JSON.stringify(datos.errors));
        }

        listaJugadores = datos.response || [];

        if (listaJugadores.length === 0) {
            mensaje.textContent = "No se encontraron jugadores.";
            return;
        }

        mostrarJugadores(listaJugadores);

        buscador.disabled = false;

        mensaje.textContent =
            "Jugadores encontrados: " + listaJugadores.length;

    } catch (error) {

        console.error("Error:", error);

        if (error instanceof TypeError) {
            mensaje.textContent = "No se pudo conectar con la API.";
        } else {
            mensaje.textContent = error.message;
        }

    } finally {

        boton.disabled = false;

    }

}


// Mostrar jugadores
function mostrarJugadores(lista) {

    jugadores.innerHTML = "";

    if (lista.length === 0) {
        jugadores.innerHTML = "<p>No se encontraron jugadores.</p>";
        return;
    }

    lista.forEach(item => {

        const jugador = item.player;
        const stats = item.statistics?.[0] || {};

        const partidos = stats.games?.appearences ?? 0;
        const goles = stats.goals?.total ?? 0;
        const asistencias = stats.goals?.assists ?? 0;
        const minutos = stats.games?.minutes ?? 0;

        const tarjeta = document.createElement("article");

        tarjeta.classList.add("tarjeta");

        tarjeta.innerHTML = `

            <img
                src="${jugador.photo}"
                class="foto"
                alt="${jugador.name}"
            >

            <h2 class="nombre">${jugador.name}</h2>

            <p class="equipo">
                ${stats.team?.name ?? "Sin equipo"}
            </p>

            <p class="posicion">
                ${stats.games?.position ?? "Sin posición"}
            </p>

            <section class="estadisticas">

                <div class="stat">
                    <span>Partidos (PJ)</span>
                    <strong>${partidos}</strong>
                </div>

                <div class="stat">
                    <span>Goles</span>
                    <strong>${goles}</strong>
                </div>

                <div class="stat">
                    <span>Asistencias</span>
                    <strong>${asistencias}</strong>
                </div>

                <div class="stat">
                    <span>Minutos</span>
                    <strong>${minutos}</strong>
                </div>

            </section>

        `;

        jugadores.appendChild(tarjeta);

    });

}


// Buscador de jugadores
buscador.addEventListener("input", function() {

    const texto = buscador.value.toLowerCase();

    const filtrados = listaJugadores.filter(item => {

        const nombre = item.player.name.toLowerCase();

        const equipo =
            item.statistics?.[0]?.team?.name?.toLowerCase() || "";

        return nombre.includes(texto) || equipo.includes(texto);

    });

    mostrarJugadores(filtrados);

});


// Botón para buscar
boton.addEventListener("click", obtenerJugadores);

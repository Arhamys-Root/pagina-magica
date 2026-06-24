"use strict";

/*
 * Convierte el texto a minúsculas, elimina tildes
 * y quita espacios sobrantes.
 *
 * Ejemplo:
 * "  PUERTA DORADA  " -> "puerta dorada"
 */
function normalizeText(text) {
    return text
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}

/*
 * Busca todos los formularios con la clase magic-form.
 * Funcionará aunque en el futuro tengas más de uno.
 */
const magicForms = document.querySelectorAll(".magic-form");

magicForms.forEach(function (form) {
    const input = form.querySelector(".answer");
    const message = form.querySelector(".form-message");
    const button = form.querySelector('button[type="submit"]');

    /*
     * Comprueba que el formulario tenga todos los elementos necesarios.
     */
    if (!input || !message || !button) {
        console.error("El formulario no está configurado correctamente.");
        return;
    }

    form.addEventListener("submit", function (event) {
        event.preventDefault();

        const answer = normalizeText(input.value);

        /*
         * Evita enviar un campo vacío.
         */
        if (!answer) {
            showError("Primero tienes que escribir una respuesta.");
            return;
        }

        /*
         * Obtiene las palabras clave desde el HTML.
         *
         * Ejemplo:
         * data-keywords="luna,secreto"
         */
        const keywordsText = form.dataset.keywords;

        if (!keywordsText) {
            showError("Esta página no tiene palabras clave configuradas.");
            console.error("Falta el atributo data-keywords.");
            return;
        }

        const requiredKeywords = keywordsText
            .split(",")
            .map(function (keyword) {
                return normalizeText(keyword);
            })
            .filter(Boolean);

        /*
         * Divide la respuesta escrita en palabras.
         * Ignora comas, puntos, signos y otros símbolos.
         */
        const enteredWords = new Set(
            answer
                .split(/[^a-z0-9ñ]+/)
                .filter(Boolean)
        );

        /*
         * Comprueba que todas las palabras clave aparezcan
         * en la respuesta del usuario.
         */
        const isCorrect = requiredKeywords.every(function (keyword) {
            return enteredWords.has(keyword);
        });

        if (!isCorrect) {
            showError("La respuesta no es correcta. Prueba otra vez.");
            return;
        }

        /*
         * Evita que el usuario pulse el botón varias veces.
         */
        button.disabled = true;
        input.disabled = true;

        input.classList.remove("invalid");
        message.classList.remove("error");
        message.classList.add("success");
        message.textContent = "¡Correcto! La magia está funcionando…";

        const nextPage = form.dataset.next;

        if (!nextPage) {
            message.textContent = "¡Correcto! Has completado esta prueba.";
            console.error("Falta el atributo data-next.");
            return;
        }

        /*
         * Cambia a la siguiente página después de una pequeña pausa.
         */
        setTimeout(function () {
            window.location.href = nextPage;
        }, 700);
    });

    /*
     * Limpia el mensaje de error cuando el usuario vuelve a escribir.
     */
    input.addEventListener("input", function () {
        input.classList.remove("invalid");
        message.classList.remove("error", "success");
        message.textContent = "";
    });

    /*
     * Muestra un mensaje de error.
     */
    function showError(text) {
        message.textContent = text;
        message.classList.add("error");
        message.classList.remove("success");

        input.classList.add("invalid");
        input.focus();
    }
});
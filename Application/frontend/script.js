// Parser l'expression
function parseExpression(expression) {
    const match = expression.match(/^(\d+)\s*([\+\-\*\/])\s*(\d+)$/);
    if (!match) return null;
    return { a: Number(match[1]), operator: match[2], b: Number(match[3]) };
}

// Clavier
function ecrire() {
    const buttons = document.querySelectorAll(".button, .button0");
    const inputThing = document.querySelector("#input1");
    buttons.forEach(btn => {
        btn.addEventListener("click", () => inputThing.value += btn.textContent.trim());
    });
}

// Supprimer / annuler
function Supprimer() {
    const inputThing = document.querySelector("#input1");
    document.querySelector(".Suppr").addEventListener("click", () => {
        inputThing.value = inputThing.value.slice(0, -1);
    });
    document.querySelector(".Annuler").addEventListener("click", () => {
        inputThing.value = "";
    });
}

// Envoyer un calcul
function seConnecter() {
    const inputThing = document.querySelector("#input1");
    document.querySelector(".Valider").addEventListener("click", async () => {
        const expr = inputThing.value.trim();
        if (!expr) return alert("Veuillez entrer un calcul");

        const parsed = parseExpression(expr);
        if (!parsed) return alert("Format invalide. Exemple : 12+5");

        // Génération d'un id simple
        const id = Math.random().toString(36).substring(2, 6).toUpperCase();

        try {
            await fetch("http://localhost:3000/calculate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...parsed, taskId: id })
            });
            inputThing.value = `ID: ${id} (résultat en attente)`;

            // Vérification automatique du résultat toutes les 500ms
            const interval = setInterval(async () => {
                const res = await fetch(`http://localhost:3000/result/${id}`);
                const data = await res.json();
                if (data.result !== undefined) {
                    inputThing.value = ` ${parsed.a} ${parsed.operator} ${parsed.b} = ${data.result} (ID: ${id})`;
                    clearInterval(interval);
                }
            }, 500);

        } catch (e) {
            alert("Impossible de contacter l'API");
        }
    });
}

// Récupérer un résultat par ID
function recupererParId() {
    const inputId = document.querySelector("#input2");
    const boutonRecherche = document.querySelector(".rechercher");

    boutonRecherche.addEventListener("click", async () => {
        const id = inputId.value.trim();
        if (!id) return alert("Veuillez saisir un ID");

        try {
            const res = await fetch(`http://localhost:3000/result/${id}`);
            const data = await res.json();

            if (data.result !== undefined) {
                inputId.value = `ID:${id}  Result: ${data.result}`;
            } else {
                inputId.value = `Aucun résultat trouvé pour l'ID ${id}`;
                setTimeout(() => { inputId.value = ""; }, 2000);
            }
        } catch (e) {
            alert("Impossible de contacter l'API");
        }
    });
}

// Initialisation
ecrire();
Supprimer();
seConnecter();
recupererParId();

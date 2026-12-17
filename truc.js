let week = document.querySelector("#week");


/* =========================================================
   1. LES DONNÉES
   ========================================================= */

// Les jours affichés dans le calendrier
let days = [
    { name: "Monday",    date: "21 Sep" },
    { name: "Tuesday",   date: "22 Sep" },
    { name: "Wednesday", date: "23 Sep" },
    { name: "Thursday",  date: "24 Sep" },
    { name: "Friday",    date: "25 Sep" },
];

// Ce que l'utilisateur a choisi (rempli au fur et à mesure)
let choice = {
    name: null,      // ex : "Marie"
    job: null,       // ex : "Psychologist"
    date: null,      // ex : "Monday 21 Sep"
    time: null,      // ex : "09:20"
    duration: 20,    // toujours 20 minutes
};

// Les éléments HTML dont on a besoin
let cards          = document.querySelectorAll(".cards");
let noPreference   = document.querySelector("#chekbox1");
let confirmBtn     = document.querySelector("#confirm");
let confirmMsg     = document.querySelector("#confirmMsg");


/* =========================================================
   2. GÉNÉRER LES CRÉNEAUX
   ========================================================= */

// Transforme un nombre de minutes en texte "HH:MM"  (ex : 500 -> "08:20")
function formatTime(totalMinutes) {
    let hours   = Math.floor(totalMinutes / 60);
    let minutes = totalMinutes % 60;
    return String(hours).padStart(2, "0") + ":" + String(minutes).padStart(2, "0");
}

// Crée les boutons de créneaux entre "start" et "end" (en minutes)
// Chaque créneau a 40% de chances d'être disponible (c'est du faux, donc aléatoire)
function makeSlots(start, end) {
    let slots = ``;
    for (let m = start; m <= end; m += choice.duration) {
        let time = formatTime(m);
        let isAvailable = Math.random() < 0.4;

        if (isAvailable) {
            slots += `<button class="slot" data-time="${time}">${time}</button>`;
        } else {
            slots += `<button class="slot unavailable" disabled>${time}</button>`;
        }
    }
    return slots;
}

// Construit toute la semaine (5 jours) et l'affiche dans #week
function generateWeek() {
    let html = ``;

    for (let d of days) {
        html += `
            <div class="day" data-date="${d.name} ${d.date}">
                <div class="day-head">
                    <h3>${d.name}</h3>
                    <h4>${d.date}</h4>
                </div>
                <div class="time">
                    <h3>Morning</h3>
                    <div class="morningSlots">
                        ${makeSlots(8 * 60, 12 * 60)}
                    </div>
                    <h3>Afternoon</h3>
                    <div class="afternoonSlots">
                        ${makeSlots(13 * 60 + 40, 17 * 60 + 40)}
                    </div>
                </div>
            </div>
        `;
    }
    week.innerHTML = html;

    // Les anciens créneaux n'existent plus -> on efface l'heure choisie
    choice.date = null;
    choice.time = null;

    // On rend chaque créneau disponible cliquable
    let freeSlots = document.querySelectorAll(".slot:not(.unavailable)");
    freeSlots.forEach(function (slot) {
        slot.addEventListener("click", function () {
            selectSlot(slot);
        });
    });

    // Si "No preference" est coché, on reprend automatiquement le 1er créneau libre
    if (noPreference.checked) {
        selectEarliestSlot();
    }

    updateReview();
}


/* =========================================================
   3. LES ACTIONS DE L'UTILISATEUR
   ========================================================= */

// --- Choisir un spécialiste ---
function selectCard(card) {
    // on enlève la sélection de toutes les cartes
    cards.forEach(function (c) {
        c.classList.remove("selected");
        c.querySelector(".btn").textContent = "select";
    });

    // on sélectionne la carte cliquée
    card.classList.add("selected");
    card.querySelector(".btn").textContent = "✓ Selected";

    choice.name = card.querySelector("h3").textContent.trim();
    choice.job  = card.querySelector("h4").textContent.trim();

    noPreference.checked = false;
    generateWeek(); // chaque spécialiste a ses propres disponibilités
}

cards.forEach(function (card) {
    card.querySelector(".btn").addEventListener("click", function () {
        selectCard(card);
    });
});


// --- Choisir un créneau ---
function selectSlot(slot) {
    // on enlève l'ancien créneau sélectionné (s'il y en a un)
    let oldSlot = document.querySelector(".slot.selected");
    if (oldSlot) {
        oldSlot.classList.remove("selected");
    }

    slot.classList.add("selected");
    choice.time = slot.dataset.time;
    choice.date = slot.closest(".day").dataset.date; // on remonte jusqu'au jour

    updateReview();
}

// Sélectionne le premier créneau libre de la semaine
function selectEarliestSlot() {
    let first = document.querySelector(".slot:not(.unavailable)");
    if (first) {
        selectSlot(first);
    }
}


// --- "No preference" ---
noPreference.addEventListener("change", function () {
    // on désélectionne toutes les cartes
    cards.forEach(function (c) {
        c.classList.remove("selected");
        c.querySelector(".btn").textContent = "select";
    });

    if (noPreference.checked) {
        choice.name = "First available";
        choice.job  = "Any specialist";
        selectEarliestSlot();
    } else {
        choice.name = null;
        choice.job  = null;
    }
    updateReview();
});


/* =========================================================
   4. LE RÉCAPITULATIF
   ========================================================= */

function updateReview() {
    document.querySelector("#rName").textContent     = choice.name || "Not selected";
    document.querySelector("#rJob").textContent      = choice.job  || "-";
    document.querySelector("#rDate").textContent     = choice.date || "Choose a date";
    document.querySelector("#rTime").textContent     = choice.time || "Not yet selected";
    document.querySelector("#rDuration").textContent = choice.duration + " minutes";

    // Le bouton n'est actif que si on a un spécialiste ET un créneau
    let ready = choice.name && choice.time;
    confirmBtn.disabled = !ready;
    confirmBtn.textContent = "Confirm my appointment";

    if (ready) {
        confirmMsg.textContent = "Everything looks good!";
    } else {
        confirmMsg.textContent = "Select a specialist and a time to enable confirmation.";
    }
}

confirmBtn.addEventListener("click", function () {
    confirmBtn.textContent = "✓ Booked";
    confirmBtn.disabled = true;
    confirmMsg.textContent = "Your appointment is booked on " + choice.date + " at " + choice.time + ". See you soon!";
});


/* =========================================================
   5. AU CHARGEMENT DE LA PAGE
   ========================================================= */
generateWeek();

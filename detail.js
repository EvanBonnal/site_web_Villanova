const AGENDA_ID = '4960081'; 
const API_KEY = '3f765f2c4bf34ea0b5e73ea3cd9f3b44';

const mainContent = document.querySelector('main > article');

// 1. Récupérer l'ID depuis l'URL
const urlParams = new URLSearchParams(window.location.search);
const eventId = urlParams.get('id');

async function fetchEventDetail() {
    if (!eventId) {
        mainContent.innerHTML = '<h1>Erreur: Aucun événement sélectionné</h1><a href="index.html">Retour à l\'accueil</a>';
        return;
    }

    try {
        // L'URL spécifique pour UN SEUL événement selon l'API OpenAgenda
        const response = await fetch(`https://api.openagenda.com/v2/agendas/${AGENDA_ID}/events/${eventId}?key=${API_KEY}`);
        const event = await response.json();
        
        displayEventDetail(event.event);
        
    } catch (error) {
        console.error('Erreur:', error);
        mainContent.innerHTML = '<h1>Erreur lors du chargement de l\'événement</h1>';
    }
}

function displayEventDetail(event) {
    // 1. Titre et Description
    const title = document.querySelector('main > article h1');
    title.textContent = event.title.fr || 'Titre non disponible';

    const description = document.querySelector('main > article section:nth-of-type(2) p');
    // OpenAgenda utilise parfois longDescription ou description selon la longueur
    description.innerHTML = event.longDescription?.fr || event.description?.fr || "Aucune description disponible pour cet événement.";

    // 2. Image
    const eventImage = document.getElementById('event-image');
    if (eventImage) {
        // On cherche l'URL de l'image de 3 façons différentes pour être sûr de la trouver
        const imageUrl = event.image?.variants?.[0]?.url || event.image?.url || event.image?.base + event.image?.filename;
        
        // Si on a trouvé une URL valide chez OpenAgenda
        if (imageUrl && imageUrl !== 'NaN') {
            eventImage.src = imageUrl;
        } else {
            // Sinon, on met l'image par défaut
            eventImage.src = 'assets/img/default.jpg';
        }
        eventImage.alt = event.title?.fr || 'Image de l\'événement';
    }

    // 3. Informations Pratiques
    const dateElement = document.getElementById('event-date');
    const locationElement = document.getElementById('event-location');
    const priceElement = document.getElementById('event-price');

    // -- Gestion de la Date
    if (event.timings && event.timings.length > 0) {
        // On prend la première date disponible
        const eventDate = new Date(event.timings[0].begin); 
        // On formate la date pour l'afficher en français (ex: "jeudi 20 mai 2026 à 20:00")
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        dateElement.textContent = eventDate.toLocaleDateString('fr-FR', options);
    } else {
        dateElement.textContent = "Date non communiquée";
    }

    // -- Gestion du Lieu
    if (event.location) {
        locationElement.textContent = `${event.location.name}, ${event.location.address}`;
    } else {
        locationElement.textContent = "Lieu non spécifié";
    }

    // -- Gestion du Tarif (OpenAgenda appelle ça 'conditions')
    priceElement.textContent = event.conditions?.fr || "Non spécifié / Gratuit";

    // 4. Accessibilité : Gestion du Focus
    // Une fois le contenu chargé, on force le lecteur d'écran à lire le titre
    title.setAttribute('tabindex', '-1');
    title.focus();
}

document.addEventListener('DOMContentLoaded', fetchEventDetail);
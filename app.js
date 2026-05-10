const AGENDA_ID = '4960081'; 
const API_KEY = '3f765f2c4bf34ea0b5e73ea3cd9f3b44';
const API_URL = `https://api.openagenda.com/v2/agendas/${AGENDA_ID}/events?key=${API_KEY}&limit=6`;
let allEvents = []; // stocke les événements pour pouvoir les filtrer sans refaire appel à l'API

const eventsGrid = document.querySelector('.events-grid');
const eventsTitle = document.getElementById('events-title');

// Fonction pour récupérer les événements depuis l'API
async function fetchEvents() {
    try {
        eventsTitle.textContent = "Chargement des événements en cours...";
        
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Erreur lors de la récupération");
        
        const data = await response.json();
        
        // On sauvegarde tous les événements
        allEvents = data.events; 
        
        // On les affiche tous au départ
        displayEvents(allEvents);
        
        // On active les filtres et la recherche !
        setupInteractions(); 
        
    } catch (error) {
        console.error('Erreur:', error);
        eventsTitle.textContent = "Erreur : Impossible de charger les événements.";
    }
}

// Fonction pour créer et afficher les cartes
function displayEvents(events) {
    eventsGrid.innerHTML = ''; // On vide la grille
    eventsTitle.textContent = `${events.length} événements trouvés`;

    events.forEach(event => {
        // Utilisation de createElement pour la sécurité (évite le innerHTML direct)
        const article = document.createElement('article');
        article.classList.add('event-card');
        
        // Image
        // On vérifie d'abord si event.image existe, puis si url ou base existe
        let imgUrl = 'assets/img/default.webp'; // Valeur par défaut
        
        // Structure commune (base)
        if (event.image?.base) {
            // OpenAgenda utilise souvent un champ 'base' avec 'filename'
            imgUrl = `${event.image.base}${event.image.filename}`;
        } 
        // Structure avec variantes (parfois utilisée)
        else if (event.image?.variants?.length > 0) {
             imgUrl = event.image.variants[0].url;
        }
        // Structure directe url (rare mais possible)
        else if (event.image?.url) {
            imgUrl = event.image.url;
        }

        const imgAlt = event.title?.fr || 'Image de l\'événement';
        
        const img = document.createElement('img');
        img.src = imgUrl;
        img.alt = imgAlt;
        img.loading = "lazy";
        // ------------------------------------------

        // Titre
        const title = document.createElement('h3');
        title.textContent = event.title.fr || 'Titre non disponible';

        // Lien vers la fiche détail avec l'ID dans l'URL
        const link = document.createElement('a');
        link.href = `evenement.html?id=${event.uid}`; 
        link.textContent = 'Voir les détails';
        link.setAttribute('aria-label', `Voir les détails pour ${event.title.fr}`); // Accessibilité

        // Assemblage
        article.appendChild(img);
        article.appendChild(title);
        article.appendChild(link);
        
        eventsGrid.appendChild(article);
    });
}

// Lancement au chargement de la page
document.addEventListener('DOMContentLoaded', fetchEvents);

// Fonction pour activer la recherche et les boutons
function setupInteractions() {
    const searchInput = document.getElementById('site-search');
    const searchForm = document.querySelector('form[role="search"]');
    const filterButtons = document.querySelectorAll('nav[aria-label="Filtres par catégorie"] button');

    // 1. Empêcher la page de recharger si on appuie sur "Entrée" dans la barre de recherche
    searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        applyFilters();
    });

    // 2. Filtrer en direct quand on tape au clavier dans la barre
    searchInput.addEventListener('input', () => {
        applyFilters();
    });

    // 3. Filtrer quand on clique sur un bouton de catégorie
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            // Accessibilité : on met tous les boutons sur "false"
            filterButtons.forEach(btn => btn.setAttribute('aria-pressed', 'false'));
            
            // On met le bouton cliqué sur "true"
            button.setAttribute('aria-pressed', 'true');
            
            applyFilters();
        });
    });
}

// Fonction centrale qui croise la recherche ET la catégorie sélectionnée
function applyFilters() {
    // On récupère ce qui est tapé (en minuscules pour éviter les problèmes de majuscules)
    const searchTerm = document.getElementById('site-search').value.toLowerCase();
    
    // On cherche quel bouton de catégorie est actuellement actif
    const activeCategoryBtn = document.querySelector('nav[aria-label="Filtres par catégorie"] button[aria-pressed="true"]');
    const currentCategory = activeCategoryBtn ? activeCategoryBtn.textContent.trim().toLowerCase() : 'tous';

    // On filtre notre tableau "allEvents"
    const filteredEvents = allEvents.filter(event => {
        const title = (event.title.fr || '').toLowerCase();
        const description = (event.description?.fr || '').toLowerCase();
        const keywords = event.keywords?.fr ? event.keywords.fr.join(' ').toLowerCase() : '';

        // Est-ce que le texte tapé est dans le titre ou la description ?
        const matchesSearch = title.includes(searchTerm) || description.includes(searchTerm);

        // Est-ce que la catégorie correspond ? (On triche un peu en cherchant le mot-clé dans les textes)
        let matchesCategory = true;
        if (currentCategory !== 'tous') {
            matchesCategory = title.includes(currentCategory) || keywords.includes(currentCategory) || description.includes(currentCategory);
        }

        // On garde l'événement SEULEMENT s'il valide la recherche ET la catégorie
        return matchesSearch && matchesCategory;
    });

    // On réaffiche la grille avec les événements filtrés
    displayEvents(filteredEvents);
}
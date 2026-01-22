const API_KEY = '6dae28d1e3cd0bc893e52f09a1e0923a'; 
const BASE_URL = 'https://api.themoviedb.org/3';
const IMG_URL_SM = 'https://image.tmdb.org/t/p/w500';
const IMG_URL_LG = 'https://image.tmdb.org/t/p/original';

const translations = {
    en: {
        nav_home: "Home",
        nav_movies: "Movies",
        nav_series: "Series",
        nav_mylist: "MY LIST",
        hero_watch: "WATCH NOW",
        hero_add: "MY LIST",
        mylist_title_brand: '<span class="text-[#E50914]">MY</span> WATCHLIST',
        hero_added: "ADDED",
        pop_title: "Popular on MovieVerse",
        cat_movies: "Explore All Movies",
        cat_series: "Explore All Series",
        search_ph: "Search movies...",
        btn_load: "LOAD MORE",
        modal_status: "Status",
        modal_lang: "Language",
        modal_budget: "Budget",
        modal_revenue: "Revenue",
        modal_keywords: "Keywords",
        modal_trailer: "Watch Trailer",
        modal_story: "Storyline",
        modal_cast: "Top Cast",
        modal_similar: "More Like This",
        mylist_title: "WATCHLIST", 
        mylist_filter: "Filter & Actions",
        mylist_clear: "CLEAR ALL",
        mylist_search: "Search your list...",
        mylist_empty_title: "List is Empty",
        mylist_empty_desc: "You haven't added any movies yet.",
        mylist_browse: "Browse Movies",
        sort_default: "Default",
        sort_rating_high: "Highest Rating",
        sort_rating_low: "Lowest Rating",
        sort_newest: "Newest",
        sort_oldest: "Oldest",
        footer_faq: "FAQ",
        footer_help: "Help Center",
        footer_account: "Account",
        footer_media: "Media Center",
        footer_investor: "Investor Relations",
        footer_jobs: "Jobs",
        footer_privacy: "Privacy",
        footer_terms: "Terms of Use",
        footer_contact: "Contact Us",
        footer_legal: "Legal Notices",
        footer_cookie: "Cookie Preferences",
        footer_corp: "Corporate Information",
        footer_copy: "© 2026 MovieVerse. All Rights Reserved.",
        footer_tagline: "Your gateway to infinite worlds of entertainment.",
        newsletter_title: "Subscribe for Updates",
        newsletter_desc: "Get the latest movie releases and exclusive content delivered to your inbox.",
        newsletter_placeholder: "Enter your email address",
        newsletter_btn: "Subscribe Now"
    },
    id: {
        nav_home: "Beranda",
        nav_movies: "Film",
        nav_series: "Serial TV",
        nav_mylist: "DAFTARKU",
        hero_watch: "TONTON SEKARANG",
        hero_add: "TAMBAH LIST",
        mylist_title_brand: 'DAFTAR <span class="text-[#E50914]">TONTONAN</span>',
        hero_added: "TELAH DITAMBAH",
        pop_title: "Populer di MovieVerse",
        cat_movies: "Jelajahi Semua Film",
        cat_series: "Jelajahi Semua Serial",
        search_ph: "Cari film...",
        btn_load: "MUAT LAGI",
        modal_status: "Status",
        modal_lang: "Bahasa",
        modal_budget: "Anggaran",
        modal_revenue: "Pendapatan",
        modal_keywords: "Kata Kunci",
        modal_trailer: "Lihat Trailer",
        modal_story: "Sinopsis",
        modal_cast: "Pemeran Utama",
        modal_similar: "Film Serupa",
        mylist_title: "DAFTAR TONTONAN",
        mylist_filter: "Filter & Aksi",
        mylist_clear: "HAPUS SEMUA",
        mylist_search: "Cari di daftar...",
        mylist_empty_title: "Daftar Kosong",
        mylist_empty_desc: "Anda belum menambahkan film apa pun.",
        mylist_browse: "Cari Film",
        sort_default: "Bawaan",
        sort_rating_high: "Rating Tertinggi",
        sort_rating_low: "Rating Terendah",
        sort_newest: "Terbaru",
        sort_oldest: "Terlama",
        footer_faq: "FAQ",
        footer_help: "Pusat Bantuan",
        footer_account: "Akun",
        footer_media: "Pusat Media",
        footer_investor: "Hubungan Investor",
        footer_jobs: "Lowongan Kerja",
        footer_privacy: "Privasi",
        footer_terms: "Syarat Penggunaan",
        footer_contact: "Hubungi Kami",
        footer_legal: "Informasi Legal",
        footer_cookie: "Preferensi Cookie",
        footer_corp: "Informasi Perusahaan",
        footer_copy: "© 2026 MovieVerse. Hak Cipta Dilindungi.",
        footer_tagline: "Gerbang Anda menuju dunia hiburan tanpa batas.",
        newsletter_title: "Berlangganan Update",
        newsletter_desc: "Dapatkan rilis film terbaru dan konten eksklusif dikirim ke kotak masuk Anda.",
        newsletter_placeholder: "Masukkan alamat email Anda",
        newsletter_btn: "Berlangganan Sekarang"
    }
};

let currentLang = localStorage.getItem('movieverse_lang') || 'en';
const getApiLang = () => currentLang === 'id' ? 'id-ID' : 'en-US';

let currentPage = 1;
let currentMovies = [];
let currentGenre = null; 
let watchlist = JSON.parse(localStorage.getItem('myWatchlist')) || []; 
let popularMovies = [];
let fetchedMyListMovies = [];
let searchTimeout;
let currentType = 'movie'; 
let heroMoviesList = [];
let activeHeroIndex = 0;
let heroInterval;
let myListInterval;
let myListCurrentIndex = 0;

const navbar = document.getElementById('navbar');
const heroMainText = document.getElementById('hero-main-text');
const heroMovieBg = document.getElementById('hero-movie-bg');
const heroSideCarousel = document.getElementById('hero-side-carousel'); 
const popularCarousel = document.getElementById('popular-carousel');
const movieContainer = document.getElementById('movie-container');
const loadMoreBtn = document.getElementById('load-more');
const searchInput = document.getElementById('search');
const genreContainer = document.getElementById('genre-container');
const movieModal = document.getElementById('movie-modal');
const modalContent = document.getElementById('modal-content');
const modalDynamicBg = document.getElementById('modal-dynamic-bg');
const toastContainer = document.getElementById('toast-container');
const videoOverlay = document.getElementById('video-overlay');
const videoContainer = document.getElementById('video-container');

window.addEventListener('scroll', () => {
    if (navbar && window.scrollY > 50) navbar.classList.add('nav-scrolled');
    else if(navbar) navbar.classList.remove('nav-scrolled');
});

document.addEventListener('DOMContentLoaded', () => {
    updatePageText();
});

async function init() {
    updatePageText();
    await Promise.all([
        initHeroSection(),
        getPopularMovies(), 
        getGenres(),        
        getMovies(1)        
    ]);
}

window.changeLanguage = async function(lang) {
    if (currentLang === lang) return;

    localStorage.setItem('movieverse_lang', lang);
    currentLang = lang;

    updatePageText();
    if (document.getElementById('hero-section')) {
      
        if (heroInterval) clearInterval(heroInterval); 
        await initHeroSection(); 
       
        await getPopularMovies();
    
        if (genreContainer) await getGenres(); 
        currentPage = 1;
        currentMovies = [];
        if (movieContainer) movieContainer.innerHTML = ''; 
        await getMovies(1);
    }

    if (document.getElementById('mylist-container')) {
        loadMyListMovies(); 
    }

    const msg = lang === 'id' ? "Bahasa diubah ke Indonesia" : "Language changed to English";
    showToast(msg);  
}


document.addEventListener('DOMContentLoaded', () => {
    const langBtn = document.getElementById('desktop-lang-btn');
    const langMenu = document.getElementById('desktop-lang-menu');

    if (langBtn && langMenu) {
       
        langBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            langMenu.classList.toggle('hidden');
        });

        document.addEventListener('click', (e) => {
            if (!langBtn.contains(e.target)) {
                langMenu.classList.add('hidden');
            }
        });
    }
});


function updatePageText() {
   
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[currentLang] && translations[currentLang][key]) {
            if (el.tagName === 'INPUT') {
                el.placeholder = translations[currentLang][key];
            } else if (key === 'mylist_title_brand' || key === 'mylist_brand_title') {
                el.innerHTML = translations[currentLang][key];
            } else {
                
                const icon = el.querySelector('i');
                if (icon) {
                    let textNode = Array.from(el.childNodes).find(node => node.nodeType === 3);
                    if (textNode) textNode.textContent = " " + translations[currentLang][key];
                } else {
                    el.innerText = translations[currentLang][key];
                }
            }
        }
    });

    const langLabels = document.querySelectorAll('.lang-text');
    langLabels.forEach(span => {
        span.innerText = currentLang.toUpperCase();
    });
}


function switchMedia(type) {
    currentType = type; 
    currentPage = 1;
    currentMovies = [];
    currentGenre = null;
    const titleEl = document.getElementById('catalog-title');
    if(titleEl) {
        const key = type === 'movie' ? 'cat_movies' : 'cat_series';
        titleEl.setAttribute('data-i18n', key);
        titleEl.innerText = translations[currentLang][key];
    }
    const container = document.getElementById('movie-container');
    if(container) container.innerHTML = '';
    getGenres();
    getMovies(1);
    const catalogSection = document.getElementById('catalog');
    if(catalogSection) {
        catalogSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}


async function fetchMovieDetailsForCard(movies) {
    const promises = movies.map(async (item) => {
        let runtime = "N/A";
        let rating = item.vote_average ? item.vote_average.toFixed(1) : "N/A";
        let title = item.title || item.name; 
        let date = item.release_date || item.first_air_date;
        let year = date ? date.split('-')[0] : 'N/A';
        try {
            const res = await fetch(`${BASE_URL}/${currentType}/${item.id}?api_key=${API_KEY}&language=${getApiLang()}`);
            const details = await res.json();
            if (currentType === 'movie' && details.runtime) {
                const h = Math.floor(details.runtime / 60); const m = details.runtime % 60; runtime = `${h}h ${m}m`;
            } else if (currentType === 'tv' && details.episode_run_time && details.episode_run_time.length > 0) {
                const min = details.episode_run_time[0]; runtime = `${min}m / ep`;
            } else if (currentType === 'tv') { runtime = `${details.number_of_seasons} Ssn`; }
        } catch (e) { runtime = "?"; }
        return { ...item, title: title, year: year, runtime: runtime, rating: rating };
    });
    return await Promise.all(promises);
}

const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => { toggleMobileMenu(); });
}
function toggleMobileMenu() {
    const isOpen = mobileMenu.classList.contains('translate-y-0');
    const icon = mobileMenuBtn.querySelector('i');
    if (isOpen) {
        mobileMenu.classList.remove('translate-y-0');
        icon.classList.remove('fa-times'); icon.classList.add('fa-bars');
        document.body.style.overflow = '';
    } else {
        mobileMenu.classList.add('translate-y-0');
        icon.classList.remove('fa-bars'); icon.classList.add('fa-times');
        document.body.style.overflow = 'hidden';
    }
}

async function initHeroSection() {
    try {
        const res = await fetch(`${BASE_URL}/trending/movie/week?api_key=${API_KEY}&language=${getApiLang()}`);
        const data = await res.json();
        heroMoviesList = data.results.slice(0, 6);
        if (heroMoviesList.length > 0) {
            renderHeroSideCards(); changeHeroSlide(0); startHeroRotation();
        }
    } catch (err) {}
}

function renderHeroSideCards() {
    const heroSideCarousel = document.getElementById('hero-side-carousel');
    if(!heroSideCarousel) return;
   
    heroSideCarousel.innerHTML = heroMoviesList.map((movie, index) => `
        <div class="hero-side-card" 
             data-index="${index}" 
             onmouseenter="manualChangeHero(${index})" 
             onclick="showMovieDetails(${movie.id})">
            <img src="${IMG_URL_SM + movie.poster_path}" alt="${movie.title}" loading="lazy">
        </div>
    `).join('');
    
    const scrollContainer = heroSideCarousel.parentElement; 
    
    if (scrollContainer) {
     
        scrollContainer.addEventListener('mouseenter', () => {
            if (heroInterval) clearInterval(heroInterval);
        });

        scrollContainer.addEventListener('mouseleave', () => {
            startHeroRotation();
        });
    }
}


function startHeroRotation() {
    if (heroInterval) clearInterval(heroInterval);
   
    heroInterval = setInterval(() => {
        
        let nextIndex = (activeHeroIndex + 1) % heroMoviesList.length;
        
        changeHeroSlide(nextIndex);
    }, 4000); 
}

window.manualChangeHero = function(index) {
    if (index === activeHeroIndex) return; 
 
    if (heroInterval) clearInterval(heroInterval);
    
    changeHeroSlide(index);
}

async function changeHeroSlide(index) {
    activeHeroIndex = index;
    const movie = heroMoviesList[index];
    const allCards = document.querySelectorAll('.hero-side-card');
 
    const innerContainer = document.getElementById('hero-side-carousel');
    const scrollContainer = innerContainer ? innerContainer.parentElement : null;

    if(allCards && scrollContainer) {
        allCards.forEach(card => {
            card.classList.remove('active');
         
            if (parseInt(card.dataset.index) === index) {
                card.classList.add('active');
                
                let scrollPos;

                if (index === 0) {
                  
                    scrollPos = 0;
                } else {
                   
                    scrollPos = card.offsetLeft - (scrollContainer.clientWidth / 0.8) + (card.clientWidth / 0.8);
                }

                scrollContainer.scrollTo({
                    left: scrollPos,
                    behavior: 'smooth'
                });
            }
        });
    }

    if(movie.backdrop_path && heroMovieBg) {
        const bgUrl = (window.innerWidth > 768) ? IMG_URL_LG : IMG_URL_SM;
        heroMovieBg.style.backgroundImage = `url(${bgUrl + movie.backdrop_path})`;
        heroMovieBg.classList.remove('opacity-0');
    }

    if(heroMainText) {
        heroMainText.classList.add('opacity-0', 'translate-y-4'); 
        
        setTimeout(async () => {
            let runtime = "N/A"; let genres = ""; let trailerKey = null;
            let rating = movie.vote_average ? movie.vote_average.toFixed(1) : "N/A";
            
            try {
                const [detailRes, videoRes] = await Promise.all([
                    fetch(`${BASE_URL}/movie/${movie.id}?api_key=${API_KEY}&language=${getApiLang()}`),
                    fetch(`${BASE_URL}/movie/${movie.id}/videos?api_key=${API_KEY}&language=${getApiLang()}`) 
                ]);
                const detailData = await detailRes.json();
                const videoData = await videoRes.json();

                if(detailData.runtime) { const h = Math.floor(detailData.runtime / 60); const m = detailData.runtime % 60; runtime = `${h}h ${m}m`; }
                if(detailData.genres) genres = detailData.genres.slice(0, 3).map(g => g.name).join(', ');
                
                let trailer = videoData.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
                if(!trailer) {
                     const enVideoRes = await fetch(`${BASE_URL}/movie/${movie.id}/videos?api_key=${API_KEY}&language=en-US`);
                     const enVideoData = await enVideoRes.json();
                     trailer = enVideoData.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
                }
                if(trailer) trailerKey = trailer.key;

            } catch(e) {} 

            const year = movie.release_date ? movie.release_date.split('-')[0] : 'N/A';
            const isFav = watchlist.includes(movie.id);
            const tWatch = translations[currentLang]['hero_watch'];
            const tAdd = isFav ? translations[currentLang]['hero_added'] : translations[currentLang]['hero_add'];

            heroMainText.innerHTML = `
                <div class="flex flex-col gap-4 items-start text-left">
                    <h1 class="hero-title">${movie.title}</h1>
                    <div class="hero-meta">
                        <span class="text-green-400 font-bold"><i class="fas fa-star text-yellow-500"></i> ${rating}</span>
                        <span class="dot"></span><span>${year}</span>
                        <span class="dot"></span><span>${genres}</span>
                        <span class="dot"></span><span>${runtime}</span>
                    </div>
                    <p class="hero-description">${movie.overview}</p>
                    <div class="flex gap-4 mt-4">
                        <button onclick="${trailerKey ? `playTrailer('${trailerKey}')` : `showMovieDetails(${movie.id})`}" class="btn-hero btn-primary shadow-lg shadow-red-900/30">
                            <i class="fas fa-play"></i> <span data-i18n="hero_watch">${tWatch}</span>
                        </button>
                        <button onclick="toggleFavorite(event, ${movie.id}, this)" class="btn-hero btn-secondary hero-fav-btn ${isFav ? 'bg-white/20' : ''}">
                            <i class="${isFav ? 'fas fa-check' : 'fas fa-plus'}"></i> <span data-i18n="${isFav ? 'hero_added' : 'hero_add'}">${tAdd}</span>
                        </button>
                    </div>
                </div>
            `;
            updateHeroFavBtnState(movie.id);
            heroMainText.classList.remove('opacity-0', 'translate-y-4'); 
        }, 300);
    }
}

function updateHeroFavBtnState(movieId) {
     const heroFavBtn = document.querySelector('.hero-fav-btn');
     if(heroFavBtn) {
         heroFavBtn.addEventListener('click', function(e) {
             setTimeout(() => {
                 const isNowFav = watchlist.includes(movieId);
                 const span = this.querySelector('span');
                 const key = isNowFav ? 'hero_added' : 'hero_add';
                 span.setAttribute('data-i18n', key);
                 span.innerText = translations[currentLang][key];
                 const icon = this.querySelector('i');
                 icon.className = isNowFav ? 'fas fa-check' : 'fas fa-plus';
                 this.classList.toggle('bg-white/20', isNowFav);
             }, 50);
         });
    }
}

window.scrollCarousel = (id, direction) => {
    const container = document.getElementById(id);
    if (container) {
        const scrollAmount = container.clientWidth * 0.8;
        container.scrollBy({ left: direction * scrollAmount, behavior: 'smooth' });
    }
};

function createMovieCardHTML(movie) {
    const isFav = watchlist.includes(movie.id);
    
    return `
        <div class="poster-card group relative" onclick="showMovieDetails(${movie.id})">
            <img src="${IMG_URL_SM + movie.poster_path}" alt="${movie.title}" loading="lazy">
            
            <div class="absolute top-2 left-2 bg-black/70 backdrop-blur-md px-2 py-1 rounded-md flex items-center gap-1 z-30 shadow-lg border border-white/10 group-hover:opacity-0 transition-opacity duration-300">
                <i class="fas fa-star text-yellow-400 text-[10px]"></i>
                <span class="text-[10px] font-bold text-white">${movie.rating}</span>
            </div>

            <div class="absolute top-2 right-2 bg-black/70 backdrop-blur-md px-2 py-1 rounded-md text-[10px] font-bold text-white z-30 shadow-lg border border-white/10 group-hover:opacity-0 transition-opacity duration-300">
                ${movie.year}
            </div>

            <div class="absolute bottom-2 right-2 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded text-[10px] text-white font-medium z-30 border border-white/10 group-hover:opacity-0 transition-opacity duration-300">
                ${movie.runtime}
            </div>

            <button class="fav-btn ${isFav ? 'active' : ''}" onclick="toggleFavorite(event, ${movie.id}, this)">
                <i class="${isFav ? 'fas' : 'far'} fa-heart"></i>
            </button>

            <button class="view-detail-btn">View Detail</button>
            
            <div class="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-3 pointer-events-none">
                <h3 class="text-sm font-bold text-white leading-tight mb-1 drop-shadow-md truncate">${movie.title}</h3>
                <div class="flex items-center text-xs text-gray-400 font-medium">
                    <span>${movie.year}</span> </div>
            </div>
        </div>
    `;
}

if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            const term = e.target.value.trim().toLowerCase();
            if (term) {
                if(movieContainer) { movieContainer.innerHTML = Array(5).fill('<div class="poster-card skeleton w-full aspect-[2/3] rounded-md"></div>').join(''); }
                fetch(`${BASE_URL}/search/${currentType}?api_key=${API_KEY}&language=${getApiLang()}&query=${term}&page=1&include_adult=false`)
                    .then(res => res.json())
                    .then(data => {
                        if (movieContainer) movieContainer.innerHTML = '';
                        if (data.results.length > 0) {
                            displayMovies(data.results);
                            document.getElementById('catalog').scrollIntoView({ behavior: 'smooth', block: 'start' });
                        } else {
                            const errMsg = currentLang === 'id' ? `Tidak ada hasil untuk "${term}"` : `No results found for "${term}"`;
                            movieContainer.innerHTML = `<div class="col-span-full flex flex-col items-center justify-center py-10 text-gray-500"><i class="fas fa-search text-4xl mb-4 opacity-50"></i><p>${errMsg}</p></div>`;
                        }
                        if (loadMoreBtn) loadMoreBtn.style.display = 'none';
                    })
                    .catch(err => { console.error(err); showToast("Error searching", "error"); });
            } else {
                currentPage = 1; getMovies(1); if (loadMoreBtn) loadMoreBtn.style.display = 'block';
            }
        }, 500);
    });
}

async function getPopularMovies() {
    try {
        const res = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=${getApiLang()}&page=1`);
        const data = await res.json();
        popularMovies = data.results.slice(0, 15);
        if (popularMovies.length > 0) await renderPopularCarousel();
    } catch (err) {}
}

async function renderPopularCarousel() {
    if(!popularCarousel) return;
    const tempType = currentType; currentType = 'movie'; 
    const detailedPopular = await fetchMovieDetailsForCard(popularMovies);
    currentType = tempType; 
    popularCarousel.innerHTML = detailedPopular.map(movie => createMovieCardHTML(movie)).join('');
}

async function getGenres() {
    try {
        const res = await fetch(`${BASE_URL}/genre/${currentType}/list?api_key=${API_KEY}&language=${getApiLang()}`);
        const data = await res.json();
        let tagsHTML = `<button class="genre-btn active" onclick="filterGenre(null, this)">All</button>`;
        data.genres.slice(0, 12).forEach(g => tagsHTML += `<button class="genre-btn" onclick="filterGenre(${g.id}, this)">${g.name}</button>`);
        if(genreContainer) genreContainer.innerHTML = tagsHTML;
    } catch (err) {}
}

function filterGenre(id, btn) {
    document.querySelectorAll('.genre-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentGenre = id; currentPage = 1; currentMovies = []; getMovies(currentPage);
}

async function getMovies(page = 1) {
    if(!movieContainer) return;
    if(page === 1) movieContainer.innerHTML = Array(10).fill('<div class="poster-card skeleton w-full aspect-[2/3] rounded-md"></div>').join('');
    const url = currentGenre ? `${BASE_URL}/discover/${currentType}?api_key=${API_KEY}&language=${getApiLang()}&sort_by=popularity.desc&page=${page}&with_genres=${currentGenre}` : `${BASE_URL}/${currentType}/popular?api_key=${API_KEY}&language=${getApiLang()}&page=${page}`;
    try {
        const res = await fetch(url); const data = await res.json();
        if(page === 1) movieContainer.innerHTML = '';
        currentMovies = page === 1 ? data.results : [...currentMovies, ...data.results];
        await displayMovies(data.results);
        if(loadMoreBtn) loadMoreBtn.style.display = data.page >= data.total_pages ? 'none' : 'block';
    } catch(e) { console.error(e); }
}

async function displayMovies(movies) {
    if(!movieContainer) return;
    const detailedMovies = await fetchMovieDetailsForCard(movies);
    detailedMovies.forEach(movie => {
        const movieEl = document.createElement('div');
        movieEl.innerHTML = createMovieCardHTML(movie);
        movieContainer.appendChild(movieEl.firstElementChild);
    });
}

function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = 'toast';
    const icon = type === 'success' ? '<i class="fas fa-check-circle text-green-500 text-lg"></i>' : '<i class="fas fa-info-circle text-blue-500 text-lg"></i>';
    toast.innerHTML = `${icon}<span>${message}</span>`;
    toastContainer.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3000);
}

function toggleFavorite(event, id, btn) {
    if(event) event.stopPropagation();
    const validId = parseInt(id); const index = watchlist.indexOf(validId);
    if (index > -1) {
        watchlist.splice(index, 1);
        const msg = currentLang === 'id' ? 'Dihapus dari Daftar' : 'Removed from My List';
        showToast(msg, 'info');
    } else {
        watchlist.push(validId);
        const msg = currentLang === 'id' ? 'Ditambahkan ke Daftar' : 'Added to My List';
        showToast(msg);
    }
    localStorage.setItem('myWatchlist', JSON.stringify(watchlist));
    document.querySelectorAll(`.fav-btn[onclick*="${validId}"], .hero-fav-btn[onclick*="${validId}"]`).forEach(b => {
       const isFav = watchlist.includes(validId);
       if(b.classList.contains('fav-btn')) {
           b.classList.toggle('active', isFav);
           b.querySelector('i').className = isFav ? 'fas fa-heart' : 'far fa-heart';
       }
       if(b.classList.contains('hero-fav-btn')) {
           const key = isFav ? 'hero_added' : 'hero_add';
           b.innerHTML = `<i class="${isFav ? 'fas fa-check' : 'fas fa-plus'}"></i> <span data-i18n="${key}">${translations[currentLang][key]}</span>`;
           b.classList.toggle('bg-white/20', isFav);
       }
    });
}

async function showMovieDetails(id) {
    try {
       
        const [movie, videos, similar, credits, external, keywords] = await Promise.all([
            fetch(`${BASE_URL}/${currentType}/${id}?api_key=${API_KEY}&language=${getApiLang()}`).then(r => r.json()),
            fetch(`${BASE_URL}/${currentType}/${id}/videos?api_key=${API_KEY}&language=${getApiLang()}`).then(r => r.json()),
            fetch(`${BASE_URL}/${currentType}/${id}/similar?api_key=${API_KEY}&language=${getApiLang()}&page=1`).then(r => r.json()),
            fetch(`${BASE_URL}/${currentType}/${id}/credits?api_key=${API_KEY}&language=${getApiLang()}`).then(r => r.json()),
            fetch(`${BASE_URL}/${currentType}/${id}/external_ids?api_key=${API_KEY}`).then(r => r.json()),
            fetch(`${BASE_URL}/${currentType}/${id}/keywords?api_key=${API_KEY}`).then(r => r.json())
        ]);

      
        let similarWithDetails = [];
        if (similar.results.length > 0) {
            const slicedSimilar = similar.results.slice(0, 8);
            similarWithDetails = await Promise.all(slicedSimilar.map(async (m) => {
                try {
                    const res = await fetch(`${BASE_URL}/${currentType}/${m.id}?api_key=${API_KEY}&language=${getApiLang()}`);
                    const det = await res.json();
                    let runtimeStr = "N/A";
                    
                    if (currentType === 'movie' && det.runtime) {
                        const h = Math.floor(det.runtime / 60);
                        const min = det.runtime % 60;
                        runtimeStr = `${h}h ${min}m`;
                    } else if (currentType === 'tv') {
                        runtimeStr = det.number_of_seasons ? `${det.number_of_seasons} Ssn` : "N/A";
                    }
                    return { ...m, runtimeStr };
                } catch (e) {
                    return { ...m, runtimeStr: "" };
                }
            }));
        }

        const realTitle = movie.title || movie.name;
        const realDate = movie.release_date || movie.first_air_date;
        const year = realDate ? realDate.split('-')[0] : ''; // Tahun Utama
        
        let runtime = "";
        if (currentType === 'movie' && movie.runtime) {
            const h = Math.floor(movie.runtime / 60);
            const m = movie.runtime % 60;
            runtime = `${h}h ${m}m`;
        } else if (currentType === 'tv') {
            runtime = `${movie.number_of_seasons} Season(s)`;
        }

        let trailer = videos.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
        if (!trailer) {
            const enVideoRes = await fetch(`${BASE_URL}/${currentType}/${id}/videos?api_key=${API_KEY}&language=en-US`);
            const enVideoData = await enVideoRes.json();
            trailer = enVideoData.results.find(v => v.type === 'Trailer' && v.site === 'YouTube');
        }

        const bgImage = movie.backdrop_path ? IMG_URL_LG + movie.backdrop_path : '';
        const genres = movie.genres.map(g => g.name).join(', ');
        const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
        const isFav = watchlist.includes(movie.id);
        const formatCurrency = (val) => val === 0 || !val ? '-' : new Intl.NumberFormat(currentLang === 'id' ? 'id-ID' : 'en-US', {
            style: 'currency',
            currency: 'USD',
            maximumSignificantDigits: 3
        }).format(val);

        let socialHTML = `<div class="social-links-container">`;
        if (movie.homepage) socialHTML += `<a href="${movie.homepage}" target="_blank" class="social-btn website" title="Website"><i class="fas fa-link"></i></a>`;
        if (external.imdb_id) socialHTML += `<a href="https://www.imdb.com/title/${external.imdb_id}" target="_blank" class="social-btn imdb" title="IMDb"><i class="fab fa-imdb text-xl"></i></a>`;
        socialHTML += `</div>`;

        const keywordsArray = keywords.keywords ? keywords.keywords : (keywords.results ? keywords.results : []);
        const keywordsHTML = keywordsArray.slice(0, 15).map(k => `<span class="tag-pill">${k.name}</span>`).join('');
        const statusClass = movie.status === 'Released' || movie.status === 'Returning Series' ? 'status-released' : 'status-production';

        const castHTML = credits.cast && credits.cast.length > 0 ? credits.cast.slice(0, 10).map(actor => `
            <div class="text-center w-20 flex-shrink-0 group cursor-pointer">
                <div class="w-16 h-16 mx-auto mb-2 rounded-full overflow-hidden border-2 border-white/10 group-hover:border-[#E50914] transition-all relative">
                    <img src="${actor.profile_path ? IMG_URL_SM + actor.profile_path : 'https://ui-avatars.com/api/?name=' + actor.name + '&background=random'}" class="w-full h-full object-cover">
                </div>
                <p class="text-[10px] font-bold text-gray-200 truncate group-hover:text-[#E50914] transition-colors">${actor.name}</p>
                <p class="text-[9px] text-gray-500 truncate">${actor.character}</p>
            </div>`).join('') : '<p class="text-gray-500 text-sm">No cast information available.</p>';

        modalDynamicBg.style.backgroundImage = `url(${bgImage})`;
        const t = translations[currentLang];

        modalContent.innerHTML = `
        <div class="flex flex-col md:flex-row gap-8 relative z-10 items-start"> 
            
            <div class="hidden md:block w-72 flex-shrink-0 sticky top-0 transition-all duration-300">
                <div class="rounded-xl overflow-hidden border border-white/10 mb-6 relative group shadow-[0_10px_40px_-10px_rgba(0,0,0,0.7)]">
                    <img src="${IMG_URL_SM + movie.poster_path}" class="w-full object-cover">
                    
                    <div class="absolute top-3 right-3 bg-black/70 backdrop-blur-md px-2 py-1 rounded text-xs font-bold text-white z-20 border border-white/10 shadow-lg">
                        ${year}
                    </div>

                    ${trailer ? `<div class="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer backdrop-blur-[2px]" onclick="playTrailer('${trailer.key}')"><div class="w-16 h-16 bg-[#E50914] rounded-full flex items-center justify-center shadow-lg transform scale-0 group-hover:scale-100 transition-transform duration-300"><i class="fas fa-play text-white text-xl ml-1"></i></div></div>` : ''}
                </div>
                
                <div class="sidebar-glass">${socialHTML}<div class="flex flex-col gap-1"><div class="info-row"><span class="info-label"><i class="fas fa-info-circle"></i> ${t.modal_status}</span><span class="status-badge ${statusClass}">${movie.status}</span></div><div class="info-row"><span class="info-label"><i class="fas fa-globe"></i> ${t.modal_lang}</span><span class="info-value">${movie.original_language.toUpperCase()}</span></div>${currentType === 'movie' ? `<div class="info-row"><span class="info-label"><i class="fas fa-money-bill-wave"></i> ${t.modal_budget}</span><span class="info-value text-gray-300">${formatCurrency(movie.budget)}</span></div><div class="info-row"><span class="info-label"><i class="fas fa-chart-line"></i> ${t.modal_revenue}</span><span class="info-value text-green-400">${formatCurrency(movie.revenue)}</span></div>` : ''}</div><div class="mt-6 pt-4 border-t border-white/10"><h4 class="text-gray-500 text-xs font-bold uppercase mb-2">${t.modal_keywords}</h4><div class="tags-container">${keywordsHTML || '<span class="text-gray-600 text-xs italic">No tags</span>'}</div></div></div>
            </div>

            <div class="flex-grow text-white min-h-[500px]">
                <h2 class="text-4xl md:text-5xl font-black mb-3 tracking-tight leading-tight">${realTitle}</h2>
                <div class="flex items-center gap-4 text-sm text-gray-300 mb-8 font-medium"><div class="bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 px-2 py-1 rounded flex items-center gap-1"><i class="fas fa-star text-xs"></i> ${rating}</div><span>${year}</span><span class="w-1 h-1 bg-gray-500 rounded-full"></span><span>${runtime}</span><span class="w-1 h-1 bg-gray-500 rounded-full"></span><span class="text-white border border-white/20 px-2 py-0.5 rounded text-xs">${genres}</span></div>
                <div class="flex gap-4 mb-10">
                    ${trailer ? `<button onclick="playTrailer('${trailer.key}')" class="bg-[#E50914] hover:bg-[#b20710] text-white px-8 py-3 rounded font-bold transition flex items-center gap-2 shadow-lg shadow-red-600/20"><i class="fas fa-play"></i> ${t.modal_trailer}</button>` : ''}
                    <button onclick="toggleFavorite(null, ${movie.id}, null); this.innerHTML = watchlist.includes(${movie.id}) ? '<i class=\\'fas fa-check\\'></i> ${t.hero_added}' : '<i class=\\'fas fa-plus\\'></i> ${t.hero_add}'; this.classList.toggle('bg-white/20', watchlist.includes(${movie.id}))" class="px-8 py-3 rounded font-bold transition border border-gray-500 hover:border-white hover:bg-white/10 flex items-center gap-2 ${isFav ? 'bg-white/20 border-white' : 'text-gray-300'}"><i class="${isFav ? 'fas fa-check' : 'fas fa-plus'}"></i> ${isFav ? t.hero_added : t.hero_add}</button>
                </div>
                <div class="mb-2"><span class="text-[#E50914] text-sm font-bold uppercase tracking-widest">${t.modal_story}</span></div>
                <p class="text-gray-300 leading-relaxed mb-10 text-lg font-light">${movie.overview}</p>
                <div class="mb-10"><h3 class="font-bold text-white mb-5 text-lg flex items-center gap-2"><i class="fas fa-users text-[#E50914]"></i> ${t.modal_cast}</h3><div class="flex gap-4 overflow-x-auto pb-4 custom-scroll hide-scrollbar">${castHTML}</div></div>
                
                ${similarWithDetails.length > 0 ? `
                <h3 class="font-bold text-white mb-5 text-lg border-t border-white/10 pt-8 flex items-center gap-2">
                    <i class="fas fa-film text-[#E50914]"></i> ${t.modal_similar}
                </h3>
                
                <div class="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-4 gap-4 pb-10">
                    ${similarWithDetails.map(m => {
                        const mDate = m.release_date || m.first_air_date;
                        const mYear = mDate ? mDate.split('-')[0] : '';
                        
                        return `
                        <div class="poster-card relative w-full aspect-[2/3] rounded-md overflow-hidden cursor-pointer group" onclick="showMovieDetails(${m.id})">
                            <img src="${IMG_URL_SM + m.poster_path}" alt="${m.title || m.name}" loading="lazy" class="w-full h-full object-cover transition duration-500 group-hover:scale-110 group-hover:brightness-75">
                            
                            <div class="absolute top-2 left-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded flex items-center gap-1 z-30 border border-white/10">
                                <i class="fas fa-star text-yellow-400 text-[9px]"></i>
                                <span class="text-[9px] font-bold text-white">${m.vote_average.toFixed(1)}</span>
                            </div>

                            <div class="absolute top-2 right-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded text-[9px] text-white font-bold z-30 border border-white/10 shadow-sm">
                                ${mYear}
                            </div>

                            <div class="absolute bottom-2 right-2 bg-black/60 backdrop-blur-md px-2 py-0.5 rounded text-[9px] text-white font-medium z-30 border border-white/10 group-hover:opacity-0 transition-opacity duration-300">
                                ${m.runtimeStr}
                            </div>

                            <div class="absolute inset-0 bg-gradient-to-t from-black via-black/80 to-transparent opacity-0 group-hover:!opacity-100 transition-all duration-500 ease-out z-[100] flex items-end justify-center p-4 translate-y-8 group-hover:translate-y-0">
                                <h4 class="text-white font-bold text-center text-sm leading-tight drop-shadow-md select-none mb-1">
                                    ${m.title || m.name}
                                </h4>
                            </div>
                        </div>`;
                    }).join('')}
                </div>` : ''}
            </div>
        </div>
        `;
        movieModal.classList.remove('hidden');
        setTimeout(() => movieModal.classList.remove('opacity-0'), 10);
        document.body.style.overflow = 'hidden';
    } catch (e) {
        console.error("Error modal:", e);
        showToast("Failed to load details", "error");
    }
}

function closeModal() {
    movieModal.classList.add('opacity-0');
    setTimeout(() => { movieModal.classList.add('hidden'); modalDynamicBg.style.backgroundImage = ''; document.body.style.overflow = ''; }, 300);
}

function playTrailer(key) {
    const videoContainer = document.getElementById('video-container');
    const videoOverlay = document.getElementById('video-overlay');
    
    if (videoContainer && videoOverlay) {
        videoContainer.innerHTML = `<iframe class="w-full h-full rounded-lg shadow-2xl" src="https://www.youtube.com/embed/${key}?autoplay=1&modestbranding=1&rel=0" title="YouTube video player" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`;
        videoOverlay.classList.remove('hidden');
    } else {
        console.error("Elemen video-container atau video-overlay tidak ditemukan di HTML.");
    }
}

function closeTrailer() {
    const videoContainer = document.getElementById('video-container');
    const videoOverlay = document.getElementById('video-overlay');
    
    if (videoOverlay) {
        videoOverlay.classList.add('hidden');
    }
    if (videoContainer) {
        videoContainer.innerHTML = '';
    }
}

if(loadMoreBtn) loadMoreBtn.addEventListener('click', () => { currentPage++; getMovies(currentPage); });

async function loadMyListMovies() {
    const container = document.getElementById('mylist-container');
    const emptyState = document.getElementById('mylist-empty');
    const countLabel = document.getElementById('mylist-count');
    const controls = document.getElementById('mylist-controls'); 
    if (!container) return; 
    watchlist = JSON.parse(localStorage.getItem('myWatchlist')) || [];
    if(countLabel) countLabel.innerText = `${watchlist.length} Items`;
    if (watchlist.length === 0) {
        container.innerHTML = ''; container.classList.add('hidden');
        if(emptyState) { emptyState.classList.remove('hidden'); setTimeout(() => emptyState.classList.remove('opacity-0'), 50); }
        if(controls) controls.classList.add('hidden');
        return;
    }
    if(controls) controls.classList.remove('hidden');
    container.classList.remove('hidden'); if(emptyState) emptyState.classList.add('hidden');
    container.innerHTML = Array(watchlist.length).fill('<div class="poster-card skeleton w-full aspect-[2/3] rounded-md"></div>').join('');
    try {
        const moviePromises = watchlist.map(async (id) => {
            try {
                let res = await fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}&language=${getApiLang()}`); let isTv = false;
                if (!res.ok) { res = await fetch(`${BASE_URL}/tv/${id}?api_key=${API_KEY}&language=${getApiLang()}`); isTv = true; }
                if (!res.ok) return null; 
                const data = await res.json();
                let title = data.title || data.name; let date = data.release_date || data.first_air_date; let year = date ? date.split('-')[0] : 'N/A';
                let runtime = "N/A"; let rating = data.vote_average ? data.vote_average.toFixed(1) : "0.0";
                if (!isTv && data.runtime) { const h = Math.floor(data.runtime / 60); const m = data.runtime % 60; runtime = `${h}h ${m}m`; } else if (isTv && data.number_of_seasons) { runtime = `${data.number_of_seasons} Ssn`; }
                return { ...data, title, year, runtime, rating, media_type: isTv ? 'tv' : 'movie' };
            } catch (err) { return null; }
        });
        const results = await Promise.all(moviePromises);
        fetchedMyListMovies = results.filter(m => m !== null);
        renderMyList(fetchedMyListMovies);
    } catch (e) { console.error(e); }
}

function renderMyList(movies) {
    const container = document.getElementById('mylist-container');
    container.innerHTML = '';
    if (myListInterval) clearInterval(myListInterval);
    if (movies.length === 0) return;

    movies.forEach((movie, index) => {
        const movieEl = document.createElement('div');
        movieEl.innerHTML = createMovieCardHTML(movie);
        const card = movieEl.firstElementChild;
        card.classList.add('card-deal-animation');
        card.style.animationDelay = `${index * 150}ms`; 

        const favBtn = card.querySelector('.fav-btn');
        favBtn.setAttribute('onclick', `removeFromMyListUI(event, ${movie.id}, this)`);
        favBtn.classList.add('active'); 

        card.addEventListener('mouseenter', () => {
            clearInterval(myListInterval); 
            updateMyListBackground(movie);
           
            document.querySelectorAll('#mylist-container .poster-card').forEach(c => c.classList.remove('auto-active'));
            card.classList.add('auto-active');

            const containerWidth = container.offsetWidth;
            const cardOffset = card.offsetLeft;
            const cardWidth = card.offsetWidth;
            const scrollPos = cardOffset - (containerWidth / 2) + (cardWidth / 2);
            
            container.scrollTo({
                left: scrollPos,
                behavior: 'smooth'
            });
        });

        card.addEventListener('mouseleave', () => { 
            card.classList.remove('auto-active'); 
            startMyListAutoCycle(movies);
        });

        container.appendChild(card);
    });
    startMyListAutoCycle(movies);
}

function startMyListAutoCycle(movies) {
    if (myListInterval) clearInterval(myListInterval);
    const container = document.getElementById('mylist-container');
    if(!container || movies.length === 0) return;

    myListInterval = setInterval(() => {
        myListCurrentIndex = (myListCurrentIndex + 1) % movies.length;
        const movie = movies[myListCurrentIndex];
        updateMyListBackground(movie);
        
        const cards = container.querySelectorAll('.poster-card');
        cards.forEach((c, idx) => { 
            if(idx === myListCurrentIndex) {
                c.classList.add('auto-active');
                
                const scrollPos = c.offsetLeft - (container.offsetWidth / 2) + (c.offsetWidth / 2);
                container.scrollTo({ left: scrollPos, behavior: 'smooth' });
            } else {
                c.classList.remove('auto-active');
            }
        });
    }, 3000); 
}

function updateMyListBackground(movie) {
    const bgContainer = document.getElementById('global-backdrop');
    if (!bgContainer) return;
    const imgUrl = movie.backdrop_path ? IMG_URL_LG + movie.backdrop_path : IMG_URL_LG + movie.poster_path;
    const img = new Image(); img.src = imgUrl;
    img.onload = () => { bgContainer.style.backgroundImage = `url('${imgUrl}')`; bgContainer.classList.add('active'); };
}

function sortMyList(criteria) {
    if(fetchedMyListMovies.length === 0) return;
    let sortedMovies = [...fetchedMyListMovies];
    switch(criteria) {
        case 'rating_desc': sortedMovies.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating)); break;
        case 'rating_asc': sortedMovies.sort((a, b) => parseFloat(a.rating) - parseFloat(b.rating)); break;
        case 'year_desc': sortedMovies.sort((a, b) => parseInt(b.year || 0) - parseInt(a.year || 0)); break;
        case 'year_asc': sortedMovies.sort((a, b) => parseInt(a.year || 0) - parseInt(b.year || 0)); break;
        default: sortedMovies = fetchedMyListMovies; break;
    }
    renderMyList(sortedMovies);
    const msg = currentLang === 'id' ? 'Diurutkan' : 'Sorted';
    showToast(`${msg}: ${criteria}`, 'info');
}

function pickRandomMovie() {
    if(fetchedMyListMovies.length === 0) return;
    const randomIndex = Math.floor(Math.random() * fetchedMyListMovies.length);
    const selectedMovie = fetchedMyListMovies[randomIndex];
    showMovieDetails(selectedMovie.id);
    const msg = currentLang === 'id' ? 'Acak Film Terpilih!' : 'Random pick selected!';
    showToast(`🎲 ${msg}`, "success");
}

function clearMyList() {
    if(watchlist.length === 0) return;
    const confirmMsg = currentLang === 'id' ? 'Hapus SEMUA film dari daftar?' : 'Remove ALL movies from your list?';
    if(confirm(confirmMsg)) {
        watchlist = []; localStorage.setItem('myWatchlist', JSON.stringify(watchlist));
        fetchedMyListMovies = []; loadMyListMovies();
        showToast(currentLang === 'id' ? 'Semua dihapus' : "All movies removed", "info");
    }
}

function removeFromMyListUI(event, id, btn) {
    event.stopPropagation();
    const index = watchlist.indexOf(id);
    if (index > -1) {
        watchlist.splice(index, 1);
        localStorage.setItem('myWatchlist', JSON.stringify(watchlist));
        showToast(currentLang === 'id' ? 'Dihapus dari Daftar' : 'Removed from My List', 'info');
        const card = btn.closest('.poster-card');
        card.style.transition = 'all 0.3s ease'; card.style.transform = 'scale(0)';
        setTimeout(() => {
            card.remove(); const countLabel = document.getElementById('mylist-count');
            if(countLabel) countLabel.innerText = `${watchlist.length} Items`;
            fetchedMyListMovies = fetchedMyListMovies.filter(m => m.id !== id);
            if(watchlist.length === 0) loadMyListMovies(); 
        }, 300);
    }
}

if (document.getElementById('hero-section')) { init(); }
if (document.getElementById('mylist-container')) { loadMyListMovies(); }

const myListSearchInput = document.getElementById('mylist-search');
if (myListSearchInput) {
    myListSearchInput.addEventListener('input', (e) => {
        const term = e.target.value.toLowerCase();
        const filteredMovies = fetchedMyListMovies.filter(movie => movie.title.toLowerCase().includes(term));
        renderMyList(filteredMovies);
        const countLabel = document.getElementById('mylist-count');
        if(countLabel) countLabel.innerText = `${filteredMovies.length} Items`;
    });
}
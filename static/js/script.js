document.addEventListener('DOMContentLoaded', function () {

    /* ============================================================
       1. TYPEWRITER EFFECT (Homepage)
       ============================================================ */
    const typewriterEl = document.getElementById('typewriter');
    if (typewriterEl) {
        const phrases = [
            "Temukan berita ANTI HOAX tentang Indonesia.",
            "Didukung algoritma BM25 terbaik.",
            "Ribuan artikel, satu pencarian.",
            "Dibuat oleh Sucipto Budiono.",
        ];
        let phraseIndex = 0;
        let charIndex = 0;
        let isDeleting = false;

        const cursor = typewriterEl.querySelector('.cursor-blink');

        function type() {
            const current = phrases[phraseIndex];
            const displayed = isDeleting
                ? current.substring(0, charIndex - 1)
                : current.substring(0, charIndex + 1);

            // Rebuild text node before cursor
            typewriterEl.childNodes[0]
                ? (typewriterEl.childNodes[0].textContent = displayed)
                : typewriterEl.insertBefore(document.createTextNode(displayed), cursor);

            if (!isDeleting) charIndex++;
            else charIndex--;

            if (!isDeleting && charIndex === current.length) {
                isDeleting = true;
                setTimeout(type, 2000);
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                phraseIndex = (phraseIndex + 1) % phrases.length;
                setTimeout(type, 400);
            } else {
                setTimeout(type, isDeleting ? 40 : 55);
            }
        }

        // Ensure text node exists
        typewriterEl.insertBefore(document.createTextNode(''), typewriterEl.querySelector('.cursor-blink'));
        setTimeout(type, 700);
    }


    /* ============================================================
       2. ANIMATED COUNTER (Homepage stats)
       ============================================================ */
    const counters = document.querySelectorAll('.stat-number[data-target]');
    if (counters.length > 0) {
        const animateCounter = (el) => {
            const target = parseInt(el.dataset.target, 10);
            const duration = 1800;
            const step = target / (duration / 16);
            let current = 0;

            const update = () => {
                current = Math.min(current + step, target);
                el.textContent = Math.floor(current).toLocaleString('id-ID');
                if (current < target) requestAnimationFrame(update);
                else el.textContent = target.toLocaleString('id-ID') + (target >= 1000 ? '+' : '');
            };
            requestAnimationFrame(update);
        };

        // Start counter when visible
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    animateCounter(e.target);
                    observer.unobserve(e.target);
                }
            });
        }, { threshold: 0.5 });

        counters.forEach(c => observer.observe(c));
    }


    /* ============================================================
       3. SEARCH FORM LOADING STATE (Homepage)
       ============================================================ */
    const searchForm = document.getElementById('searchForm');
    const searchBtn  = document.getElementById('searchBtn');
    if (searchForm && searchBtn) {
        searchForm.addEventListener('submit', () => {
            searchBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>&nbsp; Mencari...';
            searchBtn.disabled = true;
        });
    }


    /* ============================================================
       4. RESULT CARDS — Staggered Fade-in + BM25 Progress Bar
       ============================================================ */
    const resultCards = document.querySelectorAll('.result-card');

    if (resultCards.length > 0) {
        // Find max score for normalization
        let maxScore = 0;
        resultCards.forEach(card => {
            const score = parseFloat(card.dataset.score) || 0;
            if (score > maxScore) maxScore = score;
        });

        // Staggered animation
        resultCards.forEach((card, index) => {
            setTimeout(() => {
                card.classList.add('visible');

                // Animate score bar after card appears
                setTimeout(() => {
                    const bar = card.querySelector('.score-bar-fill');
                    if (bar) {
                        const score = parseFloat(bar.dataset.score) || 0;
                        const pct = maxScore > 0 ? (score / maxScore) * 100 : 0;
                        bar.style.width = Math.min(pct, 100) + '%';
                    }
                }, 300);

            }, 100 + index * 120);
        });


        /* ============================================================
           5. KEYWORD HIGHLIGHT in title and content
           ============================================================ */
        if (typeof SEARCH_QUERY !== 'undefined' && SEARCH_QUERY.trim()) {
            const keywords = SEARCH_QUERY.trim().split(/\s+/).filter(k => k.length > 2);

            const highlightNode = (node) => {
                if (node.nodeType === Node.TEXT_NODE) {
                    let text = node.textContent;
                    let html = text;
                    keywords.forEach(kw => {
                        const re = new RegExp(`(${kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
                        html = html.replace(re, '<mark class="keyword-highlight">$1</mark>');
                    });
                    if (html !== text) {
                        const span = document.createElement('span');
                        span.innerHTML = html;
                        node.parentNode.replaceChild(span, node);
                    }
                } else if (node.nodeType === Node.ELEMENT_NODE && !['A','MARK','SCRIPT','STYLE'].includes(node.tagName)) {
                    Array.from(node.childNodes).forEach(highlightNode);
                }
            };

            resultCards.forEach(card => {
                const title   = card.querySelector('h3');
                const content = card.querySelector('.content');
                if (title)   highlightNode(title);
                if (content) highlightNode(content);
            });
        }
    }

});
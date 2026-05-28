const firebaseConfig = {
  apiKey: "AIzaSyDzCbT_hz2oTItNi9AAumY-ll6mLUZQ4m0",
  authDomain: "aura-seoul.firebaseapp.com",
  projectId: "aura-seoul",
  storageBucket: "aura-seoul.firebasestorage.app",
  messagingSenderId: "746124454692",
  appId: "1:746124454692:web:5b13ddfbda3338da42e1b1",
  measurementId: "G-4G3GB6Y9NC"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();

document.addEventListener('DOMContentLoaded', () => {
    // Header styling on scroll
    const header = document.querySelector('.header');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            header.classList.add('scrolled');
            header.classList.remove('on-hero');
        } else {
            header.classList.remove('scrolled');
            header.classList.add('on-hero');
        }
    });

    // Hero Fade Slider
    const slides = document.querySelectorAll('.slide');
    let currentSlide = 0;

    function nextSlide() {
        if (slides.length === 0) return;
        slides[currentSlide].classList.remove('active');
        currentSlide = (currentSlide + 1) % slides.length;
        slides[currentSlide].classList.add('active');
    }

    if (slides.length > 0) {
        setInterval(nextSlide, 5000);
    }

    // Horizontal Menu Slider - Auto Scroll with Smooth Loop
    const sliderContainer = document.querySelector('.menu-slider-container');
    const sliderTrack = document.querySelector('.menu-slider-track');
    
    if (sliderTrack && sliderContainer) {
        // Clone items for infinite loop effect
        const originalItems = Array.from(sliderTrack.children);
        originalItems.forEach(item => {
            const clone = item.cloneNode(true);
            sliderTrack.appendChild(clone);
        });

        let scrollPos = 0;
        const speed = 0.8; // Smooth walking speed

        function autoScroll() {
            scrollPos += speed;
            if (scrollPos >= sliderTrack.scrollWidth / 2) {
                scrollPos = 0; // Seamless reset
            }
            sliderContainer.scrollLeft = scrollPos;
            requestAnimationFrame(autoScroll);
        }

        autoScroll();
    }

    // Fade-in animation on scroll
    const fadeElements = document.querySelectorAll('.fade-in, .fade-in-up');
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, { threshold: 0.1 });
    fadeElements.forEach(el => observer.observe(el));

    // Language Toggle
    const langBtns = document.querySelectorAll('.lang-btn');
    const transElements = document.querySelectorAll('[data-ko]');
    const placeholderElements = document.querySelectorAll('[data-ko-placeholder]');
    
    langBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const lang = btn.getAttribute('data-lang');
            langBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Translate innerHTML
            transElements.forEach(el => {
                const text = el.getAttribute(`data-${lang}`);
                if (text) el.innerHTML = text;
            });
            
            // Translate placeholders
            placeholderElements.forEach(el => {
                const text = el.getAttribute(`data-${lang}-placeholder`);
                if (text) el.setAttribute('placeholder', text);
            });
        });
    });

    // Theme Toggle (Dark Mode)
    const themeBtn = document.getElementById('theme-toggle');
    const rootElement = document.documentElement;

    function applyTheme(isDark) {
        if (isDark) {
            rootElement.setAttribute('data-theme', 'dark');
            themeBtn.innerText = '☀️';
            localStorage.setItem('aura_theme', 'dark');
        } else {
            rootElement.removeAttribute('data-theme');
            themeBtn.innerText = '🌙';
            localStorage.setItem('aura_theme', 'light');
        }
    }

    // Load saved theme
    const savedTheme = localStorage.getItem('aura_theme');
    if (savedTheme === 'dark') {
        applyTheme(true);
    }

    themeBtn?.addEventListener('click', () => {
        const isDark = rootElement.hasAttribute('data-theme');
        applyTheme(!isDark);
    });


    // Review Form Logic
    const reviewForm = document.getElementById('review-form');
    const reviewsContainer = document.getElementById('reviews-container');

    if (reviewForm && reviewsContainer) {
        reviewForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const nameInput = reviewForm.querySelector('input');
            const ratingSelect = reviewForm.querySelector('select');
            const textInput = reviewForm.querySelector('textarea');

            const name = nameInput.value;
            const rating = ratingSelect.options[ratingSelect.selectedIndex].text;
            const text = textInput.value;
            const date = new Date().toISOString().split('T')[0].split('-').join('.');

            // Create new review card
            const newCard = document.createElement('div');
            newCard.className = 'review-card';
            newCard.innerHTML = `
                <div class="review-meta">
                    <span class="review-author">${name} / ${rating}</span>
                    <span class="review-date">${date}</span>
                </div>
                <p class="review-text">"${text}"</p>
            `;

            reviewsContainer.insertBefore(newCard, reviewsContainer.firstChild);
            reviewForm.reset();
            alert('리뷰가 등록되었습니다! 감사합니다.');
        });
    }

    // Board Logic with Firebase Firestore
    const boardTableBody = document.getElementById('board-body');
    const boardWriteBtn = document.querySelector('.board-write-btn');
    const modalOverlay = document.getElementById('modal-overlay');
    const writeModal = document.getElementById('write-modal');
    const viewModal = document.getElementById('view-modal');
    const modalCloses = document.querySelectorAll('.modal-close');

    function openModal(modal) {
        modalOverlay.classList.add('active');
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        modalOverlay.classList.remove('active');
        writeModal.classList.remove('active');
        viewModal.classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    boardWriteBtn?.addEventListener('click', () => openModal(writeModal));
    modalOverlay?.addEventListener('click', closeModal);
    modalCloses.forEach(btn => btn.addEventListener('click', closeModal));

    const postsCol = db.collection('board_posts');

    function loadPosts() {
        postsCol.orderBy('createdAt', 'desc').onSnapshot(async (snapshot) => {
            if (snapshot.empty) {
                const initial = [
                    { cat: 'review', catText: '리뷰', subject: '평생 잊지 못할 저녁 식사였습니다.', author: '이*혁', date: '2026.05.20', content: '정말 최고의 경험이었습니다. 특히 메인 코스가 훌륭했어요.', replies: [], createdAt: new Date().getTime() - 10000 },
                    { cat: 'review', catText: '리뷰', subject: '조용한 분위기에서 멋진 식사였습니다.', author: '박*은', date: '2026.05.18', content: '차분한 분위기에서 즐기는 파인 다이닝이 인상적이었습니다.', replies: [], createdAt: new Date().getTime() - 20000 },
                    { cat: 'inquiry', catText: '문의', subject: '단체석 예약 문의 드립니다.', author: '최*우', date: '2026.05.15', content: '6인이 방문하려고 하는데 룸 예약이 가능한가요?', replies: [], createdAt: new Date().getTime() - 30000 }
                ];
                for (let post of initial) {
                    await postsCol.add(post);
                }
                return;
            }

            // Clear existing non-pinned rows
            const existingRows = boardTableBody.querySelectorAll('tr:not(.pinned-row)');
            existingRows.forEach(row => row.remove());

            snapshot.forEach((docSnap) => {
                const post = docSnap.data();
                const row = document.createElement('tr');
                row.setAttribute('data-id', docSnap.id);
                row.innerHTML = `
                    <td>-</td>
                    <td><span class="tag ${post.cat}">${post.catText}</span></td>
                    <td class="board-subject" data-content="${post.content}">${post.subject}</td>
                    <td>${post.author}</td>
                    <td>${post.date}</td>
                `;
                // Store replies as stringified JSON in the row for easy access
                row.dataset.replies = JSON.stringify(post.replies || []);
                boardTableBody.appendChild(row);
            });
        });
    }

    // Handle Writing Post
    const boardWriteForm = document.getElementById('board-write-form');
    boardWriteForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const subject = document.getElementById('post-subject').value;
        const author = document.getElementById('post-author').value;
        const content = document.getElementById('post-content').value;
        const date = new Date().toISOString().split('T')[0].split('-').join('.');

        const newPost = {
            cat: 'review',
            catText: '리뷰',
            subject: subject,
            author: author,
            date: date,
            content: content,
            replies: [],
            createdAt: new Date().getTime()
        };

        try {
            await postsCol.add(newPost);
            boardWriteForm.reset();
            closeModal();
        } catch (error) {
            console.error("Error adding document: ", error);
            alert('글 작성에 실패했습니다.');
        }
    });

    // Handle Viewing Post & Replies
    let currentViewingDocId = null;
    boardTableBody?.addEventListener('click', (e) => {
        const subjectCell = e.target.closest('.board-subject');
        if (subjectCell) {
            const row = subjectCell.parentElement;
            const docId = row.getAttribute('data-id');
            const subject = subjectCell.innerText;
            const author = row.cells[3].innerText;
            const date = row.cells[4].innerText;
            const content = subjectCell.getAttribute('data-content') || "상세 내용이 없습니다.";
            
            let replies = [];
            try {
                replies = JSON.parse(row.dataset.replies || "[]");
            } catch(err) {}

            currentViewingDocId = docId;
            document.getElementById('view-subject').innerText = subject;
            document.getElementById('view-author').innerText = author;
            document.getElementById('view-date').innerText = date;
            document.getElementById('view-content').innerText = content;
            
            const replyContainer = document.getElementById('replies-container');
            replyContainer.innerHTML = ""; 
            replies.forEach(reply => {
                const replyItem = document.createElement('div');
                replyItem.className = 'reply-item';
                replyItem.innerText = `└ [${reply.author || '방문자'}] ${reply.text}`;
                replyContainer.appendChild(replyItem);
            });

            // Show delete button for user posts (non-pinned)
            const deleteBtn = document.getElementById('delete-post-btn');
            if (deleteBtn) {
                deleteBtn.style.display = row.classList.contains('pinned-row') ? 'none' : 'inline-block';
            }

            openModal(viewModal);
        }
    });

    // Handle Deletion
    const deletePostBtn = document.getElementById('delete-post-btn');
    deletePostBtn?.addEventListener('click', async () => {
        if (!currentViewingDocId) return;
        if (confirm('이 게시글을 정말 삭제하시겠습니까? (Admin 권한)')) {
            try {
                await postsCol.doc(currentViewingDocId).delete();
                closeModal();
                alert('게시글이 삭제되었습니다.');
            } catch (error) {
                console.error("Error deleting document: ", error);
                alert('삭제 권한이 없거나 오류가 발생했습니다.');
            }
        }
    });

    // Handle Reply Form (Firebase Update)
    const replyForm = document.getElementById('reply-form');
    replyForm?.addEventListener('submit', async (e) => {
        e.preventDefault();
        if (!currentViewingDocId) return;

        const textarea = replyForm.querySelector('textarea');
        const replyText = textarea.value;
        
        let replyAuthor = prompt('답글을 작성하실 이름을 입력해주세요:', '방문자');
        if (replyAuthor === null) return; // User cancelled
        if (replyAuthor.trim() === '') replyAuthor = '방문자';

        const newReply = {
            text: replyText,
            author: replyAuthor,
            createdAt: new Date().getTime()
        };

        try {
            await postsCol.doc(currentViewingDocId).update({
                replies: firebase.firestore.FieldValue.arrayUnion(newReply)
            });

            const replyContainer = document.getElementById('replies-container');
            const replyItem = document.createElement('div');
            replyItem.className = 'reply-item';
            replyItem.innerText = `└ [${newReply.author}] ${newReply.text}`;
            replyContainer.appendChild(replyItem);

            textarea.value = '';
        } catch (error) {
            console.error("Error adding reply: ", error);
            alert('답글 작성에 실패했습니다.');
        }
    });

    // Initial Load
    loadPosts();

    // ─── Burgundy Cursor Dot ───
    const dot = document.getElementById('cursor-dot');
    if (dot && window.matchMedia('(pointer: fine)').matches) {

        // 커서와 정확히 동기화 - lag 없이 즉시 이동
        window.addEventListener('mousemove', (e) => {
            dot.style.left = e.clientX + 'px';
            dot.style.top  = e.clientY + 'px';
        });

        // Hover effect on interactable elements
        const interactables = document.querySelectorAll(
            'a, button, [role="button"], label, input, textarea, select, .board-subject, .menu-slide-item'
        );
        interactables.forEach(el => {
            el.addEventListener('mouseenter', () => dot.classList.add('hovered'));
            el.addEventListener('mouseleave', () => dot.classList.remove('hovered'));
        });

        // Click pulse
        window.addEventListener('mousedown', () => dot.classList.add('clicked'));
        window.addEventListener('mouseup',   () => dot.classList.remove('clicked'));
    }
});

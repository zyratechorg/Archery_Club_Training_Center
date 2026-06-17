document.addEventListener('DOMContentLoaded', () => {
  const filterBtns = document.querySelectorAll('.filter-btn');
  const galleryItems = document.querySelectorAll('.gallery-item');
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = lightbox ? lightbox.querySelector('.lightbox-img') : null;
  const lightboxClose = lightbox ? lightbox.querySelector('.lightbox-close') : null;
  
  let currentFilteredItems = Array.from(galleryItems);
  let currentIndex = 0;

  // --- GALLERY FILTERING ---
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      // Toggle Active Class
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterValue = btn.getAttribute('data-filter');

      // Filter Logic
      galleryItems.forEach(item => {
        if (filterValue === 'all' || item.classList.contains(filterValue)) {
          item.style.display = 'block';
          setTimeout(() => {
            item.style.opacity = '1';
            item.style.transform = 'scale(1)';
          }, 50);
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.8)';
          setTimeout(() => {
            item.style.display = 'none';
          }, 300);
        }
      });

      // Update active filtered set for lightbox paging
      setTimeout(() => {
        currentFilteredItems = Array.from(galleryItems).filter(item => item.style.display !== 'none');
      }, 350);
    });
  });

  // --- PREMIUM LIGHTBOX ---
  if (lightbox && lightboxImg) {
    // Open Lightbox
    galleryItems.forEach(item => {
      item.addEventListener('click', () => {
        const img = item.querySelector('img');
        const imgSrc = img.getAttribute('src') || img.style.backgroundImage.slice(5, -2);
        
        lightboxImg.setAttribute('src', imgSrc);
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden'; // Lock scrolling
        
        // Track current index in filtered list
        currentIndex = currentFilteredItems.indexOf(item);
      });
    });

    // Close Lightbox
    function closeLightbox() {
      lightbox.classList.remove('active');
      document.body.style.overflow = 'auto'; // Restore scroll
    }

    if (lightboxClose) {
      lightboxClose.addEventListener('click', closeLightbox);
    }

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-content')) {
        closeLightbox();
      }
    });

    // Keyboard controls (Esc, Arrow Left, Arrow Right)
    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('active')) return;

      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowRight') {
        navigateLightbox(1);
      } else if (e.key === 'ArrowLeft') {
        navigateLightbox(-1);
      }
    });

    // Pager controls inside lightbox (if present)
    const prevBtn = lightbox.querySelector('.lightbox-prev');
    const nextBtn = lightbox.querySelector('.lightbox-next');

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateLightbox(-1);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        navigateLightbox(1);
      });
    }

    function navigateLightbox(dir) {
      if (currentFilteredItems.length === 0) return;
      
      currentIndex += dir;
      if (currentIndex < 0) {
        currentIndex = currentFilteredItems.length - 1;
      } else if (currentIndex >= currentFilteredItems.length) {
        currentIndex = 0;
      }
      
      const nextItem = currentFilteredItems[currentIndex];
      const nextImg = nextItem.querySelector('img');
      const nextSrc = nextImg.getAttribute('src');
      
      // Smooth transition image swap
      lightboxImg.style.opacity = '0';
      setTimeout(() => {
        lightboxImg.setAttribute('src', nextSrc);
        lightboxImg.style.opacity = '1';
      }, 150);
    }
  }
});

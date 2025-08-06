
function isVisibleInViewportStrict(el) {
  const rect = el.getBoundingClientRect();
  const buffer = 20;
  return (
    rect.top >= 0 + buffer &&
    rect.bottom <= (window.innerHeight - buffer)
  );
}

const selectors = [
  'ytd-compact-video-renderer',
  'ytd-rich-item-renderer',
  'ytd-video-renderer'
];

function scanVisibleVideos() {
  let visibleVideos = [];

  selectors.forEach((sel) => {
    document.querySelectorAll(sel).forEach((video) => {
      if (!isVisibleInViewportStrict(video)) return;

      const titleEl = video.querySelector('#video-title');
      if (!titleEl) return;
      const title = titleEl.textContent.trim();
      if (!title) return;

      let videoLink = '';
      const linkEl = titleEl.closest('a') || video.querySelector('a[href*="/watch?v="]') || video.querySelector('a[href*="youtu.be/"]');
      if (linkEl && linkEl.href) {
        videoLink = linkEl.href;
      } else if (titleEl.href) {
        videoLink = titleEl.href;
      }

      if (videoLink && !videoLink.startsWith('http')) {
        videoLink = `https://www.youtube.com${videoLink}`;
      }

      visibleVideos.push({ title, link: videoLink, starred: false });

      if (!video.querySelector('.highlight-checkbox')) {
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.className = 'highlight-checkbox';

        checkbox.addEventListener('change', function () {
          chrome.storage.local.get({ videos: [] }, (data) => {
            data.videos = data.videos.map((v) =>
              v.title === title ? { ...v, starred: this.checked } : v
            );
            chrome.storage.local.set({ videos: data.videos });
          });

          if (this.checked) {
            video.classList.add('highlighted-video');
          } else {
            video.classList.remove('highlighted-video');
          }
        });

        video.prepend(checkbox);
      }
    });
  });

  // Remove duplicates by title
  const seen = new Set();
  visibleVideos = visibleVideos.filter(v => {
    if (seen.has(v.title)) return false;
    seen.add(v.title);
    return true;
  });

  chrome.storage.local.get({ videos: [] }, (data) => {
    const prev = data.videos || [];
    const updated = [...prev];
    const seenTitles = new Set(prev.map(v => v.title));

    visibleVideos.forEach(v => {
      const existing = prev.find(p => p.title === v.title);
      if (existing) {
        if (!existing.link && v.link) {
          existing.link = v.link;
        }
      } else {
        updated.push(v);
      }
    });

    chrome.storage.local.set({ videos: updated });
  });
}

let scrollTimeout;
function throttledScan() {
  if (scrollTimeout) return;
  scrollTimeout = setTimeout(() => {
    scrollTimeout = null;
    requestAnimationFrame(scanVisibleVideos);
  }, 300);
}

window.addEventListener('scroll', throttledScan);
window.addEventListener('resize', throttledScan);
window.addEventListener('load', scanVisibleVideos);

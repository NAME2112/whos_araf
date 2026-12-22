const progressBar = document.getElementById("progressBar");

function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progressBar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
}

window.addEventListener("scroll", updateProgress, { passive: true });
updateProgress();

// Local demo comments: stored only in this browser, not shared online.
const commentForm = document.getElementById("commentForm");
const commentList = document.getElementById("commentList");
const commentCount = document.getElementById("commentCount");
const storageKey = "shahirPortfolioComments";

function getComments() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || "[]");
  } catch {
    return [];
  }
}

function renderComments() {
  const comments = getComments();
  commentCount.textContent = `${comments.length} ${comments.length === 1 ? "NOTE" : "NOTES"}`;
  commentList.replaceChildren();

  comments.slice().reverse().forEach((item) => {
    const card = document.createElement("article");
    card.className = "comment-item";

    const heading = document.createElement("div");
    const name = document.createElement("strong");
    name.textContent = item.name;

    const time = document.createElement("time");
    time.textContent = item.date;

    const message = document.createElement("p");
    message.textContent = item.comment;

    heading.append(name, time);
    card.append(heading, message);
    commentList.append(card);
  });
}

commentForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("commentName").value.trim();
  const comment = document.getElementById("commentText").value.trim();
  if (!name || !comment) return;

  const comments = getComments();
  comments.push({
    name,
    comment,
    date: new Date().toLocaleDateString()
  });

  localStorage.setItem(storageKey, JSON.stringify(comments.slice(-30)));
  commentForm.reset();
  renderComments();
});

renderComments();

// GSAP animations.
if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);

  gsap.from(".hero-copy > *", {
    y: 35,
    opacity: 0,
    duration: 1,
    stagger: 0.12,
    ease: "power3.out",
    delay: 0.15
  });

  gsap.from(".portrait-wrap", {
    opacity: 0,
    x: 70,
    rotate: 8,
    duration: 1.2,
    ease: "power3.out",
    delay: 0.35
  });

  gsap.utils.toArray(
    ".about-content, .work-heading, .project-card, .steps, .comment-layout, .contact > *:not(.section-index):not(footer)"
  ).forEach((el) => {
    gsap.from(el, {
      y: 55,
      opacity: 0,
      duration: 0.9,
      ease: "power2.out",
      scrollTrigger: {
        trigger: el,
        start: "top 82%",
        toggleActions: "play none none reverse"
      }
    });
  });

  gsap.to(".portrait-wrap", {
    y: -90,
    ease: "none",
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: "bottom top",
      scrub: true
    }
  });

  gsap.to(".about-number", {
    x: -80,
    ease: "none",
    scrollTrigger: {
      trigger: ".about",
      start: "top bottom",
      end: "bottom top",
      scrub: true
    }
  });
}

// Spotify player: each button selects its own Spotify embed.
// Khoka is deliberately hard-wired to the exact album link supplied by Shahir.
const musicFrame = document.getElementById("musicFrame");
const musicNow = document.getElementById("musicNow");
const trackButtons = document.querySelectorAll(".track[data-spotify]");

const KHOKA_ALBUM_PATH = "album/3J4Nxy3YJ5HUtPiM40lkjr";

trackButtons.forEach((track) => {
  track.addEventListener("click", () => {
    let spotifyPath = track.dataset.spotify || "";

    // Force the fifth/Khoka button to use the supplied Pritom Hasan album,
    // even if an older playlist ID is still present in the HTML.
    const title = (track.dataset.title || "").toLowerCase();
    const visibleTitle = (track.textContent || "").toLowerCase();
    if (title.includes("khoka") || visibleTitle.includes("khoka")) {
      spotifyPath = KHOKA_ALBUM_PATH;
    }

    if (!spotifyPath) return;

    musicNow.textContent = track.dataset.title || "Selected track";
    trackButtons.forEach((item) => {
      item.classList.toggle("active", item === track);
    });

    if (spotifyPath.startsWith("search/")) {
      window.open(
        `https://open.spotify.com/${spotifyPath}`,
        "_blank",
        "noopener,noreferrer"
      );
      return;
    }

    musicFrame.src =
      `https://open.spotify.com/embed/${spotifyPath}?utm_source=generator&theme=0`;
  });
});

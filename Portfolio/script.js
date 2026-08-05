// hamburger menu toggle
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("navLinks");

hamburger.addEventListener("click", function () {
  navLinks.classList.toggle("active");
});

// close menu when a link is clicked (mobile)
document.querySelectorAll(".nav-links a").forEach(function (link) {
  link.addEventListener("click", function () {
    navLinks.classList.remove("active");
  });
});

// animate skill bars when they come into view
const skillBars = document.querySelectorAll(".fill");
let skillsAnimated = false;

function animateSkills() {
  const skillsSection = document.getElementById("skills");
  const position = skillsSection.getBoundingClientRect().top;
  const screenHeight = window.innerHeight;

  if (position < screenHeight - 100 && !skillsAnimated) {
    skillBars.forEach(function (bar) {
      bar.style.width = bar.style.width; // widths are already set inline in HTML
      bar.style.width = bar.getAttribute("style").split("width:")[1];
    });
    skillsAnimated = true;
  }
}

// simpler version - just trigger the CSS transition by re-setting width
function triggerSkillFill() {
  const skillsSection = document.getElementById("skills");
  const position = skillsSection.getBoundingClientRect().top;
  const screenHeight = window.innerHeight;

  if (position < screenHeight - 100 && !skillsAnimated) {
    skillBars.forEach(function (bar) {
      const targetWidth = bar.style.width;
      bar.style.width = "0%";
      setTimeout(function () {
        bar.style.width = targetWidth;
      }, 100);
    });
    skillsAnimated = true;
  }
}

window.addEventListener("scroll", triggerSkillFill);
window.addEventListener("load", triggerSkillFill);

// back to top button
const backToTopBtn = document.getElementById("backToTop");

window.addEventListener("scroll", function () {
  if (window.scrollY > 400) {
    backToTopBtn.style.display = "block";
  } else {
    backToTopBtn.style.display = "none";
  }
});

backToTopBtn.addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// contact form - just a demo, doesn't actually send anywhere
const contactForm = document.getElementById("contactForm");
const formMsg = document.getElementById("formMsg");

contactForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const name = document.getElementById("name").value;

  if (name.trim() === "") {
    formMsg.textContent = "Please enter your name.";
    return;
  }

  formMsg.textContent = "Thanks " + name + "! I'll get back to you soon.";
  contactForm.reset();
});

// resume button - placeholder since there's no actual resume file yet
const resumeBtn = document.getElementById("resumeBtn");
resumeBtn.addEventListener("click", function (e) {
  e.preventDefault();
  alert("Resume coming soon! Add your PDF and link it here.");
});

// KONFIGURASI GLOBAL
const API_BASE = "http://127.0.0.1:8000/api/";

// NAVBAR SCROLL EFFECT
const navbar = document.getElementById("navbar");

window.addEventListener("scroll", () => {
  if (window.scrollY > 50) {
    navbar.classList.add("scrolled");
  } else {
    navbar.classList.remove("scrolled");
  }
});

// SCROLL ANIMATION

function animateOnScroll() {
  const elements = document.querySelectorAll(".animate-on-scroll");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.15 },
  );

  elements.forEach((el) => observer.observe(el));
}

// HERO SLIDER (GESER 1 KALI SAAT LOAD)
let currentHeroSlide = 0;
const heroTrack = document.getElementById("heroSliderTrack");
const heroDots = document.querySelectorAll(".hero-dot");
let autoSlideTimeout;

function goToHeroSlide(index) {
  currentHeroSlide = index;
  heroTrack.style.transform = `translateX(-${index * 50}%)`;

  heroDots.forEach((dot, i) => {
    dot.classList.toggle("active", i === index);
  });
}

window.addEventListener("load", () => {
  autoSlideTimeout = setTimeout(() => {
    goToHeroSlide(1);
  }, 3000);
});

heroDots.forEach((dot, index) => {
  dot.addEventListener("click", () => {
    clearTimeout(autoSlideTimeout);
    goToHeroSlide(index);
  });
});

// AUTH MODAL LOGIC
const modal = document.getElementById("authModal");
const loginFormContainer = document.getElementById("loginFormContainer");
const registerFormContainer = document.getElementById("registerFormContainer");

function showLogin() {
  loginFormContainer.style.display = "block";
  registerFormContainer.style.display = "none";
}

function showRegister() {
  loginFormContainer.style.display = "none";
  registerFormContainer.style.display = "block";
}

function closeModal() {
  modal.classList.remove("show");
}

// EVENT BINDING (MODAL TRIGGERS)
document.getElementById("openLoginBtn").addEventListener("click", () => {
  showLogin();
  modal.classList.add("show");
});

document.getElementById("openRegisterBtn").addEventListener("click", () => {
  showRegister();
  modal.classList.add("show");
});

document.getElementById("heroLoginBtn").addEventListener("click", () => {
  showLogin();
  modal.classList.add("show");
});

document.getElementById("heroRegisterBtn").addEventListener("click", () => {
  showRegister();
  modal.classList.add("show");
});

document.getElementById("ctaRegisterBtn").addEventListener("click", () => {
  showRegister();
  modal.classList.add("show");
});

document
  .getElementById("closeAuthModalBtn")
  .addEventListener("click", closeModal);

document.getElementById("toRegisterLink").addEventListener("click", (e) => {
  e.preventDefault();
  showRegister();
});

document.getElementById("toLoginLink").addEventListener("click", (e) => {
  e.preventDefault();
  showLogin();
});

modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});

// FORGOT PASSWORD LOGIC
const forgotPasswordModal = document.getElementById("forgotPasswordModal");
const forgotPasswordForm = document.getElementById("forgotPasswordForm");

function openForgotPasswordModal() {
  closeModal();
  forgotPasswordModal.classList.add("show");
}

function closeForgotPasswordModal() {
  forgotPasswordModal.classList.remove("show");
  if (forgotPasswordForm) forgotPasswordForm.reset();
}

document.getElementById("forgotPasswordLink").addEventListener("click", (e) => {
  e.preventDefault();
  openForgotPasswordModal();
});

document.getElementById("backToLoginLink").addEventListener("click", (e) => {
  e.preventDefault();
  closeForgotPasswordModal();
  showLogin();
  modal.classList.add("show");
});

if (document.getElementById("closeForgotPasswordModal")) {
  document
    .getElementById("closeForgotPasswordModal")
    .addEventListener("click", closeForgotPasswordModal);
}

if (forgotPasswordModal) {
  forgotPasswordModal.addEventListener("click", (e) => {
    if (e.target === forgotPasswordModal) closeForgotPasswordModal();
  });
}

if (forgotPasswordForm) {
  forgotPasswordForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("forgotEmail").value.trim();
    const submitBtn = forgotPasswordForm.querySelector("button[type='submit']");
    const originalBtnText = submitBtn.textContent;

    submitBtn.textContent = "Mengirim...";
    submitBtn.disabled = true;

    try {
      const res = await fetch(API_BASE + "auth/forgot-password/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (res.ok) {
        alert(
          data.message +
            "\n\n(Cek terminal Django Anda untuk melihat link reset password)",
        );
        closeForgotPasswordModal();
      } else {
        alert(data.error || "Terjadi kesalahan.");
      }
    } catch (err) {
      console.error(err);
      alert("Gagal terhubung ke server.");
    } finally {
      submitBtn.textContent = originalBtnText;
      submitBtn.disabled = false;
    }
  });
}

// LOGIN FORM SUBMIT
document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();

  try {
    const res = await fetch(API_BASE + "login/", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json();

    if (res.ok && data.token) {
      localStorage.setItem("token", data.token);
      closeModal();
      window.location.href = "/dashboard/";
    } else {
      alert(data.error || "Login gagal");
    }
  } catch (err) {
    alert("Gagal terhubung ke server");
  }
});

// REGISTER FORM SUBMIT

document
  .getElementById("registerForm")
  .addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("registerEmail").value.trim();
    const username = document.getElementById("registerUsername").value.trim();
    const password = document.getElementById("registerPassword").value.trim();
    const password2 = document.getElementById("registerPassword2").value.trim();

    if (password !== password2) {
      alert("Password tidak cocok");
      return;
    }

    try {
      const res = await fetch(API_BASE + "register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password, password2 }),
      });
      const data = await res.json();

      if (res.ok && data.token) {
        localStorage.setItem("token", data.token);
        closeModal();
        window.location.href = "/dashboard/";
      } else {
        alert(data.error || "Registrasi gagal");
      }
    } catch (err) {
      alert("Gagal terhubung ke server");
    }
  });

// GOOGLE LOGIN
function handleGoogleLogin() {
  window.location.href = "http://127.0.0.1:8000/login/google-oauth2/";
}

document
  .getElementById("googleLoginBtn")
  ?.addEventListener("click", handleGoogleLogin);
document
  .getElementById("googleRegisterBtn")
  ?.addEventListener("click", handleGoogleLogin);

// INIT & GOOGLE ERROR HANDLER
window.addEventListener("load", () => {
  animateOnScroll();

  // CEK APAKAH ADA PARAMETER ERROR DARI GOOGLE LOGIN
  const urlParams = new URLSearchParams(window.location.search);

  console.log(" [DEBUG JS] URL Params saat ini:", urlParams.toString());

  if (urlParams.get("google_error") === "unregistered") {
    console.log(" [DEBUG JS] Parameter error terdeteksi! Membuka modal...");

    // Buka Modal Login
    showLogin();
    modal.classList.add("show");

    // Tampilkan pesan error di dalam modal
    const errorDiv = document.getElementById("googleLoginError");
    if (errorDiv) {
      errorDiv.style.display = "block";
    }

    // Bersihkan URL agar pesan tidak muncul lagi saat user refresh halaman
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  // 2. AUTO HIDE DJANGO MESSAGES (Notifikasi di atas)
  const messages = document.querySelectorAll(".alert-message");
  messages.forEach((msg) => {
    setTimeout(() => {
      msg.style.transition = "opacity 0.5s ease, transform 0.5s ease";
      msg.style.opacity = "0";
      msg.style.transform = "translateY(-20px)";
      setTimeout(() => msg.remove(), 500);
    }, 6000); // Hilang setelah 6 detik
  });
});

// 3. EVENT LISTENER: Jika user klik "Daftar" di dalam pesan error Google
document.addEventListener("DOMContentLoaded", () => {
  const errorToRegisterLink = document.getElementById("errorToRegisterLink");
  if (errorToRegisterLink) {
    errorToRegisterLink.addEventListener("click", (e) => {
      e.preventDefault();
      // Sembunyikan pesan error
      const errorDiv = document.getElementById("googleLoginError");
      if (errorDiv) errorDiv.style.display = "none";
      // Pindah ke tab Register
      showRegister();
    });
  }
});

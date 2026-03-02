// ১. এনিমেশন শুরু (AOS - Animate On Scroll)
if (typeof AOS !== 'undefined') {
    AOS.init({ duration: 800, once: true });
}

// ২. এলিমেন্ট সিলেকশন
const header = document.getElementById('header');
const progressBar = document.getElementById('scroll-progress');
const slides = document.querySelectorAll('.slide');
const nextBtn = document.getElementById('next');
const prevBtn = document.getElementById('prev');
const themeToggle = document.getElementById('theme-toggle');
const themeIcon = document.getElementById('theme-icon');
const projectContainer = document.getElementById('project-container');
const contactForm = document.getElementById('contact-form');

// ৩. স্ক্রল ইভেন্ট (হেডার এবং প্রগ্রেস বার)
window.addEventListener('scroll', () => {
    const winScroll = window.scrollY;
    if (header) {
        header.classList.toggle('bg-gray-900/95', winScroll > 50);
        header.classList.toggle('backdrop-blur-md', winScroll > 50);
        header.classList.toggle('shadow-lg', winScroll > 50);
    }
    if (progressBar) {
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        progressBar.style.width = (winScroll / height) * 100 + "%";
    }
});

// ৪. হিরো স্লাইডার লজিক
let currentSlide = 0;
const showSlide = (index) => {
    if (slides.length === 0) return;
    slides.forEach((slide, i) => {
        slide.style.opacity = (i === index) ? '1' : '0';
        slide.style.zIndex = (i === index) ? '10' : '0';
        slide.style.transition = "opacity 0.8s ease-in-out";
    });
};

nextBtn?.addEventListener('click', () => {
    currentSlide = (currentSlide + 1) % slides.length;
    showSlide(currentSlide);
});

prevBtn?.addEventListener('click', () => {
    currentSlide = (currentSlide - 1 + slides.length) % slides.length;
    showSlide(currentSlide);
});

// অটো স্লাইডার
if (slides.length > 0) {
    setInterval(() => {
        currentSlide = (currentSlide + 1) % slides.length;
        showSlide(currentSlide);
    }, 5000);
}

// ৫. ডার্ক মোড লজিক
themeToggle?.addEventListener('click', () => {
    const isDark = document.documentElement.classList.toggle('dark');
    themeIcon.className = isDark ? 'bx bx-sun text-xl' : 'bx bx-moon text-xl';
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
});

if (localStorage.getItem('theme') === 'dark') {
    document.documentElement.classList.add('dark');
    if (themeIcon) themeIcon.className = 'bx bx-sun text-xl';
}

// ৬. মেনু ও সার্চ লজিক
document.getElementById('menu-btn')?.addEventListener('click', () => {
    document.getElementById('mobile-menu')?.classList.toggle('hidden');
});

document.getElementById('searchBtn')?.addEventListener('click', () => {
    const overlay = document.getElementById('search-overlay');
    overlay?.classList.remove('hidden');
    overlay?.classList.add('flex');
});

document.getElementById('close-search')?.addEventListener('click', () => {
    document.getElementById('search-overlay')?.classList.add('hidden');
});

// --- ৭. ডাটাবেস থেকে প্রজেক্ট লোড করার লজিক ---
async function loadProjects() {
    const backupData = [
        { title: "Modern Dashboard UI", category: "Web Design", image: "https://media.istockphoto.com/id/2169040401/photo/ux-ui-designer-testing-prototype-on-a-phone-discussing-and-brainstorming-on-wireframes-for-a.jpg?s=1024x1024&w=is&k=20&c=xITZ9ip-7lbFLS6YZckURw2N9HIFXiBS9itqdn6xYZ0=" },
        { title: "Mobile Banking App", category: "App Development", image: "https://media.istockphoto.com/id/2158681620/photo/ux-developer-and-ui-designer-brainstorming-about-mobile-app-interface-wireframe-design-with.jpg?s=2048x2048&w=is&k=20&c=OQ3katjacz-cBN0bRz6kND9CT7EiPfLG4X2PWfS_qRo=" }
    ];

    try {
        const response = await fetch('http://localhost:5000/api/projects');
        if (!response.ok) throw new Error('API Error');
        let projects = await response.json();
        if (!projects || projects.length === 0) { projects = backupData; }
        renderCards(projects);
    } catch (error) {
        renderCards(backupData);
    }
}

function renderCards(projects) {
    if (!projectContainer) return;
    projectContainer.innerHTML = ''; 
    projects.forEach((project, index) => {
        const cardHTML = `
        <div class="group relative overflow-hidden rounded-2xl shadow-xl bg-white dark:bg-gray-800" data-aos="zoom-in" data-aos-delay="${(index + 1) * 100}">
          <img src="${project.image}" alt="${project.title}" class="w-full h-80 object-cover transition-transform duration-500 group-hover:scale-110">
          <div class="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col justify-end p-6">
            <span class="text-orange-500 font-bold text-sm uppercase mb-1">${project.category || 'Portfolio'}</span>
            <h3 class="text-white font-bold text-xl">${project.title}</h3>
            <div class="flex gap-3 mt-3">
                ${project.liveLink ? `<a href="${project.liveLink}" target="_blank" class="bg-orange-500 text-white px-3 py-1 rounded text-xs hover:bg-orange-600 transition shadow-lg">Live</a>` : ''}
                ${project.githubLink ? `<a href="${project.githubLink}" target="_blank" class="bg-gray-700 text-white px-3 py-1 rounded text-xs hover:bg-gray-900 transition shadow-lg">GitHub</a>` : ''}
            </div>
          </div>
        </div>`;
        projectContainer.innerHTML += cardHTML;
    });
    if (typeof AOS !== 'undefined') { AOS.refresh(); }
}

// --- ৮. কন্টাক্ট ফর্ম কানেকশন ---
contactForm?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        subject: document.getElementById('subject').value,
        message: document.getElementById('message').value
    };

    try {
        const response = await fetch('http://localhost:5000/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(formData)
        });

        if (response.ok) {
            alert("✅ Message sent successfully!");
            contactForm.reset();
        } else {
            alert("❌ Failed to send message.");
        }
    } catch (error) {
        alert("❌ Server is not responding! Start your app.js first.");
    }
});

// পেজ লোড হলে ডাটা আনা শুরু করবে
window.addEventListener('DOMContentLoaded', loadProjects);
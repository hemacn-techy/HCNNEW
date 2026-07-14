// CYBER SECURITY CLUB APPLICATION INTERACTION LOGIC

document.addEventListener("DOMContentLoaded", () => {
    initApp();
});

function initApp() {
    initSPARouter();
    initMobileMenu();
    initMatrixRain();
    initPasswordTester();
    initCyberQuiz();
    initJoinForm();
    initContactForm();
    initGalleryFilter();
}

// 1. SPA ROUTER & NAVIGATION
function initSPARouter() {
    const navLinks = document.querySelectorAll(".nav-item, .btn-join-nav");
    const sections = document.querySelectorAll(".content-view");
    
    // Hash change routing
    window.addEventListener("hashchange", () => {
        const hash = window.location.hash || "#home";
        navigateToHash(hash);
    });

    // Handle clicks on direct navigation items
    navLinks.forEach(link => {
        link.addEventListener("click", (e) => {
            const targetView = link.getAttribute("data-view") || link.getAttribute("href").replace("#", "");
            navigateToSection(targetView);
        });
    });

    // Check initial hash on load
    const initialHash = window.location.hash || "#home";
    navigateToHash(initialHash);
}

function navigateToHash(hash) {
    const sectionId = hash.replace("#", "");
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        // Remove active class from all sections
        document.querySelectorAll(".content-view").forEach(sec => {
            sec.classList.remove("active-view");
        });
        // Add active to target
        targetSection.classList.add("active-view");

        // Update nav active link
        document.querySelectorAll(".nav-item").forEach(item => {
            item.classList.remove("active");
            if (item.getAttribute("href") === hash || item.getAttribute("data-view") === sectionId) {
                item.classList.add("active");
            }
        });

        // Close mobile menu if open
        const navMenu = document.getElementById("nav-links");
        const mobileToggle = document.getElementById("mobile-menu-toggle");
        if (navMenu.classList.contains("active")) {
            navMenu.classList.remove("active");
            mobileToggle.classList.remove("active");
        }

        // Scroll to top of window
        window.scrollTo({ top: 0, behavior: "smooth" });
    }
}

// Global exposure for onClick navigation buttons
window.navigateToSection = function(sectionId) {
    window.location.hash = `#${sectionId}`;
};


// 2. MOBILE MENU TOGGLE
function initMobileMenu() {
    const mobileToggle = document.getElementById("mobile-menu-toggle");
    const navLinks = document.getElementById("nav-links");

    mobileToggle.addEventListener("click", () => {
        mobileToggle.classList.toggle("active");
        navLinks.classList.toggle("active");
    });
}


// 3. MATRIX RAIN CANVAS EFFECT
function initMatrixRain() {
    const canvas = document.getElementById("matrix-canvas");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    
    // Fit canvas sizing
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    // Characters definition (Binary + Hex + Core characters)
    const characters = "0101010101ABCDEFSECURESHIELDACCESSDENIEDLOCK";
    const charArray = characters.split("");
    
    const fontSize = 14;
    let columns = canvas.width / fontSize;
    
    // Y drops tracker
    let drops = [];
    function resetDrops() {
        columns = canvas.width / fontSize;
        drops = [];
        for (let i = 0; i < columns; i++) {
            drops[i] = Math.random() * -100; // staggered starts
        }
    }
    resetDrops();
    window.addEventListener("resize", resetDrops);

    function drawMatrix() {
        // Semi-transparent black background to create trail
        ctx.fillStyle = "rgba(8, 12, 20, 0.05)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Green/Cyan streams color gradient
        ctx.fillStyle = "rgba(0, 242, 254, 0.35)"; // Cyan color for rain
        ctx.font = fontSize + "px 'JetBrains Mono', monospace";

        for (let i = 0; i < drops.length; i++) {
            const text = charArray[Math.floor(Math.random() * charArray.length)];
            const x = i * fontSize;
            const y = drops[i] * fontSize;

            // Occasional highlights in purple or white
            if (Math.random() > 0.97) {
                ctx.fillStyle = "#ffffff";
            } else if (Math.random() > 0.92) {
                ctx.fillStyle = "#bd00ff"; // Purple
            } else {
                ctx.fillStyle = "#00f2fe"; // Cyan
            }

            ctx.fillText(text, x, y);

            // Reset stream if off canvas
            if (y > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
    }

    // Run animation loop
    setInterval(drawMatrix, 40);
}


// 4. PASSWORD STRENGTH TESTER
function initPasswordTester() {
    const pwInput = document.getElementById("test-password-input");
    const toggleBtn = document.getElementById("toggle-pw-visibility");
    const strengthBar = document.getElementById("pw-strength-bar");
    const strengthLabel = document.getElementById("pw-strength-label");
    
    const entropyVal = document.getElementById("metric-entropy");
    const crackTimeVal = document.getElementById("metric-crack-time");
    
    // Check elements items
    const chkLen = document.getElementById("chk-len");
    const chkNum = document.getElementById("chk-num");
    const chkSpec = document.getElementById("chk-spec");
    const chkMix = document.getElementById("chk-mix");

    if (!pwInput) return;

    // Toggle password text visibility
    toggleBtn.addEventListener("click", () => {
        const type = pwInput.getAttribute("type") === "password" ? "text" : "password";
        pwInput.setAttribute("type", type);
        toggleBtn.innerHTML = type === "password" ? '<i class="fa-solid fa-eye"></i>' : '<i class="fa-solid fa-eye-slash"></i>';
    });

    pwInput.addEventListener("input", () => {
        const value = pwInput.value;
        if (value.length === 0) {
            strengthBar.style.width = "0%";
            strengthLabel.innerHTML = "Strength: Waiting for input...";
            entropyVal.innerText = "-";
            crackTimeVal.innerText = "-";
            resetChecks();
            return;
        }

        // 1. Run Checks
        const hasLength = value.length >= 8;
        const hasNumber = /[0-9]/.test(value);
        const hasSpecial = /[^A-Za-z0-9]/.test(value);
        const hasMix = /[A-Z]/.test(value) && /[a-z]/.test(value);

        updateCheckElement(chkLen, hasLength);
        updateCheckElement(chkNum, hasNumber);
        updateCheckElement(chkSpec, hasSpecial);
        updateCheckElement(chkMix, hasMix);

        // 2. Calculate Entropy & Combinations
        // Determine Pool Size (R)
        let R = 0;
        if (/[a-z]/.test(value)) R += 26;
        if (/[A-Z]/.test(value)) R += 26;
        if (/[0-9]/.test(value)) R += 10;
        if (/[^A-Za-z0-9]/.test(value)) R += 32;

        const L = value.length;
        const entropy = Math.round(L * Math.log2(R || 1));
        const totalCombinations = Math.pow(R, L);

        // 3. Update Strength Meter
        let percentage = Math.min((entropy / 80) * 100, 100);
        strengthBar.style.width = `${percentage}%`;

        let level = "";
        let color = "";
        
        if (entropy < 28) {
            level = "Extremely Weak (Brute-forceable)";
            color = "#ff5f56"; // Pink-Red
        } else if (entropy < 45) {
            level = "Weak (Moderate Risk)";
            color = "#ffbd2e"; // Yellow
        } else if (entropy < 65) {
            level = "Medium (Strong baseline)";
            color = "#bd00ff"; // Purple
        } else if (entropy < 80) {
            level = "Strong (Cyber Safe)";
            color = "#00ff66"; // Green
        } else {
            level = "Legendary Shield (CTF Grade)";
            color = "#00f2fe"; // Cyan
        }

        strengthBar.style.backgroundColor = color;
        strengthLabel.innerHTML = `Strength: <span style="color: ${color}; font-weight: bold;">${level}</span>`;
        entropyVal.innerText = `${entropy} bits`;

        // 4. Estimate Hacking Crack Time
        // Speed: 10,000,000,000 guesses per second (Supercomputer brute force speed)
        const guessesPerSec = 10000000000;
        const secondsToCrack = totalCombinations / guessesPerSec;
        crackTimeVal.innerText = formatCrackTime(secondsToCrack);
    });

    function updateCheckElement(el, isValid) {
        if (isValid) {
            el.classList.remove("invalid");
            el.classList.add("valid");
            el.innerHTML = '<i class="fa-solid fa-circle-check"></i> ' + el.innerText.substring(2);
        } else {
            el.classList.remove("valid");
            el.classList.add("invalid");
            el.innerHTML = '<i class="fa-solid fa-circle-xmark"></i> ' + el.innerText.substring(2);
        }
    }

    function resetChecks() {
        const checks = [
            { el: chkLen, txt: "Min 8 Characters" },
            { el: chkNum, txt: "Numbers" },
            { el: chkSpec, txt: "Symbols" },
            { el: chkMix, txt: "Case Mix" }
        ];
        checks.forEach(chk => {
            chk.el.classList.remove("valid");
            chk.el.classList.add("invalid");
            chk.el.innerHTML = `<i class="fa-solid fa-circle-xmark"></i> ${chk.txt}`;
        });
    }

    function formatCrackTime(seconds) {
        if (seconds < 1) return "Instantaneously";
        if (seconds < 60) return `${Math.round(seconds)} seconds`;
        const minutes = seconds / 60;
        if (minutes < 60) return `${Math.round(minutes)} minutes`;
        const hours = minutes / 60;
        if (hours < 24) return `${Math.round(hours)} hours`;
        const days = hours / 24;
        if (days < 365) return `${Math.round(days)} days`;
        const years = days / 365;
        if (years < 100) return `${Math.round(years)} years`;
        const centuries = years / 100;
        if (centuries < 10000) return `${Math.round(centuries)} centuries`;
        return "Billions of years";
    }
}


// 5. INTERACTIVE CYBER QUIZ GAME
function initCyberQuiz() {
    const startBtn = document.getElementById("start-quiz-btn");
    const restartBtn = document.getElementById("restart-quiz-btn");
    const claimCertBtn = document.getElementById("claim-cert-btn");
    const closeCertBtn = document.getElementById("close-cert-btn");
    
    const introScreen = document.getElementById("quiz-intro-screen");
    const questionScreen = document.getElementById("quiz-question-screen");
    const resultScreen = document.getElementById("quiz-result-screen");
    const certWrapper = document.getElementById("cert-wrapper");
    
    const progressFill = document.getElementById("quiz-progress-fill");
    const questionNum = document.getElementById("quiz-question-num");
    const questionText = document.getElementById("quiz-question-text");
    const optionsContainer = document.getElementById("quiz-options-container");
    const scoreVal = document.getElementById("quiz-score-val");
    const rankLabel = document.getElementById("quiz-rank-label");
    const resultDesc = document.getElementById("quiz-result-desc");
    const certCandidateName = document.getElementById("cert-candidate-name");
    const timerText = document.getElementById("timer-val");

    if (!startBtn) return;

    // Quiz Questions Data Base
    const quizQuestions = [
        {
            q: "What does the 'CIA Triad' stand for in modern cybersecurity?",
            options: [
                "Central Intelligence Agency",
                "Confidentiality, Integrity, Availability",
                "Control, Identity, Access Management",
                "Cyber Incident Analysis Protocols"
            ],
            answer: 1 // index of correct option
        },
        {
            q: "Which password is the most secure against dictionary/brute-force scripts?",
            options: [
                "P@ssw0rd2026",
                "Admin#123",
                "correcthorsebatterystaple",
                "JohnDoe1998!"
            ],
            answer: 2
        },
        {
            q: "What type of attack involves sending fraudulent emails to steal credentials?",
            options: [
                "Distributed Denial of Service (DDoS)",
                "SQL Injection vulnerability",
                "Man-in-the-Middle network sniffing",
                "Social Engineering Phishing"
            ],
            answer: 3
        },
        {
            q: "What is the primary purpose of Multi-Factor Authentication (MFA)?",
            options: [
                "To encrypt files stored locally on hard drives",
                "To create multiple entry layers before granting account access",
                "To speed up network data transmissions",
                "To replace standard security firewalls entirely"
            ],
            answer: 1
        },
        {
            q: "Which of the following describes 'ethical hacking'?",
            options: [
                "Gaining network entries without authorization to show off skills",
                "Leaking proprietary source code for general awareness",
                "Scanning systems for security vulnerabilities with owner approval",
                "Deploying ransomware and demand payments to fix files"
            ],
            answer: 2
        }
    ];

    let currentQuestionIndex = 0;
    let score = 0;
    let timeLeft = 15;
    let timerInterval = null;
    let isAnswering = false;

    startBtn.addEventListener("click", startQuiz);
    restartBtn.addEventListener("click", restartQuiz);
    
    claimCertBtn.addEventListener("click", () => {
        const studentName = prompt("Enter your name to generate certificate:") || "Cyber Cadet";
        certCandidateName.innerText = studentName;
        certWrapper.classList.remove("hidden");
    });
    
    closeCertBtn.addEventListener("click", () => {
        certWrapper.classList.add("hidden");
    });

    function startQuiz() {
        introScreen.classList.add("hidden");
        questionScreen.classList.remove("hidden");
        resultScreen.classList.add("hidden");
        currentQuestionIndex = 0;
        score = 0;
        loadQuestion();
    }

    function restartQuiz() {
        resultScreen.classList.add("hidden");
        introScreen.classList.remove("hidden");
    }

    function startTimer() {
        timeLeft = 15;
        timerText.innerText = timeLeft;
        clearInterval(timerInterval);
        
        timerInterval = setInterval(() => {
            timeLeft--;
            timerText.innerText = timeLeft;
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                handleTimeOut();
            }
        }, 1000);
    }

    function handleTimeOut() {
        if (isAnswering) return;
        isAnswering = true;
        // Highlight correct option
        const correctIndex = quizQuestions[currentQuestionIndex].answer;
        const buttons = optionsContainer.querySelectorAll(".quiz-opt-btn");
        buttons[correctIndex].classList.add("correct-ans");
        
        setTimeout(() => {
            nextQuestion();
        }, 1500);
    }

    function loadQuestion() {
        isAnswering = false;
        startTimer();

        const currentQ = quizQuestions[currentQuestionIndex];
        
        // Progress HUD
        const progressPercent = ((currentQuestionIndex + 1) / quizQuestions.length) * 100;
        progressFill.style.width = `${progressPercent}%`;
        questionNum.innerText = `Question ${currentQuestionIndex + 1} of ${quizQuestions.length}`;
        
        // Question Text
        questionText.innerText = currentQ.q;
        
        // Render Options
        optionsContainer.innerHTML = "";
        currentQ.options.forEach((opt, index) => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "quiz-opt-btn";
            btn.innerText = opt;
            btn.addEventListener("click", () => handleAnswerSelect(index));
            optionsContainer.appendChild(btn);
        });
    }

    function handleAnswerSelect(selectedIndex) {
        if (isAnswering) return;
        isAnswering = true;
        clearInterval(timerInterval);

        const currentQ = quizQuestions[currentQuestionIndex];
        const correctIndex = currentQ.answer;
        const buttons = optionsContainer.querySelectorAll(".quiz-opt-btn");

        if (selectedIndex === correctIndex) {
            buttons[selectedIndex].classList.add("correct-ans");
            score++;
        } else {
            buttons[selectedIndex].classList.add("wrong-ans");
            buttons[correctIndex].classList.add("correct-ans");
        }

        setTimeout(() => {
            nextQuestion();
        }, 1500);
    }

    function nextQuestion() {
        currentQuestionIndex++;
        if (currentQuestionIndex < quizQuestions.length) {
            loadQuestion();
        } else {
            showQuizResults();
        }
    }

    function showQuizResults() {
        questionScreen.classList.add("hidden");
        resultScreen.classList.remove("hidden");
        
        scoreVal.innerText = score;
        
        let rank = "";
        let desc = "";
        
        if (score === 5) {
            rank = "Cyber Guardian Commander";
            desc = "Flawless score! You are fully equipped to protect school networks and lead local campaigns.";
            claimCertBtn.classList.remove("hidden");
        } else if (score === 4) {
            rank = "Cyber Guardian Captain";
            desc = "Outstanding performance! You display critical awareness and clear understanding of core concepts.";
            claimCertBtn.classList.remove("hidden");
        } else if (score === 3) {
            rank = "Cyber Cadet Officer";
            desc = "Good effort. Review cryptographic practices and threat vectors to step up your defenses.";
            claimCertBtn.classList.remove("hidden");
        } else if (score >= 1) {
            rank = "Cyber Rookie";
            desc = "We recommend exploring our Roadmap curriculum topics to build strong security baselines.";
            claimCertBtn.classList.add("hidden"); // hide certificate for low scores
        } else {
            rank = "Cyber Novice";
            desc = "Welcome to the training deck! Start checking basic password guidelines and secure browsing paths.";
            claimCertBtn.classList.add("hidden");
        }

        rankLabel.innerText = `Rank: ${rank}`;
        resultDesc.innerText = desc;
    }
}


// 6. CYBER GUARDIAN JOIN FORM
function initJoinForm() {
    const form = document.getElementById("join-club-form");
    const successBox = document.getElementById("join-success-box");
    const resetBtn = document.getElementById("reset-join-form-btn");
    const successName = document.getElementById("success-student-name");

    if (!form) return;

    form.addEventListener("submit", (e) => {
        e.preventDefault();

        // Retrieve Form Details
        const nameVal = document.getElementById("student-name").value;
        const classVal = document.getElementById("student-class").value;
        const emailVal = document.getElementById("student-email").value;
        const motivationVal = document.getElementById("motivation-text").value;
        
        // Checkboxes values
        const interests = [];
        document.querySelectorAll("input[name='interest']:checked").forEach(cb => {
            interests.push(cb.value);
        });

        // Pack submission payload
        const submission = {
            name: nameVal,
            grade: classVal,
            email: emailVal,
            motivation: motivationVal,
            areasOfInterest: interests,
            timestamp: new Date().toISOString()
        };

        // Simulate Database persistence to localStorage
        let existingSubmissions = [];
        try {
            existingSubmissions = JSON.parse(localStorage.getItem("cyber_guardian_submissions")) || [];
        } catch(err) {
            existingSubmissions = [];
        }
        existingSubmissions.push(submission);
        localStorage.setItem("cyber_guardian_submissions", JSON.stringify(existingSubmissions));

        // Transiting layouts
        form.classList.add("hidden");
        successBox.classList.remove("hidden");
        successName.innerText = nameVal;
    });

    resetBtn.addEventListener("click", () => {
        form.reset();
        successBox.classList.add("hidden");
        form.classList.remove("hidden");
    });
}


// 7. DIRECT TRANSMISSION MESSAGE FORM
function initContactForm() {
    const contactForm = document.getElementById("contact-form");
    const contactSuccess = document.getElementById("contact-success");
    const resetBtn = document.getElementById("reset-contact-btn");

    if (!contactForm) return;

    contactForm.addEventListener("submit", (e) => {
        e.preventDefault();

        // Simulated broadcast
        contactForm.classList.add("hidden");
        contactSuccess.classList.remove("hidden");
    });

    resetBtn.addEventListener("click", () => {
        contactForm.reset();
        contactSuccess.classList.add("hidden");
        contactForm.classList.remove("hidden");
    });
}


// 8. INTERACTIVE GALLERY FILTERING & LIGHTBOX
function initGalleryFilter() {
    const filterButtons = document.querySelectorAll(".filter-btn");
    const galleryItems = document.querySelectorAll(".gallery-item");
    
    // Lightbox items
    const lightbox = document.getElementById("gallery-lightbox");
    const lightboxClose = document.getElementById("lightbox-close-btn");
    const lightboxTitle = document.getElementById("lightbox-title");
    const lightboxCat = document.getElementById("lightbox-category");
    const lightboxIcon = document.getElementById("lightbox-icon");

    if (filterButtons.length === 0) return;

    // Filters behavior
    filterButtons.forEach(btn => {
        btn.addEventListener("click", () => {
            // Update active states
            filterButtons.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const filterValue = btn.getAttribute("data-filter");

            galleryItems.forEach(item => {
                const itemCategory = item.getAttribute("data-category");
                
                if (filterValue === "all" || itemCategory === filterValue) {
                    item.style.display = "block";
                } else {
                    item.style.display = "none";
                }
            });
        });
    });

    // Lightbox modal trigger
    galleryItems.forEach(item => {
        item.addEventListener("click", () => {
            const titleText = item.querySelector("h4").innerText;
            const categoryText = item.querySelector(".gallery-tag").innerText;
            
            // Extract placeholder icon class to load matching icon
            const placeholderIcon = item.querySelector(".placeholder-icon");
            const iconClass = placeholderIcon.getAttribute("class");

            lightboxTitle.innerText = titleText;
            lightboxCat.innerText = `Category: ${categoryText}`;
            lightboxIcon.className = iconClass; // assign same fontawesome classes

            lightbox.style.display = "flex";
        });
    });

    // Close lightbox behavior
    lightboxClose.addEventListener("click", () => {
        lightbox.style.display = "none";
    });
    
    lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) {
            lightbox.style.display = "none";
        }
    });
}

document.addEventListener("DOMContentLoaded", () => {
    const authGateway = document.getElementById("authGateway");
    const appContent = document.getElementById("appContent");
    
    const loginForm = document.getElementById("loginForm");
    const signupForm = document.getElementById("signupForm");
    const onboardingForm = document.getElementById("onboardingForm");
    const toSignUp = document.getElementById("toSignUp");
    const toLogin = document.getElementById("toLogin");

    const githubUrlInput = document.getElementById("githubUrl");
    const analyzeBtn = document.getElementById("analyzeBtn");
    const loader = document.getElementById("loader");
    const dashboard = document.getElementById("dashboard");
    const authSection = document.getElementById("authSection");
    const mascotText = document.getElementById("mascotText");
    const magnifierOverlay = document.getElementById("magnifierOverlay");

    let loggedUser = JSON.parse(localStorage.getItem("gitai_active_session"));
    let latestSignupName = "";

    const genericRoasts = {
        terrible: [
            "Ouch. An empty profile? My CPU is crying.",
            "Are you hiding from the cyber police, or do you just hate coding?",
            "444 Error: Developer talent not found. Let's fix this profile layout immediately."
        ],
        bad: [
            "At least you tried! But this profile has the structural integrity of wet cardboard.",
            "A couple of test folders and no bio? Let's turn this sandbox into a real ecosystem footprint.",
            "You are hovering in the danger zone. Your code repository stack needs some serious love."
        ],
        good: [
            "Now we are talking! Solid foundations, clean tracking.",
            "Looking healthy! A few minor tweaks and recruiters will be spamming your inbox.",
            "Nice tech presence. You clearly know your way around a command terminal."
        ],
        god: [
            "We are not worthy! Absolute legendary tech footprint detected.",
            "Are you open-sourcing the matrix? This ecosystem layout is flawless.",
            "10X developer status confirmed. Go grab a coffee, you earned it."
        ]
    };

    const curatedKnowledgeBank = {
        student: [
            { name: "developer-roadmaps", desc: "Step-by-step guides and paths to mastering modern engineering tracks.", url: "https://github.com/kamranahmedse/developer-roadmap" },
            { name: "awesome-coding-interviews", desc: "A comprehensive repository filled with algorithm blueprints and system design setups.", url: "https://github.com/jwasham/coding-interview-university" },
            { name: "public-apis-library", desc: "A massive list of free APIs to fuel your next mobile app or UI prototyping project.", url: "https://github.com/public-apis/public-apis" }
        ],
        working: [
            { name: "system-design-primer", desc: "Learn how to build large-scale distributed architectures and cloud network maps.", url: "https://github.com/donnemartin/system-design-primer" },
            { name: "clean-code-javascript", desc: "Software engineering principles tailored for readable, reusable, and production-ready code modules.", url: "https://github.com/ryanmcdermott/clean-code-javascript" },
            { name: "awesome-scalability", desc: "Real-world tech case studies detailing how top cloud architectures scale to millions of requests.", url: "https://github.com/binhnguyennum/awesome-scalability" }
        ]
    };

    toSignUp.addEventListener("click", () => {
        loginForm.classList.add("hidden");
        signupForm.classList.remove("hidden");
    });

    toLogin.addEventListener("click", () => {
        signupForm.classList.add("hidden");
        loginForm.classList.remove("hidden");
    });

    function checkAppState() {
        if (loggedUser) {
            authGateway.classList.add("hidden");
            appContent.classList.remove("hidden");
            renderAuthNavbar();
            renderSimulatedDashboard(loggedUser);
        } else {
            authGateway.classList.remove("hidden");
            appContent.classList.add("hidden");
        }
    }

    function renderAuthNavbar() {
        authSection.innerHTML = `
            <span style="font-size:0.9rem; margin-right:15px; color:var(--text-secondary)">
                Logged in as <strong style="color:#fff">${loggedUser.username}</strong>
            </span>
            <button class="auth-btn" id="logoutBtn"><i class="fas fa-sign-out-alt"></i> Logout</button>
        `;
        document.getElementById("logoutBtn").addEventListener("click", processLogout);
    }

    signupForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const username = document.getElementById("signupUser").value.trim();
        latestSignupName = username;

        signupForm.classList.add("hidden");
        onboardingForm.classList.remove("hidden");
    });

    onboardingForm.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const onboardingData = {
            username: latestSignupName,
            fullName: document.getElementById("onboardName").value.trim(),
            status: document.getElementById("onboardStatus").value,
            bio: document.getElementById("onboardBio").value.trim(),
            reposCount: parseInt(document.getElementById("onboardRepos").value) || 0,
            linkedin: document.getElementById("onboardLinkedin").value.trim()
        };

        let database = JSON.parse(localStorage.getItem("gitai_accounts_db")) || {};
        database[latestSignupName.toLowerCase()] = onboardingData;
        localStorage.setItem("gitai_accounts_db", JSON.stringify(database));

        onboardingForm.reset();
        
        authGateway.classList.add("hidden");
        magnifierOverlay.classList.remove("hidden");

        setTimeout(() => {
            magnifierOverlay.classList.add("hidden");
            loggedUser = onboardingData;
            localStorage.setItem("gitai_active_session", JSON.stringify(loggedUser));
            checkAppState();
        }, 2500);
    });

    loginForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const username = document.getElementById("loginUser").value.trim().toLowerCase();

        let database = JSON.parse(localStorage.getItem("gitai_accounts_db")) || {};
        const accountFound = database[username];

        if (accountFound) {
            loggedUser = accountFound;
            localStorage.setItem("gitai_active_session", JSON.stringify(loggedUser));
            loginForm.reset();
            checkAppState();
        } else {
            alert("Account not found. Go ahead and Sign Up to construct your engineering profile metric rules!");
        }
    });

    function processLogout() {
        localStorage.removeItem("gitai_active_session");
        loggedUser = null;
        checkAppState();
        dashboard.classList.add("hidden");
        githubUrlInput.value = "";
        mascotText.innerText = "Welcome to your core matrix deck! Let's examine your baseline engineering footprint.";
    }

    function extractUsername(url) {
        let cleanedUrl = url.trim();
        if (!cleanedUrl) return null;
        if (!cleanedUrl.includes("github.com/")) return cleanedUrl;

        try {
            if (!cleanedUrl.startsWith("http://") && !cleanedUrl.startsWith("https://")) {
                cleanedUrl = "https://" + cleanedUrl;
            }
            const urlObj = new URL(cleanedUrl);
            const pathParts = urlObj.pathname.split("/").filter(part => part.length > 0);
            return pathParts[0] || null;
        } catch (e) {
            return null;
        }
    }

    async function performAnalysis() {
        const targetSearch = githubUrlInput.value;
        const username = extractUsername(targetSearch);

        if (!username) {
            alert("Please provide a verifiable GitHub Profile Link or account name.");
            return;
        }

        loader.classList.remove("hidden");
        dashboard.classList.add("hidden");
        mascotText.innerText = `Rummaging through @${username}'s digital repositories... Hold on...`;

        try {
            const [profileData, repoData] = await Promise.all([
                fetch(`https://api.github.com/users/${username}`).then(res => {
                    if(!res.ok) throw new Error("Target identity resolution failed.");
                    return res.json();
                }),
                fetch(`https://api.github.com/users/${username}/repos?per_page=100&sort=updated`).then(res => {
                    if(!res.ok) throw new Error("Repository footprint tracking path broke.");
                    return res.json();
                })
            ]);

            renderLiveDashboard(profileData, repoData);

        } catch (error) {
            console.error(error);
            mascotText.innerText = "System fallback: Resolution failure. Let's make sure that GitHub address exists.";
            loader.classList.add("hidden");
            alert(`Execution Exception: ${error.message}`);
        }
    }

    function calculateStaticMetrics(user) {
        let calculations = { score: 20, strengths: [], suggestions: [], tier: "terrible", rank: "Ghost Developer" };
        
        if (user.bio && user.bio.length > 10) {
            calculations.score += 20;
            calculations.strengths.push("Comprehensive custom profile summary parameters defined.");
        } else {
            calculations.suggestions.push("Profile bio statement missing or short. Define your engineering stack keywords.");
        }

        if (user.linkedin && user.linkedin.includes("linkedin.com")) {
            calculations.score += 30;
            calculations.strengths.push("Verified LinkedIn network cross-integration active.");
        } else {
            calculations.suggestions.push("No cross-platform LinkedIn network handles synced. Connect professional anchors to lift metric weights.");
        }

        if (user.reposCount === 0) {
            calculations.suggestions.push("CRITICAL: Zero open-source public code repositories detected. Commit codebases to remove structural penalties.");
            calculations.suggestions.push("Add landing configuration files or basic sandboxes to prove functional code deployment fluencies.");
        } else if (user.reposCount >= 15) {
            calculations.score += 30;
            calculations.strengths.push(`High repository presence checked (${user.reposCount} logged repos).`);
        } else {
            calculations.score += 15;
            calculations.strengths.push("Background codebase repository structure identified.");
            calculations.suggestions.push("Expand total active public repositories past 15 assets to signal varied development versatility.");
        }

        if (calculations.score >= 80) { calculations.tier = "god"; calculations.rank = "10X Full-Stack God"; }
        else if (calculations.score >= 55) { calculations.tier = "good"; calculations.rank = "Production Ready Artisan"; }
        else if (calculations.score >= 35) { calculations.tier = "bad"; calculations.rank = "Syntax Sandbox Explorer"; }
        else { calculations.tier = "terrible"; calculations.rank = "Localhost Clown"; }

        return calculations;
    }

    function renderSimulatedDashboard(user) {
        document.getElementById("userAvatar").src = `https://api.dicebear.com/7.x/bottts/svg?seed=${user.username}`;
        document.getElementById("userName").innerText = user.fullName;
        document.getElementById("userLogin").innerText = `@${user.username} (You)`;
        document.getElementById("userBio").innerText = user.bio || "No professional profile briefing structural overview explicitly provided.";
        document.getElementById("followersCount").innerText = "0";
        document.getElementById("followingCount").innerText = "0";

        const metrics = calculateStaticMetrics(user);
        
        document.getElementById("scoreNumber").innerText = metrics.score;
        document.getElementById("scoreProgressBar").style.width = `${metrics.score}%`;
        document.getElementById("rankDisplay").innerText = metrics.rank;

        document.getElementById("strengthsList").innerHTML = metrics.strengths.map(item => `<li><i class="fas fa-check text-success"></i> ${item}</li>`).join("");
        document.getElementById("suggestionsList").innerHTML = metrics.suggestions.map(item => `<li><i class="fas fa-arrow-right text-warning"></i> ${item}</li>`).join("");

        document.getElementById("topRepoCard").classList.add("hidden");
        
        renderEducationRecommendations(user.status);

        document.getElementById("repoGrid").innerHTML = `<p style="color:var(--text-secondary); grid-column: 1/-1; text-align: center; padding: 20px;">Onboarded repository placeholder layout count: ${user.reposCount} items registered.</p>`;
        
        dashboard.classList.remove("hidden");
        mascotText.innerText = `[${user.username}] ${genericRoasts[metrics.tier][0]}`;
    }

    function renderLiveDashboard(profile, repos) {
        document.getElementById("userAvatar").src = profile.avatar_url;
        document.getElementById("userName").innerText = profile.name || profile.login;
        document.getElementById("userLogin").innerText = `@${profile.login}`;
        document.getElementById("userBio").innerText = profile.bio || "No profile bio header structure explicitly provided.";
        document.getElementById("followersCount").innerText = profile.followers;
        document.getElementById("followingCount").innerText = profile.following;

        const proxyUser = {
            username: profile.login,
            fullName: profile.name || profile.login,
            bio: profile.bio || "",
            reposCount: repos.length,
            linkedin: `${profile.bio} ${profile.blog}`.toLowerCase().includes("linkedin") ? "linkedin.com" : ""
        };

        const metrics = calculateStaticMetrics(proxyUser);
        
        document.getElementById("scoreNumber").innerText = metrics.score;
        document.getElementById("scoreProgressBar").style.width = `${metrics.score}%`;
        document.getElementById("rankDisplay").innerText = metrics.rank;

        document.getElementById("strengthsList").innerHTML = metrics.strengths.length > 0 
            ? metrics.strengths.map(item => `<li><i class="fas fa-check text-success"></i> ${item}</li>`).join("")
            : `<li>No outstanding performance strengths cataloged.</li>`;

        document.getElementById("suggestionsList").innerHTML = metrics.suggestions.length > 0
            ? metrics.suggestions.map(item => `<li><i class="fas fa-arrow-right text-warning"></i> ${item}</li>`).join("")
            : `<li><i class="fas fa-check text-success"></i> Profile footprint optimized completely.</li>`;

        const topRepoContainer = document.getElementById("topRepoCard");
        if (repos.length > 0) {
            topRepoContainer.classList.remove("hidden");
            const topRepo = [...repos].sort((a, b) => b.stargazers_count - a.stargazers_count)[0];
            document.getElementById("topRepoName").innerText = topRepo.name;
            document.getElementById("topRepoDesc").innerText = topRepo.description || "Project compiled without explicitly structured descriptions.";
            document.getElementById("topRepoLang").innerHTML = `<i class="fas fa-circle language-dot"></i> ${topRepo.language || "Plain Text"}`;
            document.getElementById("topRepoStars").innerText = topRepo.stargazers_count;
            document.getElementById("topRepoForks").innerText = topRepo.forks_count;
        } else {
            topRepoContainer.classList.add("hidden");
        }

        renderEducationRecommendations(loggedUser ? loggedUser.status : "student");

        const gridBox = document.getElementById("repoGrid");
        gridBox.innerHTML = "";
        
        if (repos.length === 0) {
            gridBox.innerHTML = `<p style="color:var(--text-secondary); grid-column: 1/-1; text-align: center; padding: 20px;">No public code repository blueprints parsed.</p>`;
        } else {
            repos.forEach(element => {
                const subCard = document.createElement("div");
                subCard.className = "card repo-card";
                subCard.innerHTML = `
                    <h4>${element.name}</h4>
                    <p>${element.description || "No description provided."}</p>
                    <div class="repo-meta">
                        <span><i class="fas fa-star"></i> ${element.stargazers_count}</span>
                        <span><i class="fas fa-code-branch"></i> ${element.forks_count}</span>
                    </div>
                `;
                subCard.addEventListener("click", () => window.open(element.html_url, '_blank'));
                gridBox.appendChild(subCard);
            });
        }

        loader.classList.add("hidden");
        dashboard.classList.remove("hidden");
        mascotText.innerText = `[${profile.login}] Evaluation complete! ${genericRoasts[metrics.tier][Math.floor(Math.random() * genericRoasts[metrics.tier].length)]}`;
    }

    function renderEducationRecommendations(status) {
        const type = status === "working" ? "working" : "student";
        const targetHeadingText = type === "working" ? "Production Scalability & Architecture Assets" : "Foundational Knowledge Roadmaps & Interview Sandbox Assets";
        
        document.getElementById("recommendationContext").innerText = `Because you are a ${type === "working" ? "Working Professional" : "Student"}, GitAI prioritized these helpful repository resources for you:`;
        
        const cardBox = document.getElementById("smartRecContainer");
        cardBox.innerHTML = curatedKnowledgeBank[type].map(item => `
            <div class="rec-card" style="cursor:pointer;" onclick="window.open('${item.url}', '_blank')">
                <h5>${item.name}</h5>
                <p>${item.desc}</p>
            </div>
        `).join("");
    }

    analyzeBtn.addEventListener("click", performAnalysis);
    githubUrlInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") performAnalysis();
    });

    checkAppState();
});
/* ==========================================================================
   COMMUNITY HERO - APPLICATION LOGIC & STATE (PHASE 5 COMPLETE VERSION)
   ========================================================================== */

// --- Global Application State ---
const state = {
    user: {
        name: "Alex Carter",
        avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Alex",
        rank: "Elite Helper",
        points: 185,
        level: 4,
        xp: 1850,
        xpNeeded: 2000
    },
    leaderboard: [
        { name: "Marcus Aurelius", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Marcus", xp: 6500, resolved: 14, isCurrentUser: false },
        { name: "Sarah Jenkins", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Sarah", xp: 4200, resolved: 8, isCurrentUser: false },
        { name: "Tariq Jamil", avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Tariq", xp: 3100, resolved: 6, isCurrentUser: false }
    ],
    issues: [
        {
            id: 1,
            title: "Severe Pothole on Sector 4 Main Road",
            category: "infrastructure",
            description: "A deep, dangerous pothole has formed in the middle lane near the traffic light. Multiple vehicles have sustained tire damage trying to avoid it.",
            severity: "high",
            status: "reported",
            location: "Sector 4 Main Road (near crossroad)",
            coordinates: [12.9716, 77.5946],
            upvotes: 24,
            votedBy: [],
            reportedBy: "Marcus Aurelius",
            date: "2026-06-30"
        },
        {
            id: 2,
            title: "Water Pipeline Leakage spreading onto Pavement",
            category: "utilities",
            description: "Main water supply line has cracked. Clean water is spilling onto the walkway and road, causing slippery moss build-up.",
            severity: "medium",
            status: "verifying",
            location: "5th Cross, Indiranagar",
            coordinates: [12.9784, 77.6408],
            upvotes: 15,
            votedBy: [],
            reportedBy: "Sarah Jenkins",
            date: "2026-06-29"
        },
        {
            id: 3,
            title: "Garbage Dump Overflown blocking public pathway",
            category: "sanitation",
            description: "The community waste dumpster has overflowed. Waste has spilled onto the road, attracting stray dogs and releasing a foul stench.",
            severity: "high",
            status: "reported",
            location: "12th Main Road, Sector 3",
            coordinates: [12.9698, 77.6111],
            upvotes: 38,
            votedBy: [],
            reportedBy: "Tariq Jamil",
            date: "2026-06-30"
        },
        {
            id: 4,
            title: "Damaged Streetlight creating safety hazard",
            category: "utilities",
            description: "Streetlight #42 has been broken for 3 days. The street is completely dark at night, making it unsafe for pedestrians.",
            severity: "low",
            status: "resolved",
            location: "Malleswaram 8th Main",
            coordinates: [12.9982, 77.5724],
            upvotes: 8,
            votedBy: [],
            reportedBy: "Priya Sharma",
            date: "2026-06-25"
        }
    ],
    activities: [
        {
            id: 1,
            user: "Marcus Aurelius",
            avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Marcus",
            action: "reported a new issue:",
            target: "Severe Pothole on Sector 4 Main Road",
            type: "violet",
            time: "10 mins ago"
        },
        {
            id: 2,
            user: "Sarah Jenkins",
            avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=Sarah",
            action: "verified the leakage at",
            target: "5th Cross, Indiranagar",
            type: "cyan",
            time: "1 hour ago"
        },
        {
            id: 3,
            user: "System",
            avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=system",
            action: "marked streetlight problem as",
            target: "RESOLVED",
            type: "green",
            time: "2 hours ago"
        }
    ]
};

// --- LocalStorage Persistence Helpers ---
function saveStateToLocalStorage() {
    localStorage.setItem('hero_local_state_v2', JSON.stringify(state));
}

function loadStateFromLocalStorage() {
    const saved = localStorage.getItem('hero_local_state_v2');
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            Object.assign(state.user, parsed.user);
            state.issues = parsed.issues;
            state.activities = parsed.activities;
            if (parsed.leaderboard) {
                state.leaderboard = parsed.leaderboard;
            }
        } catch (e) {
            console.error("Error parsing saved local state:", e);
        }
    }
}

// Calculate cumulative user XP across levels
function getTotalUserXP() {
    // Treat level base as (Level - 1) * 2000 XP + current level XP
    return (state.user.level - 1) * 2000 + state.user.xp;
}

document.addEventListener('DOMContentLoaded', () => {
    // Load persisted state
    loadStateFromLocalStorage();

    // Initialize Lucide Icons
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }
    
    // Core Layout Elements
    const tabButtons = document.querySelectorAll('.nav-menu button[data-tab]');
    const tabContents = document.querySelectorAll('.tab-content');
    const reportModal = document.getElementById('report-modal');
    const btnReportGlobal = document.getElementById('btn-report-global');
    const btnCloseReportModal = document.getElementById('btn-close-report-modal');
    const btnCancelReport = document.getElementById('btn-cancel-report');
    const btnViewMapTab = document.getElementById('btn-view-map-tab');
    const btnResetDemo = document.getElementById('btn-reset-demo');
    
    // Auth Modal Elements
    const authModal = document.getElementById('auth-modal');
    const btnLogoutSidebar = document.getElementById('btn-logout-sidebar');
    const btnCloseAuthModal = document.getElementById('btn-close-auth-modal');
    const tabBtnSignin = document.getElementById('tab-btn-signin');
    const tabBtnSignup = document.getElementById('tab-btn-signup');
    const groupAuthName = document.getElementById('group-auth-name');
    const authForm = document.getElementById('auth-form');
    const authLoader = document.getElementById('auth-loader');
    const btnAuthSubmit = document.getElementById('btn-auth-submit');
    
    let authMode = 'signin';

    // Track active map filter states
    let currentMapCategoryFilter = 'all';
    let currentSearchQuery = '';

    // Tab Switching Logic
    tabButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const targetTab = btn.getAttribute('data-tab');
            
            tabButtons.forEach(b => b.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));
            
            btn.classList.add('active');
            
            const targetContent = document.getElementById(`tab-${targetTab}`);
            if (targetContent) {
                targetContent.classList.add('active');
            }
            
            // Trigger leaflet map initialization or redraw
            if (targetTab === 'map-view') {
                if (!window.appMap) {
                    initMap();
                } else {
                    setTimeout(() => {
                        window.appMap.invalidateSize();
                    }, 100);
                }
            }
        });
    });

    if (btnViewMapTab) {
        btnViewMapTab.addEventListener('click', () => {
            const mapTabBtn = document.querySelector('.nav-menu button[data-tab="map-view"]');
            if (mapTabBtn) mapTabBtn.click();
        });
    }

    // Modal Control Functions
    function openReportModal() {
        reportModal.classList.add('active');
        document.getElementById('report-form').reset();
        document.getElementById('upload-preview-wrapper').classList.add('hidden');
        document.getElementById('upload-prompt').classList.remove('hidden');
        document.getElementById('ai-form-fields').classList.add('hidden');
        document.getElementById('btn-submit-report').disabled = true;
    }

    function closeReportModal() {
        reportModal.classList.remove('active');
    }

    if (btnReportGlobal) btnReportGlobal.addEventListener('click', openReportModal);
    if (btnCloseReportModal) btnCloseReportModal.addEventListener('click', closeReportModal);
    if (btnCancelReport) btnCancelReport.addEventListener('click', closeReportModal);

    if (btnResetDemo) {
        btnResetDemo.addEventListener('click', () => {
            if (confirm("Reset demo data to initial sandbox values? This will clear your custom reports and validations.")) {
                localStorage.removeItem('hero_local_state_v2');
                window.location.reload();
            }
        });
    }

    reportModal.addEventListener('click', (e) => {
        if (e.target === reportModal) {
            closeReportModal();
        }
    });

    // Auth Modal Tab Switch Actions
    if (tabBtnSignin) {
        tabBtnSignin.addEventListener('click', () => {
            authMode = 'signin';
            tabBtnSignin.classList.add('active');
            tabBtnSignup.classList.remove('active');
            groupAuthName.style.display = 'none';
            btnAuthSubmit.querySelector('span').textContent = 'Sign In';
            btnAuthSubmit.querySelector('i').setAttribute('data-lucide', 'log-in');
            if (typeof lucide !== 'undefined') lucide.createIcons();
        });
    }

    if (tabBtnSignup) {
        tabBtnSignup.addEventListener('click', () => {
            authMode = 'signup';
            tabBtnSignup.classList.add('active');
            tabBtnSignin.classList.remove('active');
            groupAuthName.style.display = 'block';
            btnAuthSubmit.querySelector('span').textContent = 'Create Account';
            btnAuthSubmit.querySelector('i').setAttribute('data-lucide', 'user-plus');
            if (typeof lucide !== 'undefined') lucide.createIcons();
        });
    }

    // Modal Display Functions
    function openAuthModal() {
        authModal.classList.add('active');
        authForm.reset();
        authLoader.style.display = 'none';
        btnAuthSubmit.disabled = false;
        btnAuthSubmit.style.opacity = '1';
        if (tabBtnSignin) tabBtnSignin.click();
    }

    function closeAuthModal() {
        authModal.classList.remove('active');
    }

    if (btnLogoutSidebar) btnLogoutSidebar.addEventListener('click', openAuthModal);
    if (btnCloseAuthModal) btnCloseAuthModal.addEventListener('click', closeAuthModal);

    authModal.addEventListener('click', (e) => {
        if (e.target === authModal) {
            closeAuthModal();
        }
    });

    // Handle Authentication Submit
    if (authForm) {
        authForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const email = document.getElementById('auth-email').value;
            const nameInput = document.getElementById('auth-name').value;
            
            // Show Loader and lock inputs
            authLoader.style.display = 'block';
            const loaderText = document.getElementById('auth-loader-text');
            loaderText.textContent = authMode === 'signin' ? 'Verifying credentials...' : 'Creating profile...';
            btnAuthSubmit.disabled = true;
            btnAuthSubmit.style.opacity = '0.5';

            setTimeout(() => {
                let finalName = '';
                let finalRank = '';
                
                if (authMode === 'signin') {
                    const prefix = email.split('@')[0];
                    finalName = prefix.charAt(0).toUpperCase() + prefix.slice(1);
                    finalRank = "Elite Helper";
                } else {
                    finalName = nameInput || "New Hero";
                    finalRank = "Novice Helper";
                }

                // Overwrite active user in state
                state.user.name = finalName;
                state.user.avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${finalName}`;
                state.user.rank = finalRank;
                state.user.points = authMode === 'signin' ? 185 : 0;
                state.user.level = authMode === 'signin' ? 4 : 1;
                state.user.xp = authMode === 'signin' ? 1850 : 0;
                state.user.xpNeeded = authMode === 'signin' ? 2000 : 1000;

                // Log system profile timeline change
                state.activities.unshift({
                    id: Date.now(),
                    user: "System",
                    avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=system",
                    action: authMode === 'signin' ? "authenticated user session:" : "registered new citizen profile:",
                    target: `${state.user.name} (${state.user.rank})`,
                    type: "green",
                    time: "Just now"
                });

                if (state.activities.length > 8) state.activities.pop();

                // Save progression and redraw
                saveStateToLocalStorage();
                renderUserStatus();
                renderDashboardStats();
                renderIssuesFeed(currentSearchQuery);
                renderActivityFeed();
                renderLeaderboard();
                renderBadges();

                // Reset and close
                authLoader.style.display = 'none';
                closeAuthModal();
            }, 1200);
        });
    }

    // --- RENDER DASHBOARD CORE ---
    function renderUserStatus() {
        const pointsBadge = document.querySelector('.points-badge span');
        if (pointsBadge) pointsBadge.textContent = `${state.user.points} pts`;

        const xpLabel = document.querySelector('.progress-labels span:last-child');
        const xpLevel = document.querySelector('.progress-labels span:first-child');
        const progressFill = document.querySelector('.progress-fill-sm');
        
        if (xpLabel) xpLabel.textContent = `${state.user.xp.toLocaleString()} / ${state.user.xpNeeded.toLocaleString()} XP`;
        if (xpLevel) xpLevel.textContent = `Lv. ${state.user.level}`;
        if (progressFill) {
            const pct = (state.user.xp / state.user.xpNeeded) * 100;
            progressFill.style.width = `${pct}%`;
        }

        // Dynamically update user profile in sidebar footer
        const userNameEl = document.querySelector('.user-card-sm .user-name');
        const userRankEl = document.querySelector('.user-card-sm .user-rank');
        const userAvatarEl = document.querySelector('.user-card-sm .user-avatar-sm');
        
        if (userNameEl) userNameEl.textContent = state.user.name;
        if (userRankEl) userRankEl.textContent = state.user.rank;
        if (userAvatarEl) userAvatarEl.src = state.user.avatar;
    }

    function renderDashboardStats() {
        const activeCountEl = document.getElementById('count-active');
        const resolvedCountEl = document.getElementById('count-resolved');
        const verifiedCountEl = document.getElementById('count-verified');
        const impactRateEl = document.getElementById('count-impact');

        const activeCount = state.issues.filter(i => i.status !== 'resolved').length;
        const resolvedCount = state.issues.filter(i => i.status === 'resolved').length;
        const totalUpvotes = state.issues.reduce((sum, item) => sum + item.upvotes, 0);

        if (activeCountEl) activeCountEl.textContent = activeCount;
        if (resolvedCountEl) resolvedCountEl.textContent = resolvedCount + 86;
        if (verifiedCountEl) verifiedCountEl.textContent = totalUpvotes + 320;

        if (impactRateEl) {
            const total = activeCount + resolvedCount + 86 + 14;
            const rate = Math.round(((resolvedCount + 86) / total) * 100);
            impactRateEl.textContent = `${rate}%`;
        }
    }

    function renderIssuesFeed(searchFilter = '') {
        const issuesContainer = document.getElementById('recent-issues-list');
        if (!issuesContainer) return;

        issuesContainer.innerHTML = '';

        const filteredIssues = state.issues.filter(issue => {
            const matchesSearch = searchFilter === '' || 
                issue.title.toLowerCase().includes(searchFilter.toLowerCase()) || 
                issue.description.toLowerCase().includes(searchFilter.toLowerCase()) ||
                issue.location.toLowerCase().includes(searchFilter.toLowerCase());
            return matchesSearch && issue.status !== 'resolved';
        });

        const sortedIssues = [...filteredIssues].sort((a, b) => b.id - a.id);

        if (sortedIssues.length === 0) {
            issuesContainer.innerHTML = `<div class="empty-state" style="text-align:center; padding: 20px; color: var(--text-muted);">No active issues match query.</div>`;
            return;
        }

        sortedIssues.forEach(issue => {
            const item = document.createElement('div');
            item.className = 'issue-item';
            item.innerHTML = `
                <div class="issue-meta-main">
                    <span class="issue-type-tag ${issue.category}">${issue.category}</span>
                    <div class="issue-details">
                        <span class="issue-title">${escapeHTML(issue.title)}</span>
                        <span class="issue-location">
                            <i data-lucide="map-pin"></i>
                            <span>${escapeHTML(issue.location)}</span>
                        </span>
                    </div>
                </div>
                <div class="issue-status-box">
                    <span class="issue-verification">
                        <i data-lucide="shield-check"></i>
                        <span>${issue.upvotes} validations</span>
                    </span>
                    <span class="status-badge ${issue.status}">${issue.status}</span>
                </div>
            `;
            
            item.style.cursor = 'pointer';
            item.addEventListener('click', () => {
                const mapTabBtn = document.querySelector('.nav-menu button[data-tab="map-view"]');
                if (mapTabBtn) {
                    mapTabBtn.click();
                    if (window.appMap) {
                        setTimeout(() => {
                            window.appMap.setView(issue.coordinates, 16);
                            window.markerList.forEach(mRecord => {
                                if (mRecord.id === issue.id) {
                                    mRecord.marker.openPopup();
                                }
                            });
                        }, 200);
                    }
                }
            });

            issuesContainer.appendChild(item);
        });

        if (typeof lucide !== 'undefined') {
            lucide.createIcons();
        }
    }

    function renderActivityFeed() {
        const feedContainer = document.getElementById('activity-feed-list');
        if (!feedContainer) return;

        feedContainer.innerHTML = '';

        state.activities.forEach(activity => {
            const item = document.createElement('div');
            item.className = 'activity-item';
            item.innerHTML = `
                <img src="${activity.avatar}" alt="Avatar" class="user-avatar-sm" style="width:28px; height:28px; border:1.5px solid var(--border-color)">
                <div class="activity-text">
                    <span class="activity-desc">
                        <span>${escapeHTML(activity.user)}</span> ${escapeHTML(activity.action)} <strong>${escapeHTML(activity.target)}</strong>
                    </span>
                    <span class="activity-time">${activity.time}</span>
                </div>
                <div class="activity-dot ${activity.type}" style="margin-left: auto;"></div>
            `;
            feedContainer.appendChild(item);
        });
    }

    // --- PHASE 5: DYNAMIC LEADERBOARD RENDERING ---
    function renderLeaderboard() {
        const listEl = document.getElementById('leaderboard-list');
        if (!listEl) return;

        // Calculate current user resolved items
        const currentUserResolved = state.issues.filter(
            i => i.reportedBy === state.user.name && i.status === 'resolved'
        ).length;

        // Compile full array
        const fullLeaderboard = [
            ...state.leaderboard,
            {
                name: state.user.name,
                avatar: state.user.avatar,
                xp: getTotalUserXP(),
                resolved: currentUserResolved + 5, // base static solved + dynamic solved
                isCurrentUser: true
            }
        ];

        // Sort by XP
        fullLeaderboard.sort((a, b) => b.xp - a.xp);

        // Update Podium Cards (Top 3)
        const firstEl = document.querySelector('.podium-item.first');
        const secondEl = document.querySelector('.podium-item.second');
        const thirdEl = document.querySelector('.podium-item.third');

        if (firstEl && fullLeaderboard[0]) {
            firstEl.querySelector('.podium-avatar').src = fullLeaderboard[0].avatar;
            firstEl.querySelector('.podium-name').textContent = fullLeaderboard[0].name;
            firstEl.querySelector('.podium-score').textContent = `${fullLeaderboard[0].xp.toLocaleString()} XP`;
        }
        if (secondEl && fullLeaderboard[1]) {
            secondEl.querySelector('.podium-avatar').src = fullLeaderboard[1].avatar;
            secondEl.querySelector('.podium-name').textContent = fullLeaderboard[1].name;
            secondEl.querySelector('.podium-score').textContent = `${fullLeaderboard[1].xp.toLocaleString()} XP`;
        }
        if (thirdEl && fullLeaderboard[2]) {
            thirdEl.querySelector('.podium-avatar').src = fullLeaderboard[2].avatar;
            thirdEl.querySelector('.podium-name').textContent = fullLeaderboard[2].name;
            thirdEl.querySelector('.podium-score').textContent = `${fullLeaderboard[2].xp.toLocaleString()} XP`;
        }

        // Populate Table list
        listEl.innerHTML = '';
        fullLeaderboard.forEach((item, index) => {
            const row = document.createElement('div');
            row.className = `leaderboard-row ${item.isCurrentUser ? 'current-user' : ''}`;
            row.innerHTML = `
                <div class="leaderboard-row-left">
                    <span class="row-rank">#${index + 1}</span>
                    <img src="${item.avatar}" alt="${item.name}" class="row-avatar" style="border:1.5px solid var(--border-color)">
                    <span class="row-name">${escapeHTML(item.name)} ${item.isCurrentUser ? '(You)' : ''}</span>
                </div>
                <div class="leaderboard-row-right">
                    <span class="row-xp">${item.xp.toLocaleString()} XP</span>
                    <span class="row-impact-count">${item.resolved} resolved</span>
                </div>
            `;
            listEl.appendChild(row);
        });
    }

    // --- PHASE 5: DYNAMIC BADGE LOGIC ---
    function renderBadges() {
        const badgesGrid = document.querySelector('.badges-grid');
        if (!badgesGrid) return;
        
        const badgeItems = badgesGrid.querySelectorAll('.badge-item');
        if (badgeItems.length < 4) return;

        // User statistics
        const alexReports = state.issues.filter(i => i.reportedBy === state.user.name);
        const alexVerifications = state.issues.filter(i => i.votedBy.includes('current-user')).length;
        const totalPoints = state.user.points;

        // Badge 1: Pothole Patrol (Reported at least 1 issue)
        const hasReported = alexReports.length > 0;
        toggleBadgeState(badgeItems[0], hasReported);

        // Badge 2: Eagle Eye (Verified at least 2 reports)
        const hasVerifiedTwo = alexVerifications >= 2;
        toggleBadgeState(badgeItems[1], hasVerifiedTwo);

        // Badge 3: Aqua Shield (Help verify water-leakage)
        const verifiedWater = state.issues.some(i => i.category === 'utilities' && i.votedBy.includes('current-user'));
        toggleBadgeState(badgeItems[2], verifiedWater);

        // Badge 4: Civic Builder (Earn 220 points)
        const hasPointsGoal = totalPoints >= 220;
        toggleBadgeState(badgeItems[3], hasPointsGoal);
    }

    function toggleBadgeState(badgeEl, isActive) {
        if (!badgeEl) return;
        if (isActive) {
            badgeEl.classList.add('active');
            badgeEl.style.opacity = '1';
            badgeEl.style.filter = 'none';
        } else {
            badgeEl.classList.remove('active');
            badgeEl.style.opacity = '0.4';
            badgeEl.style.filter = 'grayscale(1)';
        }
    }

    // --- MAP INITIALIZATION ---
    let map;
    let markerLayerGroup;
    window.markerList = [];

    function initMap() {
        const mapContainer = document.getElementById('map');
        if (!mapContainer) return;

        const mapCenter = [12.9716, 77.5946];
        map = L.map('map', { 
            zoomControl: false,
            attributionControl: false
        }).setView(mapCenter, 13);
        
        L.control.zoom({ position: 'bottomright' }).addTo(map);

        L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            maxZoom: 19
        }).addTo(map);

        markerLayerGroup = L.layerGroup().addTo(map);
        window.appMap = map;

        renderMapMarkers('all', currentSearchQuery);
    }

    function renderMapMarkers(categoryFilter = 'all', searchFilter = '') {
        if (!markerLayerGroup) return;
        markerLayerGroup.clearLayers();
        window.markerList = [];

        const filtered = state.issues.filter(issue => {
            const matchesCategory = categoryFilter === 'all' || issue.category === categoryFilter;
            const matchesSearch = searchFilter === '' || 
                issue.title.toLowerCase().includes(searchFilter.toLowerCase()) || 
                issue.description.toLowerCase().includes(searchFilter.toLowerCase()) ||
                issue.location.toLowerCase().includes(searchFilter.toLowerCase());
            return matchesCategory && matchesSearch;
        });

        filtered.forEach(issue => {
            const markerHtml = `
                <div class="custom-marker ${issue.category} status-${issue.status}">
                    <div class="marker-pulse"></div>
                    <div class="marker-dot"></div>
                </div>
            `;
            const icon = L.divIcon({
                html: markerHtml,
                className: 'marker-container-icon',
                iconSize: [24, 24],
                iconAnchor: [12, 12]
            });

            const marker = L.marker(issue.coordinates, { icon: icon }).addTo(markerLayerGroup);
            
            const popupElement = document.createElement('div');
            popupElement.className = 'map-popup-card';
            popupElement.innerHTML = `
                <div class="map-popup-header">
                    <span class="issue-type-tag ${issue.category}">${issue.category}</span>
                    <span class="status-badge ${issue.status}" style="font-size:0.65rem; padding: 2px 6px;">${issue.status}</span>
                </div>
                <div class="map-popup-title" style="margin-top:6px;">${escapeHTML(issue.title)}</div>
                <div class="map-popup-desc" style="margin:4px 0 8px 0;">${escapeHTML(issue.description)}</div>
                <div class="map-popup-footer">
                    <span style="font-size:0.75rem; color:var(--text-secondary); display:flex; align-items:center; gap:4px;">
                        <i data-lucide="shield-check" style="width:12px; height:12px; color:var(--accent-yellow)"></i>
                        <span class="upvote-count-pop">${issue.upvotes}</span> validations
                    </span>
                    ${issue.status !== 'resolved' ? `<button class="upvote-btn" data-issue-id="${issue.id}">Verify</button>` : ''}
                </div>
            `;

            const verifyBtn = popupElement.querySelector('.upvote-btn');
            if (verifyBtn) {
                if (issue.votedBy.includes('current-user')) {
                    disableVerifyButton(verifyBtn);
                }

                verifyBtn.addEventListener('click', (e) => {
                    e.preventDefault();
                    handleVerifyIssue(issue.id, verifyBtn, popupElement.querySelector('.upvote-count-pop'));
                });
            }

            marker.bindPopup(popupElement, {
                closeButton: false,
                minWidth: 230,
                maxWidth: 240
            });

            marker.on('popupopen', () => {
                if (typeof lucide !== 'undefined') {
                    lucide.createIcons();
                }
            });

            window.markerList.push({ id: issue.id, marker: marker });
        });
    }

    function handleVerifyIssue(id, btnElement, countSpan) {
        const issue = state.issues.find(i => i.id === id);
        if (!issue) return;

        if (issue.votedBy.includes('current-user')) {
            return;
        }

        issue.upvotes += 1;
        issue.votedBy.push('current-user');

        state.user.points += 15;
        state.user.xp += 100;

        checkLevelUp();

        state.activities.unshift({
            id: Date.now(),
            user: state.user.name,
            avatar: state.user.avatar,
            action: "verified validation for",
            target: issue.title,
            type: "cyan",
            time: "Just now"
        });

        if (state.activities.length > 8) state.activities.pop();

        if (countSpan) countSpan.textContent = issue.upvotes;
        disableVerifyButton(btnElement);

        // Save new state
        saveStateToLocalStorage();

        // Core Redraws
        renderUserStatus();
        renderDashboardStats();
        renderIssuesFeed(currentSearchQuery);
        renderActivityFeed();
        renderLeaderboard();
        renderBadges();
    }

    function disableVerifyButton(btn) {
        btn.textContent = "Verified ✓";
        btn.disabled = true;
        btn.style.background = "transparent";
        btn.style.border = "1px solid var(--accent-green)";
        btn.style.color = "var(--accent-green)";
        btn.style.cursor = "not-allowed";
        btn.style.boxShadow = "none";
    }

    function checkLevelUp() {
        if (state.user.xp >= state.user.xpNeeded) {
            state.user.level += 1;
            state.user.xp = state.user.xp - state.user.xpNeeded;
            state.user.xpNeeded = Math.round(state.user.xpNeeded * 1.25);
            
            state.activities.unshift({
                id: Date.now(),
                user: "System",
                avatar: "https://api.dicebear.com/7.x/bottts/svg?seed=system",
                action: "promoted Alex Carter to",
                target: `LEVEL ${state.user.level}! 🏆`,
                type: "green",
                time: "Just now"
            });
        }
    }

    const filterButtons = document.querySelectorAll('.map-filters .filter-btn');
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentMapCategoryFilter = btn.getAttribute('data-filter');
            renderMapMarkers(currentMapCategoryFilter, currentSearchQuery);
        });
    });

    // --- SEARCH BAR GLOBAL LISTENER ---
    const searchInput = document.getElementById('global-search');
    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            currentSearchQuery = e.target.value;
            renderIssuesFeed(currentSearchQuery);
            renderMapMarkers(currentMapCategoryFilter, currentSearchQuery);
        });
    }

    // --- AI UPLOAD & REPORTING PORTAL LOGIC ---
    const uploadZone = document.getElementById('upload-zone');
    const fileInput = document.getElementById('issue-file-input');
    const uploadPrompt = document.getElementById('upload-prompt');
    const previewWrapper = document.getElementById('upload-preview-wrapper');
    const previewImg = document.getElementById('upload-preview');
    const scannerOverlay = document.getElementById('ai-scanner');
    const scannerTextSpan = scannerOverlay.querySelector('.scanner-text span');
    const formFields = document.getElementById('ai-form-fields');
    const btnSubmit = document.getElementById('btn-submit-report');
    const reportForm = document.getElementById('report-form');

    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.style.borderColor = 'var(--accent-cyan)';
    });

    uploadZone.addEventListener('dragleave', () => {
        uploadZone.style.borderColor = 'var(--border-color)';
    });

    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.style.borderColor = 'var(--border-color)';
        if (e.dataTransfer.files.length > 0) {
            processUploadFile(e.dataTransfer.files[0]);
        }
    });

    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            processUploadFile(e.target.files[0]);
        }
    });

    function processUploadFile(file) {
        if (!file.type.startsWith('image/')) {
            alert('Please upload an image file (PNG/JPG).');
            return;
        }

        const reader = new FileReader();
        reader.onload = function(event) {
            previewImg.src = event.target.result;
            
            uploadPrompt.classList.add('hidden');
            previewWrapper.classList.remove('hidden');
            scannerOverlay.classList.remove('hidden');
            
            startScannerAnalysis(file.name);
        };
        reader.readAsDataURL(file);
    }

    function startScannerAnalysis(filename) {
        btnSubmit.disabled = true;
        formFields.classList.add('hidden');
        
        const steps = [
            "Extracting spatial GPS data...",
            "Detecting physical anomalies...",
            "Matching image patterns against DB...",
            "Finalizing classification report..."
        ];

        let index = 0;
        scannerTextSpan.textContent = steps[0];
        
        const interval = setInterval(() => {
            index++;
            if (index < steps.length) {
                scannerTextSpan.textContent = steps[index];
            } else {
                clearInterval(interval);
                finishScannerAnalysis(filename);
            }
        }, 600);
    }

    function finishScannerAnalysis(filename) {
        scannerOverlay.classList.add('hidden');
        formFields.classList.remove('hidden');
        btnSubmit.disabled = false;
        
        const lowerName = filename.toLowerCase();
        let title = "";
        let category = "infrastructure";
        let description = "";
        let severity = "medium";
        let severityLabel = "Medium";

        if (lowerName.includes('water') || lowerName.includes('pipe') || lowerName.includes('leak')) {
            category = "utilities";
            title = "Water leakage on street sidewalk";
            description = "AI Report Sheet: Multimodal analysis identified clear fluid leakage spreading across the pavement. Risk of algae growth and water wastage. Immediate repair required.";
            severity = "medium";
            severityLabel = "Medium";
        } else if (lowerName.includes('trash') || lowerName.includes('garbage') || lowerName.includes('waste')) {
            category = "sanitation";
            title = "Illegal waste disposal blocking road";
            description = "AI Report Sheet: Open domestic waste pile accumulated outside designated collection bins. Visual parameters denote potential biohazard and animal attractant.";
            severity = "high";
            severityLabel = "Critical";
        } else if (lowerName.includes('pothole') || lowerName.includes('road') || lowerName.includes('crack')) {
            category = "infrastructure";
            title = "Major structural asphalt pothole";
            description = "AI Report Sheet: Distinct road depression detected. Depth exceeds 4cm, posing a mechanical threat to low-ground clearance vehicles and a safety hazard.";
            severity = "high";
            severityLabel = "Critical";
        } else {
            category = "infrastructure";
            title = "Public structure damage reported";
            description = "AI Report Sheet: Detected irregularities in local public space structures. Requires human verification on-site to inspect damage levels.";
            severity = "medium";
            severityLabel = "Medium";
        }

        document.getElementById('issue-title').value = title;
        document.getElementById('issue-category').value = category;
        document.getElementById('issue-desc').value = description;
        
        const sevBadge = document.getElementById('severity-badge-display');
        const sevInput = document.getElementById('issue-severity');
        
        sevBadge.textContent = severityLabel;
        sevBadge.className = `severity-badge ${severity}`;
        sevInput.value = severity;

        let baseCoords = [12.9716, 77.5946];
        if (map) {
            const center = map.getCenter();
            baseCoords = [center.lat, center.lng];
        }
        
        const offsetLat = (Math.random() - 0.5) * 0.02;
        const offsetLng = (Math.random() - 0.5) * 0.02;
        const finalCoords = [
            parseFloat((baseCoords[0] + offsetLat).toFixed(6)),
            parseFloat((baseCoords[1] + offsetLng).toFixed(6))
        ];

        document.getElementById('issue-loc').value = `${finalCoords[0]}° N, ${finalCoords[1]}° W`;
        document.getElementById('issue-loc').dataset.coords = JSON.stringify(finalCoords);
    }

    reportForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = document.getElementById('issue-title').value;
        const category = document.getElementById('issue-category').value;
        const description = document.getElementById('issue-desc').value;
        const severity = document.getElementById('issue-severity').value;
        const coordsStr = document.getElementById('issue-loc').dataset.coords;
        const coords = coordsStr ? JSON.parse(coordsStr) : [12.9716, 77.5946];

        const locationNames = {
            utilities: "Main Lane, Indiranagar",
            sanitation: "Behind Metro Station, Sector 2",
            infrastructure: "Outer Ring Road Lane 4"
        };
        const location = locationNames[category] || "Local Street, Sector 3";

        const newIssue = {
            id: state.issues.length + 1,
            title: title,
            category: category,
            description: description,
            severity: severity,
            status: "reported",
            location: location,
            coordinates: coords,
            upvotes: 1,
            votedBy: ['current-user'],
            reportedBy: state.user.name,
            date: new Date().toISOString().split('T')[0]
        };

        state.issues.push(newIssue);
        
        state.user.points += 20;
        state.user.xp += 150;
        checkLevelUp();

        state.activities.unshift({
            id: Date.now(),
            user: state.user.name,
            avatar: state.user.avatar,
            action: "reported a new concern:",
            target: newIssue.title,
            type: "violet",
            time: "Just now"
        });

        saveStateToLocalStorage();

        renderUserStatus();
        renderDashboardStats();
        renderIssuesFeed(currentSearchQuery);
        renderActivityFeed();
        renderMapMarkers('all', currentSearchQuery);
        renderLeaderboard();
        renderBadges();

        closeReportModal();

        const mapTabBtn = document.querySelector('.nav-menu button[data-tab="map-view"]');
        if (mapTabBtn) {
            mapTabBtn.click();
            setTimeout(() => {
                if (window.appMap) {
                    window.appMap.setView(coords, 16);
                    window.markerList.forEach(mRecord => {
                        if (mRecord.id === newIssue.id) {
                            mRecord.marker.openPopup();
                        }
                    });
                }
            }, 300);
        }
    });

    // Helper to escape HTML
    function escapeHTML(str) {
        return str.replace(/[&<>'"]/g, 
            tag => ({
                '&': '&amp;',
                '<': '&lt;',
                '>': '&gt;',
                "'": '&#39;',
                '"': '&quot;'
            }[tag] || tag)
        );
    }

    // Run Initial Renders
    renderUserStatus();
    renderDashboardStats();
    renderIssuesFeed(currentSearchQuery);
    renderActivityFeed();
    renderLeaderboard();
    renderBadges();
    
    // Map will initialize automatically when the Explore Map tab is first opened
    // initMap();
});

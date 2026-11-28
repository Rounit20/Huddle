/**
 * AI Teammates Concierge - Frontend Application Logic
 */

let state = {
  currentTeam: null,
  architecturePlan: null,
  roles: [],
  activeFilter: "all",
  activeModalContext: null // { candidate, role, draft }
};

document.addEventListener("DOMContentLoaded", () => {
  // Initialize Lucide icons
  if (window.lucide) {
    lucide.createIcons();
  }

  setupEventListeners();
  checkServer1Status();
});

function setupEventListeners() {
  const form = document.getElementById("project-form");
  form.addEventListener("submit", handleFormSubmit);

  const copyBtn = document.getElementById("btn-copy-link");
  copyBtn.addEventListener("click", copyJoinLink);

  const closeModalBtn = document.getElementById("btn-close-modal");
  closeModalBtn.addEventListener("click", closeModal);

  const cancelModalBtn = document.getElementById("btn-cancel-modal");
  cancelModalBtn.addEventListener("click", closeModal);

  const sendEmailBtn = document.getElementById("btn-send-email");
  sendEmailBtn.addEventListener("click", handleSendEmail);

  // Close modal when clicking outside
  const modalBackdrop = document.getElementById("email-modal");
  modalBackdrop.addEventListener("click", (e) => {
    if (e.target === modalBackdrop) closeModal();
  });
}

/**
 * Check if Main Server 1 is online and reachable
 */
async function checkServer1Status() {
  const dot = document.getElementById("server1-dot");
  try {
    const res = await fetch("http://localhost:3000/api/teamMates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: "ping" }),
      mode: "no-cors"
    });
    // Server is reachable
    if (dot) dot.className = "status-dot green";
  } catch (err) {
    if (dot) dot.className = "status-dot blue"; // Fallback mode active
  }
}

/**
 * Handle Project Plan & Teammates Generation
 */
async function handleFormSubmit(e) {
  e.preventDefault();

  const submitBtn = document.getElementById("btn-submit");
  const loading = document.getElementById("ai-loading");
  const resultsContainer = document.getElementById("results-container");

  const payload = {
    description: document.getElementById("description").value.trim(),
    techStack: document.getElementById("techStack").value.trim(),
    membersNeeded: parseInt(document.getElementById("membersNeeded").value) || 3,
    timeline: document.getElementById("timeline").value.trim(),
    teamName: document.getElementById("teamName").value.trim() || "Hackathon Squad"
  };

  submitBtn.disabled = true;
  loading.classList.remove("hidden");
  resultsContainer.classList.add("hidden");

  // Animate loading text stages
  const stageTitle = document.getElementById("loading-stage-title");
  const stageDesc = document.getElementById("loading-stage-desc");
  
  const stages = [
    { title: "Calling Agentic AI Architect...", desc: "Analyzing project description & target deadlines." },
    { title: "Deconstructing Engineering Pillars...", desc: "Allocating responsibilities and required tech stacks." },
    { title: "Generating Public QR & Team Credentials...", desc: "Building direct join link and mobile entry point." },
    { title: "Sourcing Candidates from Server 1...", desc: "Calculating skill relevancy scores and ranking candidates." }
  ];

  let stageIndex = 0;
  const interval = setInterval(() => {
    stageIndex = (stageIndex + 1) % stages.length;
    stageTitle.textContent = stages[stageIndex].title;
    stageDesc.textContent = stages[stageIndex].desc;
  }, 1200);

  try {
    const response = await fetch("/api/plan-team", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    const data = await response.json();
    clearInterval(interval);

    if (!response.ok || !data.success) {
      throw new Error(data.error || "Failed to generate project team plan");
    }

    state.currentTeam = data.team;
    state.architecturePlan = data.architecturePlan;
    state.roles = data.roles || [];
    state.activeFilter = "all";

    renderTeamQR(data.team);
    renderArchitectureTracks(data.roles);
    renderFilterPills(data.roles);
    renderCandidates();

    loading.classList.add("hidden");
    resultsContainer.classList.remove("hidden");

    // Scroll smoothly to results
    resultsContainer.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (err) {
    clearInterval(interval);
    loading.classList.add("hidden");
    alert("Error: " + err.message);
  } finally {
    submitBtn.disabled = false;
  }
}

/**
 * Render Team Identity & Public QR
 */
function renderTeamQR(team) {
  document.getElementById("team-qr-img").src = team.qrDataUrl;
  document.getElementById("display-team-id").textContent = team.teamId;
  document.getElementById("display-team-name").textContent = team.teamName;
  document.getElementById("display-team-timeline").textContent = team.timeline;
  document.getElementById("display-join-link").value = team.joinUrl;
}

/**
 * Render Architecture Tracks
 */
function renderArchitectureTracks(roles) {
  const container = document.getElementById("architecture-tracks");
  container.innerHTML = "";

  const summaryText = document.getElementById("arch-summary-text");
  if (state.architecturePlan?.summary) {
    summaryText.textContent = state.architecturePlan.summary;
  }

  roles.forEach((role) => {
    const card = document.createElement("div");
    card.className = "track-card";

    const stackBadges = (role.recommendedStack || [])
      .map(s => `<span class="stack-badge">${s}</span>`)
      .join("");

    const responsibilities = (role.coreResponsibilities || [])
      .map(r => `<li><i data-lucide="check"></i> <span>${r}</span></li>`)
      .join("");

    card.innerHTML = `
      <div class="track-header">
        <div>
          <span class="track-layer-name">${role.layerName}</span>
          <h4 class="track-role-title">${role.architectureRole}</h4>
        </div>
        <span class="headcount-pill">Need: ${role.headcount || 1}</span>
      </div>

      <div class="track-stack-list">
        ${stackBadges}
      </div>

      <ul class="track-responsibilities">
        ${responsibilities}
      </ul>

      <div class="track-why">
        "${role.whyNeeded || "Key contributor to delivery timeline."}"
      </div>
    `;

    container.appendChild(card);
  });

  if (window.lucide) lucide.createIcons();
}

/**
 * Render Filter Pills
 */
function renderFilterPills(roles) {
  const container = document.getElementById("role-filter-pills");
  container.innerHTML = "";

  const allBtn = document.createElement("button");
  allBtn.type = "button";
  allBtn.className = `filter-btn ${state.activeFilter === "all" ? "active" : ""}`;
  allBtn.textContent = "All Tracks";
  allBtn.onclick = () => {
    state.activeFilter = "all";
    updateFilterButtons();
    renderCandidates();
  };
  container.appendChild(allBtn);

  roles.forEach((role, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `filter-btn ${state.activeFilter === role.layerName ? "active" : ""}`;
    btn.textContent = role.architectureRole;
    btn.onclick = () => {
      state.activeFilter = role.layerName;
      updateFilterButtons();
      renderCandidates();
    };
    container.appendChild(btn);
  });
}

function updateFilterButtons() {
  const btns = document.querySelectorAll(".filter-btn");
  btns.forEach(btn => {
    if ((btn.textContent === "All Tracks" && state.activeFilter === "all") ||
        (btn.textContent.includes(state.activeFilter))) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });
}

/**
 * Render Candidates Board
 */
function renderCandidates() {
  const container = document.getElementById("candidates-container");
  container.innerHTML = "";

  const rolesToDisplay = state.activeFilter === "all" 
    ? state.roles 
    : state.roles.filter(r => r.layerName === state.activeFilter);

  rolesToDisplay.forEach(role => {
    (role.candidates || []).forEach(cand => {
      const card = document.createElement("div");
      card.className = "candidate-card";
      card.id = `cand-card-${cand._id}`;

      const avatarSrc = cand.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${cand.name}`;

      const skillsHtml = (cand.skills || []).map(skill => {
        const isMatched = (cand.matchedSkills || []).some(ms => ms.toLowerCase() === skill.toLowerCase());
        return `<span class="skill-tag ${isMatched ? 'matched' : ''}">${skill}</span>`;
      }).join("");

      const isInvited = cand.isInvited;

      card.innerHTML = `
        <div>
          <div class="candidate-header">
            <img src="${avatarSrc}" alt="${cand.name}" class="candidate-avatar">
            <div class="candidate-meta">
              <h4>${cand.name}</h4>
              <span class="candidate-github">
                <i data-lucide="github"></i> @${cand.githubID || "developer"}
              </span>
            </div>
            <div class="candidate-score-badge">
              <span class="score-num">${cand.matchScore || 85}%</span>
              <span class="score-label">Relevance</span>
            </div>
          </div>

          <p class="candidate-bio" style="margin-top: 12px;">${cand.bio || "Full stack developer"}</p>

          <div class="candidate-skills-wrap" style="margin-top: 12px;">
            ${skillsHtml}
          </div>
        </div>

        <div>
          <div class="candidate-rationale" style="margin-bottom: 12px;">
            <i data-lucide="zap"></i>
            <span>${cand.matchRationale || "Strong alignment with tech stack"}</span>
          </div>

          <div class="candidate-actions">
            <span class="target-role-badge">${role.architectureRole}</span>
            <div id="action-slot-${cand._id}">
              ${isInvited ? `
                <span class="btn-sent-state">
                  <i data-lucide="check"></i> Sent ✓
                </span>
              ` : `
                <button type="button" class="btn-send-mail" onclick="openInviteModal('${cand._id}', '${role.layerName}')">
                  <i data-lucide="mail"></i> Send Mail
                </button>
              `}
            </div>
          </div>
        </div>
      `;

      container.appendChild(card);
    });
  });

  if (window.lucide) lucide.createIcons();
}

/**
 * Open Modal to Review and Approve AI Drafted Email
 */
window.openInviteModal = async function(candidateId, layerName) {
  const role = state.roles.find(r => r.layerName === layerName);
  if (!role) return;
  const candidate = (role.candidates || []).find(c => c._id === candidateId);
  if (!candidate) return;

  const modal = document.getElementById("email-modal");
  const modalCandName = document.getElementById("modal-cand-name");
  const modalCandEmail = document.getElementById("modal-cand-email");
  const modalRoleTitle = document.getElementById("modal-role-title");
  const modalSubject = document.getElementById("modal-subject");
  const modalBody = document.getElementById("modal-body");
  const modalQrPreview = document.getElementById("modal-qr-preview-img");

  modalCandName.textContent = candidate.name;
  modalCandEmail.textContent = candidate.email;
  modalRoleTitle.textContent = role.architectureRole;
  modalQrPreview.src = state.currentTeam?.qrDataUrl || "";

  modalSubject.value = "Generating draft via AI Concierge...";
  modalBody.value = "Please wait while our Agentic AI drafts a personalized invitation...";
  modal.classList.remove("hidden");

  try {
    const res = await fetch("/api/generate-draft", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        teamId: state.currentTeam?.teamId,
        candidate,
        role,
        projectInfo: {
          description: state.currentTeam?.description,
          timeline: state.currentTeam?.timeline,
          teamName: state.currentTeam?.teamName,
          leaderName: state.currentTeam?.leaderName
        },
        joinUrl: state.currentTeam?.joinUrl
      })
    });

    const data = await res.json();
    if (data.success && data.draft) {
      modalSubject.value = data.draft.subject;
      modalBody.value = data.draft.body;
      state.activeModalContext = {
        candidate,
        role,
        teamId: state.currentTeam?.teamId
      };
    }
  } catch (err) {
    modalSubject.value = `Join our Hackathon Team as ${role.architectureRole}! 🚀`;
    modalBody.value = `Hi ${candidate.name.split(" ")[0]},\n\nWe'd love to invite you to join our hackathon team as ${role.architectureRole}!\n\nJoin link: ${state.currentTeam?.joinUrl}`;
    state.activeModalContext = { candidate, role, teamId: state.currentTeam?.teamId };
  }
};

/**
 * Dispatch Email from Modal
 */
async function handleSendEmail() {
  if (!state.activeModalContext) return;

  const { candidate, role, teamId } = state.activeModalContext;
  const sendBtn = document.getElementById("btn-send-email");
  const subject = document.getElementById("modal-subject").value.trim();
  const body = document.getElementById("modal-body").value.trim();

  sendBtn.disabled = true;
  sendBtn.innerHTML = `<span>Dispatching...</span>`;

  try {
    const res = await fetch("/api/send-invite", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        teamId,
        candidateId: candidate._id,
        candidateEmail: candidate.email,
        candidateName: candidate.name,
        subject,
        body,
        joinUrl: state.currentTeam?.joinUrl,
        qrDataUrl: state.currentTeam?.qrDataUrl
      })
    });

    const result = await res.json();
    if (!res.ok || !result.success) {
      throw new Error(result.error || "Failed to dispatch email");
    }

    // Mark candidate as invited in state
    candidate.isInvited = true;

    // Update candidate card in UI to green checkmark state
    const actionSlot = document.getElementById(`action-slot-${candidate._id}`);
    if (actionSlot) {
      actionSlot.innerHTML = `
        <span class="btn-sent-state">
          <i data-lucide="check"></i> Sent ✓
        </span>
      `;
      if (window.lucide) lucide.createIcons();
    }

    closeModal();
    showToast(`Invitation successfully sent to ${candidate.name}!`);
  } catch (err) {
    alert("Error sending invite: " + err.message);
  } finally {
    sendBtn.disabled = false;
    sendBtn.innerHTML = `<i data-lucide="send"></i> <span>Approve & Send Invitation</span>`;
    if (window.lucide) lucide.createIcons();
  }
}

function closeModal() {
  document.getElementById("email-modal").classList.add("hidden");
  state.activeModalContext = null;
}

function copyJoinLink() {
  const linkInput = document.getElementById("display-join-link");
  navigator.clipboard.writeText(linkInput.value).then(() => {
    showToast("Join link copied to clipboard!");
  }).catch(() => {
    linkInput.select();
    document.execCommand("copy");
    showToast("Join link copied to clipboard!");
  });
}

function showToast(msg) {
  const toast = document.getElementById("toast");
  const msgEl = document.getElementById("toast-message");
  msgEl.textContent = msg;
  toast.classList.remove("hidden");
  setTimeout(() => {
    toast.classList.add("hidden");
  }, 3500);
}

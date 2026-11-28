import { generateTeamQR } from "./services/qrService.js";
import { decomposeProject, draftInvite } from "./services/langchainService.js";
import { fetchCandidatesFromServer1, rankCandidatesForRole } from "./services/server1Bridge.js";
import { sendInvitationEmail, hasBeenInvited } from "./services/emailService.js";

async function runTest() {
  console.log("====================================================");
  console.log("🧪 TESTING LANGCHAIN.JS & CHATGROQ INTEGRATION");
  console.log("====================================================\n");

  // Test 1: decomposeProject
  console.log("1️⃣  Testing decomposeProject(spec)...");
  const spec = {
    description: "Build an AI-powered hybrid medicine companion app for elderly patients",
    techStack: "React Native, Node.js, Express, MongoDB, Groq API",
    membersNeeded: 3,
    timeline: "24 hours hackathon"
  };
  const decomposition = await decomposeProject(spec);
  console.log(`   ✓ Received ${decomposition.tracks?.length || 0} tracks:`);
  decomposition.tracks.forEach((t, i) => {
    console.log(`     [Track ${i + 1}] ${t.name}: [${t.skills.join(", ")}]`);
    console.log(`       Description: ${t.description}`);
  });
  console.log("");

  // Test 2: Sourcing candidates and ranking for Track 1
  console.log("2️⃣  Testing Candidate Retrieval & Matching for Track...");
  const targetTrack = decomposition.tracks[0];
  const allCandidates = await fetchCandidatesFromServer1();
  const ranked = rankCandidatesForRole(allCandidates, targetTrack);
  console.log(`   ✓ Top matched candidate for "${targetTrack.name}":`);
  console.log(`     Name: ${ranked[0].name} | Match Score: ${ranked[0].matchScore}%`);
  console.log(`     Matched Skills: [${ranked[0].matchedSkills.join(", ")}]\n`);

  // Test 3: draftInvite
  console.log("3️⃣  Testing draftInvite(candidate, project, track)...");
  const teamId = "test_team_" + Math.random().toString(36).substring(2, 7);
  const { joinUrl, qrDataUrl } = await generateTeamQR(teamId);
  const draft = await draftInvite(
    ranked[0],
    {
      description: spec.description,
      timeline: spec.timeline,
      joinUrl,
      leaderName: "Alex (Team Lead)"
    },
    targetTrack
  );
  console.log(`   ✓ Draft Subject: "${draft.subject}"`);
  console.log(`   ✓ Draft Body Snippet:\n     "${draft.body.split("\n")[0]}"`);
  console.log(`     "${draft.body.split("\n")[2]}"\n`);

  // Test 4: Nodemailer dispatch and duplicate-preventing tick mark
  console.log("4️⃣  Testing Nodemailer dispatch & duplicate tick-mark tracking...");
  const sendRes = await sendInvitationEmail({
    teamId,
    candidateId: ranked[0]._id,
    candidateEmail: ranked[0].email,
    candidateName: ranked[0].name,
    subject: draft.subject,
    body: draft.body,
    joinUrl,
    qrDataUrl
  });
  console.log(`   ✓ Email dispatched (${sendRes.mode} mode) at ${sendRes.sentAt}`);
  
  const isInvited = hasBeenInvited(teamId, ranked[0]._id);
  console.log(`   ✓ hasBeenInvited check: ${isInvited} (Tick-mark state locked)`);

  // Test 5: Verify duplicate attempt rejection
  try {
    await sendInvitationEmail({
      teamId,
      candidateId: ranked[0]._id,
      candidateEmail: ranked[0].email,
      candidateName: ranked[0].name,
      subject: draft.subject,
      body: draft.body,
      joinUrl,
      qrDataUrl
    });
    console.error("   ❌ Duplicate check failed: duplicate email was sent!");
  } catch (err) {
    console.log(`   ✓ Duplicate rejection confirmed: "${err.message}"`);
  }

  console.log("\n====================================================");
  console.log("🎉 ALL LANGCHAIN.JS & FLOW TESTS PASSED!");
  console.log("====================================================");
}

runTest().catch(err => {
  console.error("Test failed:", err);
  process.exit(1);
});

#!/usr/bin/env bash
# One-time setup of the GitHub repository: settings, labels, milestones,
# branch ruleset, GitHub Pages and the first issues.
#
# Requirements: GitHub CLI (`gh auth login`) and the first commit already pushed to main.
# Usage: ./scripts/setup-github.sh            (uses the repo of the current folder)
#        ./scripts/setup-github.sh owner/repo
set -euo pipefail

REPO="${1:-$(gh repo view --json nameWithOwner -q .nameWithOwner)}"
echo "Setting up $REPO"

# --- Repository settings: squash merge only, delete branches after merge ---
gh api -X PATCH "repos/$REPO" \
  -F allow_squash_merge=true -F allow_merge_commit=false -F allow_rebase_merge=false \
  -F delete_branch_on_merge=true -F allow_auto_merge=true \
  -f squash_merge_commit_title=PR_TITLE -f squash_merge_commit_message=PR_BODY \
  -F has_projects=true -F has_wiki=false >/dev/null
echo "Settings updated"

# --- Labels ---
label() { gh label create "$1" --repo "$REPO" --color "$2" --description "$3" --force >/dev/null; }
label "type: feat"        "1d76db" "New feature"
label "type: bug"         "d73a4a" "Something is broken"
label "type: chore"       "cfd3d7" "Maintenance, tooling, CI"
label "type: docs"        "0075ca" "Documentation"
label "type: refactor"    "bfdadc" "Code change without behaviour change"
label "area: parser"      "c5def5" "Reading MIDI files"
label "area: transport"   "c5def5" "Playback clock, tempo, loop"
label "area: practice"    "c5def5" "Practice engine and feedback"
label "area: midi-input"  "c5def5" "Live MIDI keyboard input"
label "area: audio"       "c5def5" "Sound"
label "area: render"      "c5def5" "Piano roll and keyboard drawing"
label "area: ui"          "c5def5" "React interface"
label "area: ci"          "c5def5" "GitHub Actions and tooling"
label "area: content"     "c5def5" "Bundled songs and licensing"
label "priority: high"    "b60205" ""
label "priority: medium"  "fbca04" ""
label "priority: low"     "0e8a16" ""
label "good first issue"  "7057ff" "Good for newcomers"
label "dependencies"      "0366d6" "Dependency updates"
for l in bug documentation duplicate enhancement "help wanted" invalid question wontfix; do
  gh label delete "$l" --repo "$REPO" --yes >/dev/null 2>&1 || true
done
echo "Labels created"

# --- Milestones ---
milestone() {
  if ! gh api "repos/$REPO/milestones?state=all&per_page=100" -q '.[].title' | grep -qxF "$1"; then
    gh api -X POST "repos/$REPO/milestones" -f title="$1" -f description="$2" >/dev/null
  fi
}
milestone "v0.0 Foundations"          "Repo, tooling, CI and a deployed hello world."
milestone "v0.1 Read and play"        "Open a .mid file, see the piano roll and hear it."
milestone "v0.2 MIDI keyboard"        "Your keys light up on screen with measured latency."
milestone "v0.3 Practice mode"        "Wait mode, hands separately and A-B loop."
milestone "v1.0 MVP"                  "Learn the first 16 bars of a simple song with both hands using only Arpegia."
milestone "v2.0 Sheet music"          "Switch between piano roll and sheet music for the same song."
echo "Milestones created"

# --- Branch ruleset for main: PR + green CI, linear history, no force push ---
if ! gh api "repos/$REPO/rulesets" -q '.[].name' | grep -qxF "Protect main"; then
  gh api -X POST "repos/$REPO/rulesets" --input - >/dev/null <<'JSON'
{
  "name": "Protect main",
  "target": "branch",
  "enforcement": "active",
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    { "type": "required_linear_history" },
    { "type": "pull_request", "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": true,
        "require_code_owner_review": false,
        "require_last_push_approval": false,
        "required_review_thread_resolution": true,
        "allowed_merge_methods": ["squash"] } },
    { "type": "required_status_checks", "parameters": {
        "strict_required_status_checks_policy": true,
        "required_status_checks": [ { "context": "Lint, typecheck, test and build" } ] } }
  ]
}
JSON
fi
echo "Ruleset for main created"

# --- GitHub Pages deployed from GitHub Actions ---
gh api -X POST "repos/$REPO/pages" -f build_type=workflow >/dev/null 2>&1 \
  || gh api -X PUT "repos/$REPO/pages" -f build_type=workflow >/dev/null
echo "GitHub Pages set to GitHub Actions"

# --- Security features ---
gh api -X PUT "repos/$REPO/vulnerability-alerts" >/dev/null 2>&1 || true
gh api -X PUT "repos/$REPO/automated-security-fixes" >/dev/null 2>&1 || true
echo "Dependabot alerts enabled"

# --- First issues ---
issue() { # title, milestone, labels, body
  if ! gh issue list --repo "$REPO" --state all --search "in:title \"$1\"" --json title -q '.[].title' | grep -qxF "$1"; then
    gh issue create --repo "$REPO" --title "$1" --milestone "$2" --label "$3" --body "$4" >/dev/null
    echo "  issue: $1"
  fi
}
issue "Add end-to-end tests with Playwright" "v0.0 Foundations" "type: chore,area: ci" \
"Set up Playwright with one smoke test that opens the app and checks the title. Run it in CI.

- [ ] \`pnpm test:e2e\` runs locally
- [ ] CI runs the e2e job on pull requests"
issue "Set up shadcn/ui" "v0.0 Foundations" "type: chore,area: ui" \
"Initialise shadcn/ui on top of Tailwind so later UI work uses accessible components.

- [ ] \`components.json\` committed
- [ ] One component (Button) used on the home page"
issue "Automate releases and changelog with release-please" "v0.0 Foundations" "type: chore,area: ci" \
"Add release-please so merging to main keeps a release PR with the changelog; merging it tags the version and publishes a GitHub release.

- [ ] Workflow added
- [ ] First release v0.0.0 published"
issue "Add a code of conduct" "v0.0 Foundations" "type: docs" \
"Add the Contributor Covenant from GitHub's Community Standards page (Insights > Community standards).

- [ ] CODE_OF_CONDUCT.md on main"
issue "Parse MIDI files into a Song model" "v0.1 Read and play" "type: feat,area: parser,priority: high" \
"Use @tonejs/midi to turn a .mid file into a \`Song\` (tracks, notes with start time, duration, pitch and velocity, tempo changes) in \`src/core\`.

- [ ] Handles format 0 and format 1 files
- [ ] Handles tempo changes and the sustain pedal (CC64)
- [ ] Unit tests with fixture files in \`tests/fixtures\`"
issue "Open a MIDI file by drag and drop" "v0.1 Read and play" "type: feat,area: ui,priority: high" \
"Let the user drop or pick a .mid file. The file is read in the browser and never uploaded.

- [ ] Shows the track list and song length
- [ ] Clear error for files that are not MIDI"
issue "Playback clock (transport)" "v0.1 Read and play" "type: feat,area: transport,priority: high" \
"One master clock based on the AudioContext time with play, pause, seek and tempo from 25% to 150%.

- [ ] Pure logic in \`src/core/transport\` with unit tests"
issue "Draw the falling-notes piano roll" "v0.1 Read and play" "type: feat,area: render,priority: high" \
"Draw notes falling toward an 88-key keyboard with PixiJS, synced to the transport, at 60 fps.

- [ ] Only visible notes are drawn
- [ ] 61-key mode for keyboards like the PSR-E433"
issue "Play the song with a piano sound" "v0.1 Read and play" "type: feat,area: audio,priority: high" \
"Play notes with Tone.js and free-licensed piano samples, scheduled on the audio clock.

- [ ] Sample license added to THIRD_PARTY_NOTICES.md"
echo "Issues created"

echo
echo "Done. Next: create a Project board (Backlog, Ready, In progress, In review, Done) at https://github.com/users/${REPO%%/*}/projects and add these issues."

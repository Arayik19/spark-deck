#!/usr/bin/env bash
# Seeds a GitHub repo with labels, milestones, issues and a Projects board
# from roadmap/backlog.json.
# Usage: ./roadmap/bootstrap-github.sh <owner>/<repo>
# Needs: gh (authenticated, with the "project" scope) and jq.
set -euo pipefail

REPO="${1:?usage: bootstrap-github.sh <owner>/<repo>}"
OWNER="${REPO%%/*}"
BACKLOG="$(dirname "$0")/backlog.json"
PROJECT_TITLE="Spark Deck"

echo "→ Labels"
jq -c '.labels[]' "$BACKLOG" | while read -r l; do
  gh label create "$(jq -r .name <<<"$l")" --repo "$REPO" \
    --color "$(jq -r .color <<<"$l")" --description "$(jq -r .description <<<"$l")" --force >/dev/null
done

echo "→ Milestones"
existing_ms="$(gh api "repos/$REPO/milestones?state=all&per_page=100" --jq '.[].title')"
jq -c '.milestones[]' "$BACKLOG" | while read -r m; do
  title="$(jq -r .title <<<"$m")"
  grep -qxF "$title" <<<"$existing_ms" && continue
  gh api "repos/$REPO/milestones" -f title="$title" -f description="$(jq -r .description <<<"$m")" >/dev/null
done

echo "→ Project board"
PROJECT_NUMBER="$(gh project list --owner "$OWNER" --format json --jq ".projects[] | select(.title==\"$PROJECT_TITLE\") | .number" | head -1)"
if [ -z "$PROJECT_NUMBER" ]; then
  PROJECT_NUMBER="$(gh project create --owner "$OWNER" --title "$PROJECT_TITLE" --format json --jq .number)"
fi
gh project link "$PROJECT_NUMBER" --owner "$OWNER" --repo "$REPO" >/dev/null 2>&1 || true
PROJECT_ID="$(gh project view "$PROJECT_NUMBER" --owner "$OWNER" --format json --jq .id)"
STATUS_FIELD_ID="$(gh project field-list "$PROJECT_NUMBER" --owner "$OWNER" --format json --jq '.fields[] | select(.name=="Status") | .id')"

# Replace the default Todo / In Progress / Done with the four columns we use.
gh api graphql -f query='
mutation($field: ID!) {
  updateProjectV2Field(input: {
    fieldId: $field,
    singleSelectOptions: [
      {name: "Backlog",     color: GRAY,   description: "Not scheduled yet"},
      {name: "This cycle",  color: BLUE,   description: "Picked for this week"},
      {name: "In progress", color: ORANGE, description: "Being worked on"},
      {name: "Done",        color: GREEN,  description: "Shipped"}
    ]
  }) { projectV2Field { ... on ProjectV2SingleSelectField { id } } }
}' -f field="$STATUS_FIELD_ID" >/dev/null || echo "  (could not rename Status options; edit them in the board settings)"

options_json="$(gh project field-list "$PROJECT_NUMBER" --owner "$OWNER" --format json --jq '.fields[] | select(.name=="Status") | .options')"
opt() { jq -r --arg n "$1" '.[] | select(.name==$n) | .id' <<<"$options_json"; }
BACKLOG_OPT="$(opt Backlog)"; CYCLE_OPT="$(opt "This cycle")"

echo "→ Issues"
existing_issues="$(gh issue list --repo "$REPO" --state all --limit 500 --json title --jq '.[].title')"
jq -c '.issues[]' "$BACKLOG" | while read -r i; do
  title="$(jq -r .title <<<"$i")"
  if grep -qxF "$title" <<<"$existing_issues"; then echo "  skip: $title"; continue; fi
  labels="$(jq -r '.labels | join(",")' <<<"$i")"
  url="$(gh issue create --repo "$REPO" --title "$title" --body "$(jq -r .body <<<"$i")" \
          --label "$labels" --milestone "$(jq -r .milestone <<<"$i")")"
  item_id="$(gh project item-add "$PROJECT_NUMBER" --owner "$OWNER" --url "$url" --format json --jq .id)"
  status="$BACKLOG_OPT"; [ "$(jq -r '.cycle // empty' <<<"$i")" = "1" ] && status="$CYCLE_OPT"
  [ -n "$status" ] && gh project item-edit --id "$item_id" --project-id "$PROJECT_ID" \
      --field-id "$STATUS_FIELD_ID" --single-select-option-id "$status" >/dev/null
  echo "  + $title"
done

echo "Done: $(gh project view "$PROJECT_NUMBER" --owner "$OWNER" --format json --jq .url)"

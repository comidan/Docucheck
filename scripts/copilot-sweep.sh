#!/usr/bin/env bash
# Sweep periodico: ogni issue aperta deve avere qualcuno che ci lavora.
#
# Issue aperte (solo di owner / membri / collaboratori: mai issue di estranei, il repo può essere pubblico)
#   - nessuna PR collegata e Copilot non assegnato      -> assegna Copilot (nuovo tentativo)
#   - Copilot assegnato da più di STALE_HOURS, nessuna PR aperta o mergiata -> sessione persa:
#     riassegna Copilot (nuovo tentativo)
#   - dopo MAX_ATTEMPTS tentativi                        -> label needs-human e commento, nessun altro tentativo
#   - PR collegata aperta o mergiata                     -> niente da fare (ci pensano CI, copilot-fix e la review)
# PR di Copilot aperte
#   - CI fallita e nessun nuovo commit da STALE_HOURS    -> commento @copilot [auto-fix] con l'estratto del log
#     (stesso marcatore di copilot-fix: i due condividono il limite di MAX_ATTEMPTS)
#   - CI in attesa di approvazione (action_required)     -> segnalata nel riepilogo: serve un clic umano
#
# Variabili: REPO, GH_TOKEN (token utente: Copilot ignora i commenti dei bot), DRY_RUN, STALE_HOURS,
#            MAX_STARTS (nuove sessioni per giro), MAX_ATTEMPTS.
# Esclusioni: label needs-human, no-auto-fix, question, wontfix, duplicate.
set -euo pipefail

REPO="${REPO:?REPO mancante}"
DRY_RUN="${DRY_RUN:-false}"
STALE_HOURS="${STALE_HOURS:-2}"
MAX_STARTS="${MAX_STARTS:-3}"
MAX_ATTEMPTS="${MAX_ATTEMPTS:-2}"
COPILOT_ASSIGNEE="copilot-swe-agent[bot]"
SKIP_LABELS='["needs-human","no-auto-fix","question","wontfix","duplicate"]'
TRUSTED='["OWNER","MEMBER","COLLABORATOR"]'
SUMMARY="${GITHUB_STEP_SUMMARY:-/dev/stdout}"

now=$(date -u +%s)
stale_secs=$((STALE_HOURS * 3600))
starts=0
rows=()

log() { echo "$*" >&2; }
row() { rows+=("| $1 | $2 | $3 |"); log "#$1 $2: $3"; }
age() { echo $(( now - $(date -u -d "$1" +%s) )); }

act() { # esegue una scrittura, oppure la descrive in dry run
  if [ "$DRY_RUN" = "true" ]; then log "  [dry-run] $*"; else "$@" >/dev/null; fi
}
comment() { # $1 numero, $2 file con il testo
  act gh api "repos/$REPO/issues/$1/comments" -F "body=@$2"
}
add_label() { act gh api "repos/$REPO/issues/$1/labels" -f "labels[]=$2"; }
assign_copilot() { act gh api -X POST "repos/$REPO/issues/$1/assignees" -f "assignees[]=$COPILOT_ASSIGNEE"; }
unassign_copilot() { act gh api -X DELETE "repos/$REPO/issues/$1/assignees" -f "assignees[]=$COPILOT_ASSIGNEE"; }

# ---------------------------------------------------------------- issue aperte
issues=$(gh api --paginate "repos/$REPO/issues?state=open&per_page=100&sort=created&direction=asc" \
  --jq ".[] | select(.pull_request | not)
        | select(.author_association as \$a | $TRUSTED | index(\$a))
        | select([.labels[].name] as \$l | $SKIP_LABELS | map(. as \$s | \$l | index(\$s)) | all(. == null))
        | .number")

for n in $issues; do
  timeline=$(gh api --paginate "repos/$REPO/issues/$n/timeline?per_page=100")
  labels=$(gh api "repos/$REPO/issues/$n" --jq '[.labels[].name]')
  attempts=$(jq '[.[] | select(test("^auto-fix-[0-9]+$"))] | length' <<<"$labels")

  # PR collegate (riferimenti incrociati da pull request)
  open_pr=$(jq -r '[.[] | select(.event == "cross-referenced") | .source.issue
                    | select(.pull_request != null and .state == "open") | .number] | first // empty' <<<"$timeline")
  merged_pr=$(jq -r '[.[] | select(.event == "cross-referenced") | .source.issue
                      | select(.pull_request.merged_at != null) | .number] | first // empty' <<<"$timeline")
  if [ -n "$open_pr" ]; then row "$n" "in lavorazione" "PR #$open_pr aperta"; continue; fi
  if [ -n "$merged_pr" ]; then row "$n" "da chiudere" "PR #$merged_pr già mergiata: chiudere l'issue a mano"; continue; fi

  assigned_at=$(jq -r '[.[] | select(.event == "assigned" and (.assignee.login | ascii_downcase | test("copilot")))
                         | .created_at] | last // empty' <<<"$timeline")
  unassigned_after=$(jq -r --arg t "${assigned_at:-1970-01-01T00:00:00Z}" \
    '[.[] | select(.event == "unassigned" and (.assignee.login | ascii_downcase | test("copilot"))
                  and .created_at > $t)] | length' <<<"$timeline")
  copilot_now=$([ -n "$assigned_at" ] && [ "$unassigned_after" = "0" ] && echo true || echo false)

  if [ "$copilot_now" = "true" ] && [ "$(age "$assigned_at")" -lt "$stale_secs" ]; then
    row "$n" "in lavorazione" "Copilot assegnato da meno di ${STALE_HOURS}h"; continue
  fi

  if [ "$attempts" -ge "$MAX_ATTEMPTS" ]; then
    add_label "$n" needs-human
    printf '%s\n' "Lo sweep automatico ha già fatto $attempts tentativi con Copilot senza una PR. Serve uno sviluppatore." > body.md
    comment "$n" body.md
    row "$n" "a una persona" "$attempts tentativi senza PR: label needs-human"
    continue
  fi

  if [ "$starts" -ge "$MAX_STARTS" ]; then row "$n" "in coda" "limite di $MAX_STARTS nuove sessioni per giro"; continue; fi

  next=$((attempts + 1))
  if [ "$copilot_now" = "true" ]; then
    unassign_copilot "$n"
    reason="la sessione di Copilot non ha prodotto una PR in ${STALE_HOURS}h"
  else
    reason="nessuno ci sta lavorando"
  fi
  assign_copilot "$n"
  add_label "$n" "auto-fix-$next"
  printf '%s\n' "Sweep automatico: $reason. Copilot riassegnato (tentativo $next di $MAX_ATTEMPTS)." > body.md
  comment "$n" body.md
  starts=$((starts + 1))
  row "$n" "avviato Copilot" "tentativo $next: $reason"
done

# ---------------------------------------------------------------- PR di Copilot bloccate
prs=$(gh api "repos/$REPO/pulls?state=open&per_page=100" \
  --jq '.[] | select((.head.ref | startswith("copilot/")) or (.user.login | ascii_downcase | test("copilot"))) | .number')

for p in $prs; do
  pr=$(gh api "repos/$REPO/pulls/$p")
  branch=$(jq -r .head.ref <<<"$pr")
  sha=$(jq -r .head.sha <<<"$pr")
  run=$(gh api "repos/$REPO/actions/workflows/ci.yml/runs?branch=$branch&head_sha=$sha&per_page=1" --jq '.workflow_runs[0] // empty')
  if [ -z "$run" ]; then row "$p" "PR senza CI" "nessun run di ci sull'ultimo commit"; continue; fi
  status=$(jq -r .status <<<"$run"); conclusion=$(jq -r '.conclusion // ""' <<<"$run")
  run_id=$(jq -r .id <<<"$run"); updated=$(jq -r .updated_at <<<"$run")

  if [ "$conclusion" = "action_required" ] || [ "$status" = "waiting" ]; then
    row "$p" "PR da approvare" "la CI aspetta un clic su Approve and run"; continue
  fi
  if [ "$conclusion" != "failure" ]; then row "$p" "PR ok" "CI: ${conclusion:-$status}"; continue; fi
  if [ "$(age "$updated")" -lt "$stale_secs" ]; then row "$p" "PR in correzione" "CI fallita da meno di ${STALE_HOURS}h"; continue; fi

  fixes=$(gh api --paginate "repos/$REPO/issues/$p/comments?per_page=100" --jq '.[] | select(.body | startswith("@copilot [auto-fix]")) | .id' | wc -l)
  if [ "$fixes" -ge "$MAX_ATTEMPTS" ]; then
    handed=$(gh api --paginate "repos/$REPO/issues/$p/comments?per_page=100" --jq '.[] | select(.body | startswith("Due tentativi automatici falliti")) | .id' | wc -l)
    if [ "$handed" = "0" ]; then
      printf '%s\n' "Due tentativi automatici falliti: serve uno sviluppatore." > body.md
      comment "$p" body.md; add_label "$p" needs-human
    fi
    row "$p" "PR a una persona" "$fixes tentativi di correzione"; continue
  fi
  if [ "$starts" -ge "$MAX_STARTS" ]; then row "$p" "PR in coda" "limite di $MAX_STARTS per giro"; continue; fi

  gh run view "$run_id" -R "$REPO" --log-failed 2>/dev/null | tail -n 80 > failed.log || true
  {
    echo "@copilot [auto-fix] La CI è fallita e la PR è ferma da più di ${STALE_HOURS}h. Correggi su questa stessa PR seguendo .github/copilot-instructions.md. Estratto del log:"
    echo '```'; cat failed.log; echo '```'
  } > body.md
  comment "$p" body.md
  starts=$((starts + 1))
  row "$p" "PR: chiesta correzione" "tentativo $((fixes + 1)) di $MAX_ATTEMPTS"
done

{
  echo "## Copilot sweep $( [ "$DRY_RUN" = "true" ] && echo '(dry run)')"
  echo
  echo "| # | Stato | Dettaglio |"
  echo "| --- | --- | --- |"
  printf '%s\n' "${rows[@]:-| - | niente da fare | - |}"
} >> "$SUMMARY"

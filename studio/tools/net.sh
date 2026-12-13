#!/usr/bin/env bash
# Run ONE GitHub network command the way a person would: one request at a time, a few seconds
# between requests, and exponential backoff when GitHub answers with a rate limit.
#
#   tools/net.sh git fetch origin <branch>
#   tools/net.sh gh run watch <run-id> --exit-status --interval 20
#
# Only `git` and `gh` are accepted. Every GitHub call in this repository goes through this wrapper;
# never run git fetch/pull/push or gh in parallel, and never in a tight loop.
#
# Environment:
#   NET_MIN_GAP    seconds between two requests (default 6)
#   NET_MAX_TRIES  attempts before giving up (default 5)
#   NET_BACKOFF    first wait after a rate limit, doubled each time (default 45)
#   NET_STATE_DIR  directory for the timestamp and the log (default $TMPDIR or /tmp)
set -u

if [ "$#" -lt 2 ]; then
  echo "usage: net.sh <git|gh> [args...]" >&2
  exit 2
fi
case "$1" in
  git | gh) ;;
  *)
    echo "net.sh: only git and gh are allowed (got '$1')" >&2
    exit 2
    ;;
esac

STATE_DIR="${NET_STATE_DIR:-${TMPDIR:-/tmp}}"
STATE="$STATE_DIR/js28-net.state"
LOG="$STATE_DIR/js28-net.log"
MIN_GAP="${NET_MIN_GAP:-6}"
MAX_TRIES="${NET_MAX_TRIES:-5}"
BACKOFF="${NET_BACKOFF:-45}"

mkdir -p "$STATE_DIR"
now=$(date +%s)
last=$(cat "$STATE" 2>/dev/null || echo 0)
case "$last" in
  '' | *[!0-9]*) last=0 ;;
esac
wait=$((last + MIN_GAP - now))
if [ "$wait" -gt 0 ]; then
  sleep "$wait"
fi

try=1
while [ "$try" -le "$MAX_TRIES" ]; do
  printf '%s try %s: %s\n' "$(date -u +%FT%TZ)" "$try" "$*" >>"$LOG"
  out=$("$@" 2>&1)
  rc=$?
  printf '%s\n' "$out"
  date +%s >"$STATE"
  if [ "$rc" -eq 0 ]; then
    exit 0
  fi
  if printf '%s' "$out" | grep -qiE 'rate limit|secondary rate|abuse detection|HTTP 403|HTTP 429|403 Forbidden|429 Too Many|submitted too quickly|exceeded'; then
    if [ "$try" -ge "$MAX_TRIES" ]; then
      echo "net.sh: still rate limited after $MAX_TRIES tries; stop and wait before the next request" >&2
      exit "$rc"
    fi
    pause=$((BACKOFF * (1 << (try - 1))))
    echo "net.sh: rate limited, waiting ${pause}s before try $((try + 1))" >&2
    sleep "$pause"
    try=$((try + 1))
    continue
  fi
  exit "$rc"
done

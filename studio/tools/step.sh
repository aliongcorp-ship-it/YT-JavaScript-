#!/usr/bin/env bash
# Run one production step inside the studio workflow.
#
#   bash studio/tools/step.sh "<step name>" <command> [args...]
#
# The full output goes to the Actions log and to /tmp/studio_logs/<name>.log. When the command fails,
# its last 1800 characters become a workflow annotation: the Actions log cannot be downloaded from
# the chat agent's sandbox, so the annotation is the only place that carries the reason.
set -uo pipefail
name="$1"
shift
mkdir -p /tmp/studio_logs
log="/tmp/studio_logs/$(printf '%s' "$name" | tr -c 'A-Za-z0-9._-' '_').log"
"$@" 2>&1 | tee "$log"
rc=${PIPESTATUS[0]}
if [ "$rc" -ne 0 ]; then
  echo "::error title=${name} failed (exit ${rc})::$(tr '\r' '\n' < "$log" | grep -a -v '%|' | tail -c 1800 | iconv -c -f UTF-8 -t UTF-8 | tr '\n' '|')"
fi
exit "$rc"

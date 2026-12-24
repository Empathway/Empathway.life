#!/bin/sh
# Runs db/test.sql in a throwaway Postgres 16 container with no network, then
# removes it. Uses the image only if it is already here: nothing is downloaded.
set -eu
here=$(cd "$(dirname "$0")" && pwd)
name="waitlist-test-$$"
docker run -d --rm --pull=never --network none --name "$name" -e POSTGRES_HOST_AUTH_METHOD=trust -v "$here:/db:ro" postgres:16 >/dev/null
trap 'docker stop "$name" >/dev/null' EXIT
# The server restarts once while setting up, so wait for it over TCP.
i=0
until docker exec "$name" pg_isready -q -h 127.0.0.1 -U postgres; do
  i=$((i + 1))
  [ "$i" -lt 60 ] || { echo 'Postgres did not start' >&2; exit 1; }
  sleep 1
done
docker exec "$name" psql -q -X -h 127.0.0.1 -U postgres -f /db/test.sql
echo 'db/test.sql passed'

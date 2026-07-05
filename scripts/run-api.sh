#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/../backend/TrackX.Api"
dotnet restore --ignore-failed-sources
dotnet run

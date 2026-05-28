$ErrorActionPreference = 'Stop'

node .\scripts\configure_supabase_auth.js
if ($LASTEXITCODE -ne 0) {
  exit $LASTEXITCODE
}

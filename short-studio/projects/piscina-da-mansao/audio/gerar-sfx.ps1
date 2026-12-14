$ErrorActionPreference = "Stop"

$audioDir     = "C:\Animated\short-studio\projects\piscina-da-mansao\audio"
$envFile      = "C:\Animated\short-studio\.env"
$settingsFile = "C:\Users\Vitale\.gemini\settings.json"

# Carrega ELEVENLABS_API_KEY do ambiente, do settings.json (.gemini) ou do .env
$apiKey = $env:ELEVENLABS_API_KEY

if ([string]::IsNullOrWhiteSpace($apiKey) -and (Test-Path $settingsFile)) {
    $rawJson = Get-Content $settingsFile -Raw
    if ($rawJson -match '"(?:ELEVENLABS_API_KEY|XI_API_KEY)"\s*:\s*"([^"]+)"') {
        $apiKey = $Matches[1].Trim()
    }
    elseif ($rawJson -match '"[^"]*eleven[^"]*key[^"]*"\s*:\s*"([^"]+)"') {
        $apiKey = $Matches[1].Trim()
    }
}

if ([string]::IsNullOrWhiteSpace($apiKey) -and (Test-Path $envFile)) {
    foreach ($line in Get-Content $envFile) {
        if ($line -match '^\s*(?:ELEVENLABS_API_KEY|XI_API_KEY)\s*=\s*(.+)\s*$') {
            $apiKey = $Matches[1].Trim().Trim('"').Trim("'")
            break
        }
    }
}

if ([string]::IsNullOrWhiteSpace($apiKey)) {
    Write-Error "Chave da ElevenLabs nao encontrada em `$env:ELEVENLABS_API_KEY, $settingsFile ou $envFile"
    exit 1
}

$endpoint = "https://api.elevenlabs.io/v1/sound-generation?output_format=mp3_44100_128"
$headers = @{
    "xi-api-key"   = $apiKey
    "Content-Type" = "application/json"
}

$sfxList = @(
    @{
        file      = "sfx_pool_hand_dip.mp3"
        duration  = 2.2
        influence = 0.55
        text      = "A hand gently dipping into still swimming pool water, soft splash and subtle water ripples, realistic close foley, quiet outdoor mansion courtyard, no music"
    },
    @{
        file      = "sfx_gate_latch_creak.mp3"
        duration  = 1.8
        influence = 0.55
        text      = "Heavy wrought iron mansion gate metallic latch clicking open followed by a short eerie iron hinge creak, quiet street ambience, realistic foley, no music"
    },
    @{
        file      = "sfx_pocket_water_drops.mp3"
        duration  = 1.5
        influence = 0.60
        text      = "Three distinct crisp water drops falling from wet fabric onto dry concrete sidewalk in dead silence, close-up foley, no background noise"
    },
    @{
        file      = "sfx_vertigo_tinnitus.mp3"
        duration  = 4.5
        influence = 0.50
        text      = "Subtle eerie high-pitched ear ringing tinnitus tone blending with muffled low underwater pressure dizziness swoon, psychological thriller sound design, no music, no voices"
    },
    @{
        file      = "sfx_tree_collapse_thud.mp3"
        duration  = 2.0
        influence = 0.55
        text      = "Dull heavy thud of a person collapsing weakly against a rough tree trunk and sliding onto dry leaves on a sidewalk, realistic foley, no voices, no music"
    },
    @{
        file      = "sfx_kids_footsteps.mp3"
        duration  = 4.5
        influence = 0.60
        text      = "Two small children taking slow light soft footsteps approaching steadily on quiet concrete sidewalk with faint dry leaves, eerie silent atmosphere, no voices, no music"
    },
    @{
        file      = "sfx_wake_heart_rush.mp3"
        duration  = 4.5
        influence = 0.55
        text      = "Sharp sudden breathless waking gasp in a silent dark bedroom followed by fast pounding anxious heartbeat rushing steadily, close-up horror foley, no speech, no music"
    },
    @{
        file      = "sfx_freeze_subdrop.mp3"
        duration  = 2.5
        influence = 0.60
        text      = "Cold dry cinematic sub-bass drop impact with dark icy low metallic resonance, sudden psychological shock hit, clean ending, no percussion, no brass"
    }
)

foreach ($item in $sfxList) {
    $outPath = Join-Path $audioDir $item.file
    if (Test-Path $outPath) {
        Write-Host "[PULAR] $($item.file) ja existe." -ForegroundColor Yellow
        continue
    }

    Write-Host "[GERANDO] $($item.file) ($($item.duration)s)..." -ForegroundColor Cyan

    $payloadObj = @{
        text             = $item.text
        duration_seconds = $item.duration
        prompt_influence = $item.influence
        model_id         = "eleven_text_to_sound_v3"
    }
    $jsonBytes = [System.Text.Encoding]::UTF8.GetBytes(($payloadObj | ConvertTo-Json -Depth 3))

    Invoke-WebRequest -Uri $endpoint -Method Post -Headers $headers -Body $jsonBytes -OutFile $outPath
    Write-Host "[OK] Salvo em $outPath" -ForegroundColor Green
}

Write-Host "`nConcluido! Todos os 8 SFX foram processados." -ForegroundColor Green
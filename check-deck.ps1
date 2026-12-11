param(
    [Parameter(Mandatory=$true)]
    [string]$DeckDir
)

$ErrorActionPreference = "Stop"

$listPath = Join-Path $DeckDir "list.txt"
$mainPath = Join-Path $DeckDir "main.md"
$deckPath = Join-Path $DeckDir "deck.md"

if (-not (Test-Path $listPath)) {
    Write-Error "list.txt not found in $DeckDir"
}

# Choose main.md if it exists, otherwise fall back to deck.md
$mdPath = $null
if (Test-Path $mainPath) { $mdPath = $mainPath }
elseif (Test-Path $deckPath) { $mdPath = $deckPath }
else { Write-Error "Neither main.md nor deck.md found in $DeckDir" }

# Normalize a card name: strip " // Adventure" suffix, trim whitespace
function Normalize-Name($name) {
    if ($name -match '^(.+?)\s*//\s*') {
        return $matches[1].Trim()
    }
    return $name.Trim()
}

# --- Parse list.txt: "1 Card Name" -> card name ---
$listCards = @{}
Get-Content $listPath | ForEach-Object {
    $line = $_.Trim()
    if ($line -eq "") { return }
    if ($line -match '^\d+\s+(.+)$') {
        $name = Normalize-Name($matches[1])
        $listCards[$name] = $true
    }
}

# --- Parse markdown ---
$mdCards = @{}

# ### headers (card entries)
Get-Content $mdPath | ForEach-Object {
    if ($_ -match '^###\s+(.+)$') {
        $name = Normalize-Name($matches[1])
        $mdCards[$name] = $true
    }
}

# Basics bullets: "- **Forest** x8 - Basic Land - {T}: Add {G}."
# Skip field labels like "- **Type:** ..." (they end with colon inside bold)
Get-Content $mdPath | ForEach-Object {
    if ($_ -match '^\s*-\s*\*\*(.+?)\*\*') {
        $name = Normalize-Name($matches[1])
        if (-not $name.EndsWith(':')) {
            $mdCards[$name] = $true
        }
    }
}

# --- Compare ---
$missing = New-Object System.Collections.Generic.List[string]
$extras  = New-Object System.Collections.Generic.List[string]

foreach ($name in $listCards.Keys) {
    if (-not $mdCards.ContainsKey($name)) {
        $missing.Add($name)
    }
}

foreach ($name in $mdCards.Keys) {
    if (-not $listCards.ContainsKey($name)) {
        $extras.Add($name)
    }
}

# --- Report ---
Write-Output "Deck: $DeckDir"
Write-Output "Markdown file: $(Split-Path $mdPath -Leaf)"
Write-Output "list.txt entries: $($listCards.Count)"
Write-Output "Markdown entries: $($mdCards.Count)"
Write-Output ""

if ($missing.Count -eq 0) {
    Write-Output "MISSING: none - every card in list.txt is in the markdown file."
} else {
    Write-Output "MISSING ($($missing.Count)) - in list.txt but NOT in markdown:"
    $missing | Sort-Object | ForEach-Object { Write-Output "  - $_" }
    Write-Output ""
}

if ($extras.Count -eq 0) {
    Write-Output "EXTRAS: none - every card in markdown is in list.txt."
} else {
    Write-Output "EXTRAS ($($extras.Count)) - in markdown but NOT in list.txt:"
    $extras | Sort-Object | ForEach-Object { Write-Output "  - $_" }
    Write-Output ""
}

if (($missing.Count -eq 0) -and ($extras.Count -eq 0)) {
    Write-Output "RESULT: All cards match."
    exit 0
} else {
    Write-Output "RESULT: Mismatch found."
    exit 1
}

# PowerShell script to update imports from legacy @/* to @core/* structure

$projectRoot = "E:\Dev\eservice_external\src"

# Define the import patterns to replace (order matters for some replacements)
$replacements = @(
    # Services
    @{Pattern = "from '@/services/"; Replacement = "from '@core/services/"}
    
    # HTTP Interceptors
    @{Pattern = "from '@/http-interceptors/"; Replacement = "from '@core/interceptors/http-interceptors/"}
    
    # Model Interceptors
    @{Pattern = "from '@/model-interceptors/"; Replacement = "from '@core/interceptors/model-interceptors/"}
    
    # Guards
    @{Pattern = "from '@/guards/"; Replacement = "from '@core/guards/"}
    
    # Resolvers
    @{Pattern = "from '@/resolvers/"; Replacement = "from '@core/resolvers/"}
    
    # Constants
    @{Pattern = "from '@/constants/"; Replacement = "from '@core/constants/"}
    
    # Enums
    @{Pattern = "from '@/enums/"; Replacement = "from '@core/enums/"}
    
    # Utils
    @{Pattern = "from '@/utils/"; Replacement = "from '@core/utils/"}
    
    # Configs
    @{Pattern = "from '@/configs/"; Replacement = "from '@core/config/"}
    
    # Abstracts
    @{Pattern = "from '@/abstracts/"; Replacement = "from '@core/abstracts/"}
    
    # Animations
    @{Pattern = "from '@/animations/"; Replacement = "from '@core/animations/"}
    
    # Contracts
    @{Pattern = "from '@/contracts/"; Replacement = "from '@core/contracts/"}
    
    # Control Value Accessors
    @{Pattern = "from '@/control-value-accessors/"; Replacement = "from '@core/control-value-accessors/"}
    
    # HTTP Contexts
    @{Pattern = "from '@/http-contexts/"; Replacement = "from '@core/http-contexts/"}
    
    # Mixins
    @{Pattern = "from '@/mixins/"; Replacement = "from '@core/mixins/"}
    
    # Routes
    @{Pattern = "from '@/routes/"; Replacement = "from '@core/routes/"}
    
    # Types
    @{Pattern = "from '@/types/"; Replacement = "from '@core/types/"}
    
    # Inits
    @{Pattern = "from '@/inits/"; Replacement = "from '@core/inits/"}
    
    # Pipes (to @shared)
    @{Pattern = "from '@/pipes/"; Replacement = "from '@shared/pipes/"}
    
    # Validators (to @shared)
    @{Pattern = "from '@/validators/"; Replacement = "from '@shared/validators/"}
    
    # Models (to @shared) - this might need special handling
    @{Pattern = "from '@/models/"; Replacement = "from '@shared/models/"}
    
    # Components (to @shared)
    @{Pattern = "from '@/components/"; Replacement = "from '@shared/components/"}
    
    # Features
    @{Pattern = "from '@/features/"; Replacement = "from '@features/"}
)

# Get all TypeScript files
$files = Get-ChildItem -Path $projectRoot -Include *.ts -Recurse -File

$totalFiles = $files.Count
$modifiedFiles = 0
$totalReplacements = 0

Write-Host "Found $totalFiles TypeScript files to process..."
Write-Host ""

foreach ($file in $files) {
    $content = Get-Content -Path $file.FullName -Raw -Encoding UTF8
    $originalContent = $content
    $fileReplacements = 0
    
    foreach ($replacement in $replacements) {
        $pattern = [regex]::Escape($replacement.Pattern)
        $matches = [regex]::Matches($content, $pattern)
        
        if ($matches.Count -gt 0) {
            $content = $content.Replace($replacement.Pattern, $replacement.Replacement)
            $fileReplacements += $matches.Count
        }
    }
    
    if ($content -ne $originalContent) {
        Set-Content -Path $file.FullName -Value $content -Encoding UTF8 -NoNewline
        $modifiedFiles++
        $totalReplacements += $fileReplacements
        Write-Host "[OK] Modified: $($file.FullName) ($fileReplacements replacements)"
    }
}

Write-Host ""
Write-Host "==============================================="
Write-Host "Import Update Complete!"
Write-Host "==============================================="
Write-Host "Total files scanned: $totalFiles"
Write-Host "Files modified: $modifiedFiles"
Write-Host "Total replacements: $totalReplacements"
Write-Host ""

<#
.SYNOPSIS
  Envia os payloads definidos em docs/testing/test-payloads.json para o webhook de leads.

.DESCRIPTION
  Este script é opcional e facilita o envio de todos os testes de carga via webhook.
  Ele não altera a aplicação nem impacta o runtime.

.PARAMETER BaseUrl
  Endpoint do webhook. Padrão: http://localhost:3000/api/webhooks/leads

.PARAMETER Secret
  Se definido, adiciona o cabeçalho `x-solarflow-webhook-secret`.

.EXAMPLE
  .\\scripts\\testing\\solo-test-payloads.ps1

.EXAMPLE
  .\\scripts\\testing\\solo-test-payloads.ps1 -BaseUrl "http://localhost:3000/api/webhooks/leads" -Secret "test-secret"
#>

param(
    [string]$BaseUrl = "http://localhost:3000/api/webhooks/leads",
    [string]$Secret = $null
)

$payloadFile = "docs/testing/test-payloads.json"
if (-not (Test-Path $payloadFile)) {
    Write-Error "Arquivo de payload não encontrado: $payloadFile"
    return
}

$entries = Get-Content $payloadFile -Raw | ConvertFrom-Json

foreach ($entry in $entries) {
    Write-Host "---"
    Write-Host "Cenário: $($entry.scenario)" -ForegroundColor Cyan
    Write-Host "$($entry.description)`n"

    $body = $entry.payload | ConvertTo-Json -Depth 10

    $headers = @{
        "Content-Type" = "application/json"
    }

    if ($Secret) {
        $headers["x-solarflow-webhook-secret"] = $Secret
    }

    try {
        $response = Invoke-RestMethod -Uri $BaseUrl -Method Post -Headers $headers -Body $body
        Write-Host "Resposta: " -NoNewline
        $response | ConvertTo-Json -Depth 10 | Write-Host
    } catch {
        Write-Warning "Falha ao enviar payload: $($_.Exception.Message)"
        if ($_.Exception.Response) {
            $respText = $_.Exception.Response.GetResponseStream() | 
                %{ (New-Object System.IO.StreamReader($_)).ReadToEnd() }
            Write-Host "Resposta do servidor: $respText" -ForegroundColor Yellow
        }
    }
}

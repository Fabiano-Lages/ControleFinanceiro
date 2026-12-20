@echo off
chcp 65001 > nul
setlocal

set "ORIGEM=D:\Repositorio\ControleFinanceiro\dist"
set "DESTINO=D:\Aplicacoes\ControleFinanceiro"

echo ========================================================
echo  Iniciando Build e Publicacao - ControleFinanceiro
echo ========================================================

:: 1. Executa o build do Vite na pasta do projeto
cd /d "%ORIGEM%"
echo [1/3] Gerando build de producao (npm run build)...
call npm run build
if errorlevel 1 (
    echo [ERRO] Falha ao gerar o build. Publicacao abortada!
    pause
    exit /b 1
)

if not exist "%ORIGEM%" (
    echo [ERRO] Pasta dist nao encontrada em "%ORIGEM%".
    pause
    exit /b 1
)

if not exist "%DESTINO%" (
    echo Criando pasta de destino "%DESTINO%"...
    mkdir "%DESTINO%"
)

:: 2. Limpa arquivos e subpastas no destino, mantendo apenas o web.config
echo [2/3] Limpando destino (preservando web.config)...

for %%F in ("%DESTINO%\*") do (
    if /I not "%%~nxF"=="web.config" (
        del /F /Q "%%F"
    )
)

for /D %%D in ("%DESTINO%\*") do (
    rmdir /S /Q "%%D"
)

:: 3. Copia os arquivos novos da pasta dist para o destino (ignorando web.config se existir na dist)
echo [3/3] Copiando novos arquivos para "%DESTINO%"...
robocopy "%ORIGEM%" "%DESTINO%" /E /XF web.config /NFL /NDL /NJH /NJS /nc /ns /np

:: Robocopy retorna codigos 0 a 7 para sucesso; >= 8 indica erro
if %ERRORLEVEL% GEQ 8 (
    echo [ERRO] Falha ao copiar arquivos para o destino!
    pause
    exit /b 1
)

echo ========================================================
echo  Publicacao concluida com sucesso!
echo ========================================================
pause
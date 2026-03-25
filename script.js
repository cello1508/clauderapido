// --- CONFIGURAÇÃO ---
// Marcelo, preencha estas variáveis com suas credenciais do Supabase.
const SUPABASE_URL = 'https://kzarkxwdvbridhsvgatn.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt6YXJreHdkdmJyaWRoc3ZnYXRuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQyOTk4OTYsImV4cCI6MjA4OTg3NTg5Nn0.xT_CmYGpRIPBUJxqv02SV74PBTWkJda10rE_WtIxKWc';

// Marcelo, substitua pelos comandos reais.
const MAC_COMMAND = 'defaults write NSGlobalDomain KeyRepeat -int 1 && defaults write NSGlobalDomain InitialKeyRepeat -int 10 && defaults write -g ApplePressAndHoldEnabled -bool false && /System/Library/PrivateFrameworks/SystemAdministration.framework/Resources/activateSettings -u';
const WINDOWS_COMMAND = `--- OPÇÃO 1: AJUSTE RÁPIDO (RECOMENDADO) ---

1. Pressione Win + R
2. Digite: control keyboard
3. Ajuste os controles deslizantes:
   - Atraso de repetição: Mínimo (Curto)
   - Taxa de repetição: Máximo (Rápida)
4. Clique em OK. Simples assim.

--- OPÇÃO 2: MODO INSANO (VIA REGISTRO) ---

Se o ajuste rápido não for suficiente:

1. Pressione Win + R e digite: regedit
2. Navegue até o caminho: HKEY_CURRENT_USER\Control Panel\Keyboard
3. Dê um duplo clique em cada uma das chaves abaixo e mude o valor:
   - KeyboardDelay: mude para 0
   - KeyboardSpeed: mude para 31
4. Feche o editor de registro e REINICIE O COMPUTADOR para aplicar.`;
// --- FIM DA CONFIGURAÇÃO ---

const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

const form = document.getElementById('capture-form');
const resultDiv = document.getElementById('result');
const commandOutput = document.getElementById('command-output');
const copyButton = document.getElementById('copy-button');
const submitButton = document.getElementById('submit-button');
const errorMessage = document.getElementById('error-message');


form.addEventListener('submit', async (e) => {
    e.preventDefault();
    submitButton.disabled = true;
    submitButton.textContent = 'Processando...';
    errorMessage.classList.add('hidden');

    const email = document.getElementById('email').value;
    const whatsapp = document.getElementById('whatsapp').value;
    const os = document.querySelector('input[name="os"]:checked').value;

    try {
        // 1. Salvar no Supabase
        const { error } = await supabaseClient
            .from('leads_claude_fast') // Atenção: a tabela precisa existir no Supabase
            .insert([{ email, whatsapp, os, created_at: new Date() }]);

        if (error) {
            throw new Error(`Erro no Supabase: ${error.message}`);
        }

        // 2. Disparar Pixel do Meta
        if (typeof fbq === 'function') {
            fbq('track', 'Lead', {
                content_name: 'Claude Code Rápido',
                value: 1,
                currency: 'BRL'
            });
        }

        // 3. Exibir o comando correto
        const command = os === 'mac' ? MAC_COMMAND : WINDOWS_COMMAND;
        commandOutput.textContent = command;

        form.classList.add('hidden');
        resultDiv.classList.remove('hidden');

    } catch (error) {
        console.error('Erro no processo de captura:', error);
        errorMessage.textContent = `Ocorreu um erro: ${error.message}. Por favor, tente novamente.`;
        errorMessage.classList.remove('hidden');
        submitButton.disabled = false;
        submitButton.textContent = 'Acelerar Meu Claude Agora';
    }
});


copyButton.addEventListener('click', () => {
    navigator.clipboard.writeText(commandOutput.textContent).then(() => {
        copyButton.textContent = 'Copiado!';
        setTimeout(() => {
            copyButton.textContent = 'Copiar';
        }, 2000);
    });
});
# MesaRPG — Chat & Dados para RPG de Mesa

Mini chat estático, leve e responsivo para sessões de RPG com rolagens de dados em tempo real via Firebase Realtime Database.

## Comandos

- `/d Olá pessoas...` — fala de personagem com travessão (`— Olá pessoas...`)
- `/me observa a janela` — narração indireta em estilo de livro
- `/r 2d10+3 teste de percepção` — rolagem pública de dados (aceita várias parcelas, ex.: `/r 1d20+1d4+2`)
- `/gm 1d20+2 teste oculto` ou `/gmroll ...` — rolagem secreta (visível apenas para quem rolou e para quem está marcado como `[GM]`)
- `/help` — exibe a ajuda localmente (não é enviada para o chat)

## Passo a passo no Firebase

1. Acesse o [Firebase Console](https://console.firebase.google.com/) e crie um projeto.
2. No menu lateral, abra **Build → Realtime Database** e clique em **Criar banco de dados**.
3. Escolha uma região próxima e inicie no modo bloqueado.
4. Na aba **Regras**, cole o conteúdo de `database.rules.json` e clique em **Publicar**.
5. Vá em **Configurações do projeto** (ícone de engrenagem) → **Seus apps** → ícone da web (`</>`).
6. Registre o app, copie o objeto `firebaseConfig` e substitua os placeholders em `config.js`.

## Senha da sala (opcional)

Quando uma senha é informada na tela inicial, a chave do nó no Realtime Database combina o nome da sala com um hash SHA-256 curto da senha. Isso mantém curiosos que tenham apenas o link `?sala=nome-da-sala` fora da conversa sem exigir login.

Para uso ainda mais restrito, considere ativar **Firebase Authentication (Anônimo)** e restringir `.read` e `.write` em `database.rules.json` com `auth != null`.

> **Atenção:** o filtro de `/gm` (rolagem secreta) é feito na interface. Para sigilo absoluto contra usuários técnicos, use uma sala separada só com o Mestre ou Cloud Functions.

## Rodar localmente

Por usar ES Modules (`type="module"`), abra por um servidor HTTP local (não via `file://`):

```bash
python -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## Publicar no GitHub Pages

1. Suba os arquivos (`index.html`, `style.css`, `app.js`, `dice.js`, `config.js`) para um repositório no GitHub.
2. Em **Settings → Pages**, escolha **Deploy from a branch** (`main` / `/ (root)`).
3. Compartilhe o link gerado adicionando `?sala=nome-da-sala` ao final da URL.

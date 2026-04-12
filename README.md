# 🤖 J.A.R.V.I.S. — Assistente Pessoal de IA

> **Just A Rather Very Intelligent System**

Agente pessoal de Inteligência Artificial que opera localmente no seu desktop. O Jarvis recebe comandos exclusivamente pelo **Telegram**, processa-os através de um pipeline inteligente com suporte a múltiplos LLMs, e mantém memória persistente de conversas em SQLite.

---

## ✨ Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| 🧠 **Múltiplos LLMs** | Alternar entre Gemini, DeepSeek e OpenAI dinamicamente via configuração |
| 💬 **Interface Telegram** | Controle total pelo Telegram — sem interfaces web |
| 🔒 **Whitelist de Segurança** | Apenas IDs autorizados podem interagir com o bot |
| 💾 **Memória Persistente** | Histórico de conversas em SQLite com suporte a WAL |
| 📄 **Processamento de Documentos** | Suporte a PDF, Markdown e Excel (`.xlsx`/`.xls`) |
| 🎙️ **Transcrição de Áudio** | Transcrição automática via Whisper (OpenAI) local |
| 🧩 **Skills Hot-Reload** | Sistema modular de skills em Markdown carregadas em tempo real |
| 🔄 **ReAct Agent Loop** | Raciocínio em loop com suporte a ferramentas (tools) |

---

## 🏗️ Arquitetura

```
src/
├── config/          # Validação de variáveis de ambiente (Zod)
├── core/            # AgentController, AgentLoop, ToolRegistry
├── handlers/        # Telegram I/O e processamento de mídia
├── memory/          # SQLite (better-sqlite3) — conversas e mensagens
├── providers/       # Factory de LLMs (Gemini, DeepSeek, OpenAI)
├── skills/          # Loader e Router de skills dinâmicas
└── index.ts         # Bootstrap da aplicação
```

---

## 📋 Pré-requisitos

### Para rodar via Docker (recomendado)

- [Docker](https://docs.docker.com/get-docker/) ≥ 20.10
- [Docker Compose](https://docs.docker.com/compose/install/) ≥ 2.0
- Um **Bot Token** do Telegram (crie um via [@BotFather](https://t.me/BotFather))
- Pelo menos uma API key de LLM (Gemini, DeepSeek ou OpenAI)

### Para rodar localmente (sem Docker)

- [Node.js](https://nodejs.org/) ≥ 22.x
- [npm](https://www.npmjs.com/) ≥ 10.x
- [Python 3](https://www.python.org/) + [pip](https://pip.pypa.io/) (para Whisper)
- [FFmpeg](https://ffmpeg.org/) (para processamento de áudio)
- [OpenAI Whisper](https://github.com/openai/whisper) instalado globalmente
- Um **Bot Token** do Telegram
- Pelo menos uma API key de LLM

---

## 🚀 Início Rápido

### Opção 1 — Docker Compose (Recomendado)

#### 1. Clone o repositório

```bash
git clone https://github.com/jurandircln/jarvis-assistente-pessoal.git
cd jarvis-assistente-pessoal
```

#### 2. Configure as variáveis de ambiente

```bash
cp .env.example .env
```

Edite o arquivo `.env` com seus dados:

```env
BOT_TOKEN=SEU_TOKEN_DO_BOTFATHER
TELEGRAM_ALLOWED_USER_IDS=SEU_USER_ID_TELEGRAM
PRIMARY_PROVIDER=gemini
GEMINI_API_KEY=SUA_API_KEY_GEMINI
MAX_ITERATIONS=5
```

> **💡 Dica:** Para descobrir seu User ID do Telegram, envie uma mensagem para o [@userinfobot](https://t.me/userinfobot).

#### 3. Suba o container

```bash
docker compose up -d --build
```

#### 4. Acompanhe os logs

```bash
docker compose logs -f jarvis
```

Você verá algo como:

```
jarvis-agent  | Starting Jarvis Agent...
jarvis-agent  | [AgentController] Initialized with provider: gemini
jarvis-agent  | Jarvis Polling Started as @seu_bot...
```

#### 5. Teste no Telegram

Abra o Telegram, encontre seu bot e envie uma mensagem. O Jarvis responderá!

#### Comandos úteis do Docker

| Comando | Descrição |
|---|---|
| `docker compose up -d --build` | Iniciar (ou rebuild) |
| `docker compose down` | Parar |
| `docker compose logs -f` | Ver logs em tempo real |
| `docker compose restart` | Reiniciar |
| `docker compose ps` | Status do container |

---

### Opção 2 — Execução Local

#### 1. Clone o repositório

```bash
git clone https://github.com/jurandircln/jarvis-assistente-pessoal.git
cd jarvis-assistente-pessoal
```

#### 2. Instale as dependências do Node.js

```bash
npm install
```

#### 3. Instale o Whisper (para transcrição de áudio)

```bash
pip install openai-whisper
```

> **⚠️ Requisito:** FFmpeg deve estar instalado no sistema. No macOS: `brew install ffmpeg`

#### 4. Configure as variáveis de ambiente

```bash
cp .env.example .env
```

Edite o `.env` conforme descrito acima.

#### 5. Execute o agente

```bash
npm run dev
```

---

## ⚙️ Variáveis de Ambiente

| Variável | Obrigatória | Descrição |
|---|---|---|
| `BOT_TOKEN` | ✅ | Token do bot Telegram (via BotFather) |
| `TELEGRAM_ALLOWED_USER_IDS` | ✅ | IDs de usuários autorizados, separados por vírgula |
| `PRIMARY_PROVIDER` | ✅ | LLM primário: `gemini`, `deepseek` ou `openai` |
| `GEMINI_API_KEY` | Condicional | API key do Google Gemini |
| `DEEPSEEK_API_KEY` | Condicional | API key do DeepSeek |
| `OPENAI_API_KEY` | Condicional | API key da OpenAI |
| `MAX_ITERATIONS` | ❌ | Máximo de iterações do agent loop (padrão: `5`) |

> A API key correspondente ao `PRIMARY_PROVIDER` selecionado é obrigatória.

---

## 🧩 Skills

O Jarvis carrega skills dinamicamente da pasta `.agents/skills/`. Cada skill é um diretório contendo um arquivo `SKILL.md` com frontmatter YAML:

```yaml
---
name: nome-da-skill
description: Descrição do que a skill faz
---

Instruções detalhadas para o agente...
```

As skills são carregadas em tempo real — basta adicionar um novo diretório com o `SKILL.md` e o Jarvis detectará automaticamente na próxima mensagem.

---

## 📁 Estrutura de Dados

| Caminho | Descrição |
|---|---|
| `data/db.sqlite` | Banco de dados SQLite com conversas e mensagens |
| `tmp/` | Arquivos temporários (downloads do Telegram, transcrições) |
| `.agents/skills/` | Skills dinâmicas carregadas em runtime |

---

## 🛡️ Segurança

- **Autenticação:** Baseada no User ID do Telegram via whitelist em `.env`
- **Sem exposição de portas:** O bot usa polling — nenhuma porta é exposta
- **Dados locais:** Toda informação fica no seu dispositivo, sem nuvem

---

## 📝 Licença

ISC

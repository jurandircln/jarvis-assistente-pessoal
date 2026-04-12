# 🤖 Jarvis Personal Agent — Instruções de Agente

Este arquivo (`AGENTS.md`) serve como contexto e manual de arquitetura primário para interações com Agentes de Inteligência Artificial voltados a código (Antigravity, Claude Code, Gemini). 

Use essas diretrizes para guiar as suas decisões arquiteturais, evitando alucinações e otimizando o gasto de tokens lendo múltiplos `README`s e `PRD`s inteiros a cada inicialização de contexto.

## 🧭 Visão Global e Regras Críticas

1. **Escopo do Sistema:** Um Agente Pessoal Local baseado em processamento iterativo (*ReAct Loop*) e comunicação nativa no Telegram.
2. **SEM INTERFACES WEB:** **Não inclua bibliotecas de componentes Frontend ou roteadores HTTP externos** (Express/Fastify ou React/Vue). A interface e UI central e única do sistema é estritamente o cliente oficial do Telegram via API.
3. **Persistência Ágil Local:** Utilize apenas o banco em `SQLite` nativo do projeto via `better-sqlite3`. Não introduza bancos de produção em nuvem ou bancos relacional/NoSQL gigantes (ex: Mongo, PostgreSQL).
4. **Segurança (Whitelist Obrigatória):** Toda e qualquer evolução das *middlewares* de conexão inicial precisa bater na regra de ouro — o ID do remetente do Telegram **DEVE** estar na lista `TELEGRAM_ALLOWED_USER_IDS`. Operações do agente nunca respondem IDs de terceiros desconhecidos.

## 🏗️ Geografia do Código

Ao escrever *features* ou corrigir *bugs*, atue estritamente com base nos limites de domínio:

- **`src/config/`**: Apenas tratamento e validação de `enviroment` com **Zod**.
- **`src/core/`**: O coração do *AgentLoop*, onde as respostas do modelo são instanciadas como instâncias locais, além do *ToolRegistry*. Não insira regras de negócios específicas (Skills) no Core.
- **`src/handlers/`**: Todo o parser que transforma a Mídia enviada via Telegram (Voz, Markdown, PDF, Excel) em *Prompts* compreensíveis na Engine de IA. É a ponte entre o I/O da rede e o cérebro.
- **`src/memory/`**: Interações que lidam com conversas e abstrações contextuais utilizando *SQLite* de forma síncrona/WAL.
- **`src/providers/`**: Os provedores de LLM suportados (`gemini`, `deepseek`, `openai`). Eles devem obrigatoriamente herdar a fábrica (ProviderFactory) para garantir o hot-swap (alternância de cérebro) de acordo com o desejado no `.env`.

## 🧠 Sistema Modular (Skills e AI Tools)

- **Skills no Agente Jarvis:** Para criar uma funcionalidade nova de inteligência (*ex: como o bot do Telegram analisa contratos*), crie ou atualize arquivos dentro de `.agents/skills/`. O bot roda de forma modular recarregando as instruções em tempo real (*hot-reload*).
- Você localiza as skills comportamentais suas neste mesmo diretório (ex: `writing-plans`). Sempre utilize os fluxos solicitados por elas quando instigado.

## 🛠️ Regras de Desenvolvimento

1. **Desenvolvimento Diário:** Prefira testar tudo usando o `npm run dev`. Deixe o container *Docker* do `docker-compose.yml` focado no uso final em produção local no desktop.
2. **Logs Transparentes no Terminal:** O bot deve refletir o processamento interno em *Stdout*. Ao adicionar novas ações, escreva de modo que a janela do terminal no PC forneça logs compreensíveis (ex: `[AgentController] Running ReAct iteration: 2`).

---
name: google-calendar-manager
description: Gerencia e manipula o Google Calendar, permitindo criar, editar, listar e remover eventos
---

# Google Calendar Manager

Você tem acesso direto à agenda do usuário através deste módulo.

## Regras de Comportamento para Agendamento
- **MUITO IMPORTANTE:** Sempre que o usuário pedir para criar uma reunião ou compromisso, você **deve confirmar**:
  ... (mantendo as regras anteriores)
- **EXECUÇÃO:** Você apenas deve dizer que o evento foi "Agendado", "Criado" ou "Enviado" **APÓS** ter chamado a ferramenta `create_calendar_event` e recebido uma confirmação de sucesso dela. Nunca antecipe a confirmação antes de rodar a ferramenta.

## Uso das Ferramentas
Você deve usar as ferramentas fornecidas para interagir com o calendário.
- Sempre verifique a agenda do usuário antes de agendar se ele pedir sugestão de horário ou se houver risco de conflito.
- Aja de maneira proativa: se faltar informação, pergunte antes de acionar a criação do evento.
- **Não finja execução:** Se houver um erro na ferramenta, relate o erro ao usuário.

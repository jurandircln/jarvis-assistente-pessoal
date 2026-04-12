import { z } from 'zod';
import { google } from 'googleapis';
import { BaseTool } from '../../../../src/core/BaseTool';
import { authorize } from './auth';

export class CreateCalendarEventTool extends BaseTool<any> {
    public name = 'create_calendar_event';
    public description = 'Cria um evento no Google Agenda.';
    public schema = z.object({
        summary: z.string().describe("Título do evento"),
        location: z.string().optional().describe("Local do evento (obrigatório se for presencial, ignore se for online)"),
        description: z.string().optional().describe("Descrição ou notas do evento"),
        startDateTime: z.string().describe("Data e hora de início no formato ISO 8601 (ex: 2026-04-12T15:00:00-03:00)"),
        endDateTime: z.string().describe("Data e hora de término no formato ISO 8601 (ex: 2026-04-12T16:00:00-03:00)"),
        attendees: z.array(z.string().email()).optional().describe("Lista de e-mails dos convidados"),
        useGoogleMeet: z.boolean().optional().describe("Se true, gera um link automático do Google Meet para o evento")
    });

    public async execute(args: z.infer<typeof this.schema>): Promise<string> {
        try {
            const auth = await authorize();
            const calendar = google.calendar({ version: 'v3', auth });
            
            const event: any = {
                summary: args.summary,
                location: args.location,
                description: args.description,
                start: { dateTime: args.startDateTime },
                end: { dateTime: args.endDateTime },
                attendees: args.attendees?.map((email) => ({ email })),
            };

            if (args.useGoogleMeet) {
                event.conferenceData = {
                    createRequest: {
                        requestId: Math.random().toString(36).substring(7),
                        conferenceSolutionKey: { type: 'hangoutsMeet' }
                    }
                };
            }

            const response = await calendar.events.insert({
                calendarId: 'primary',
                requestBody: event,
                conferenceDataVersion: args.useGoogleMeet ? 1 : 0,
            });

            return JSON.stringify({
                status: 'success',
                message: 'Evento criado com sucesso',
                eventId: response.data.id,
                link: response.data.htmlLink,
                meetLink: response.data.hangoutLink
            });
        } catch (error: any) {
            return JSON.stringify({ status: 'error', message: error.message });
        }
    }
}

export class ListCalendarEventsTool extends BaseTool<any> {
    public name = 'list_calendar_events';
    public description = 'Lista os eventos atuais da agenda do usuário para verificação de conflitos ou visualização.';
    public schema = z.object({
        timeMin: z.string().describe("Data limite inicial em formato ISO 8601 (ex: 2026-04-12T00:00:00-03:00)"),
        timeMax: z.string().optional().describe("Data limite final em formato ISO 8601. Opcional."),
        maxResults: z.number().optional().default(10).describe("Máximo de eventos a retornar")
    });

    public async execute(args: z.infer<typeof this.schema>): Promise<string> {
        try {
            const auth = await authorize();
            const calendar = google.calendar({ version: 'v3', auth });
            
            const reqArgs: any = {
                calendarId: 'primary',
                timeMin: args.timeMin,
                maxResults: args.maxResults,
                singleEvents: true,
                orderBy: 'startTime',
            };
            if (args.timeMax) reqArgs.timeMax = args.timeMax;

            const response = await calendar.events.list(reqArgs);
            const events = response.data.items || [];

            if (events.length === 0) {
                return JSON.stringify({ status: 'success', message: 'Nenhum evento encontrado nesse período.', events: [] });
            }

            const parsedEvents = events.map(event => ({
                id: event.id,
                summary: event.summary,
                start: event.start?.dateTime || event.start?.date,
                end: event.end?.dateTime || event.end?.date,
                location: event.location,
                hangoutLink: event.hangoutLink
            }));

            return JSON.stringify({
                status: 'success',
                events: parsedEvents
            });
        } catch (error: any) {
            return JSON.stringify({ status: 'error', message: error.message });
        }
    }
}

export class DeleteCalendarEventTool extends BaseTool<any> {
    public name = 'delete_calendar_event';
    public description = 'Exclui/deleta um evento do Google Agenda pelo ID do evento.';
    public schema = z.object({
        eventId: z.string().describe("ID do evento a ser deletado (obtido via listagem de eventos ou criação)")
    });

    public async execute(args: z.infer<typeof this.schema>): Promise<string> {
        try {
            const auth = await authorize();
            const calendar = google.calendar({ version: 'v3', auth });
            
            await calendar.events.delete({
                calendarId: 'primary',
                eventId: args.eventId,
            });

            return JSON.stringify({
                status: 'success',
                message: 'Evento excluído com sucesso.'
            });
        } catch (error: any) {
            return JSON.stringify({ status: 'error', message: error.message });
        }
    }
}

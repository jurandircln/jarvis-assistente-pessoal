import { google } from 'googleapis';
import * as fs from 'fs';
import * as path from 'path';
import * as readline from 'readline';

const SCOPES = ['https://www.googleapis.com/auth/calendar'];
const SKILL_DIR = path.join(process.cwd(), '.agents', 'skills', 'google-calendar-manager');
const TOKEN_PATH = path.join(SKILL_DIR, 'token.json');
const CREDENTIALS_PATH = path.join(SKILL_DIR, 'credentials.json');

export async function authorize(): Promise<any> {
    if (!fs.existsSync(CREDENTIALS_PATH)) {
        throw new Error(`\n⚠️ Arquivo credentials.json não encontrado!\nPor favor, baixe-o no Google Cloud Console, renomeie para "credentials.json" e coloque na pasta:\n${SKILL_DIR}\n`);
    }
    
    const content = fs.readFileSync(CREDENTIALS_PATH, 'utf-8');
    const credentials = JSON.parse(content);
    
    // Suporta tanto credenciais de "App de Computador" quanto "App Web"
    const creds = credentials.installed || credentials.web;
    const { client_secret, client_id, redirect_uris } = creds;
    const oAuth2Client = new google.auth.OAuth2(
        client_id, 
        client_secret, 
        (redirect_uris && redirect_uris[0]) ? redirect_uris[0] : 'urn:ietf:wg:oauth:2.0:oob'
    );

    if (fs.existsSync(TOKEN_PATH)) {
        const token = fs.readFileSync(TOKEN_PATH, 'utf-8');
        oAuth2Client.setCredentials(JSON.parse(token));
        return oAuth2Client;
    }

    return getNewToken(oAuth2Client);
}

function getNewToken(oAuth2Client: any): Promise<any> {
    return new Promise((resolve, reject) => {
        const authUrl = oAuth2Client.generateAuthUrl({
            access_type: 'offline',
            scope: SCOPES,
        });
        console.log('\n=======================================');
        console.log('🔐 AUTORIZAÇÃO DO GOOGLE CALENDAR');
        console.log('=======================================\n');
        console.log('Acesse o seguinte link no seu navegador para autorizar o Jarvis:\n', authUrl);
        
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
        });
        
        console.log('\nApós autorizar e receber o código/token, copie e cole aqui.');
        rl.question('Digite o código: ', (code) => {
            rl.close();
            oAuth2Client.getToken(code, (err: any, token: any) => {
                if (err) {
                    console.error('Erro ao recuperar token de acesso', err);
                    return reject(err);
                }
                oAuth2Client.setCredentials(token);
                fs.writeFileSync(TOKEN_PATH, JSON.stringify(token));
                console.log('✅ Token armazenado com sucesso em', TOKEN_PATH);
                resolve(oAuth2Client);
            });
        });
    });
}

// Se o script for rodado diretamente no terminal
import { fileURLToPath } from 'url';

const isMain = process.argv[1]?.endsWith('auth.ts');
if (isMain) {
    authorize().then(() => {
        console.log('\n✔️ Autenticação concluída! O Jarvis já pode manipular o calendário.');
    }).catch(console.error);
}

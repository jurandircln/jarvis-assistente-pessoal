import fs from 'fs/promises';
import { createReadStream } from 'fs';
import path from 'path';
import { Context } from 'grammy';
import { env } from '../config/env';
import { PDFParse } from 'pdf-parse';
import * as xlsx from 'xlsx';
import { exec } from 'child_process';
import util from 'util';

const execAsync = util.promisify(exec);

export class MediaHandler {
    private static readonly TMP_DIR = path.resolve(process.cwd(), 'tmp');

    private static async ensureTmpDir() {
        try {
            await fs.mkdir(this.TMP_DIR, { recursive: true });
        } catch (err) {
            // ignore if exists
        }
    }

    private static async downloadFile(ctx: Context, fileId: string): Promise<string> {
        await this.ensureTmpDir();
        const fileInfo = await ctx.api.getFile(fileId);
        
        if (!fileInfo || !fileInfo.file_path) {
            throw new Error("Unable to get file path from Telegram.");
        }

        const url = `https://api.telegram.org/file/bot${env.BOT_TOKEN}/${fileInfo.file_path}`;
        const ext = path.extname(fileInfo.file_path) || '';
        const localPath = path.join(this.TMP_DIR, `${fileId}${ext}`);

        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch file: ${response.statusText}`);
        }
        
        const arrayBuffer = await response.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        await fs.writeFile(localPath, buffer);

        return localPath;
    }

    public static async handleDocument(ctx: Context): Promise<string | null> {
        const doc = ctx.message?.document;
        if (!doc) return null;

        const mime = doc.mime_type || '';
        const name = doc.file_name || '';
        
        const isPdf = mime === 'application/pdf' || name.endsWith('.pdf');
        const isMd = name.endsWith('.md');
        const isExcel = mime === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' || name.endsWith('.xlsx') || name.endsWith('.xls');

        if (!isPdf && !isMd && !isExcel) {
            await ctx.reply("⚠️ No momento, só consigo processar texto estruturado (.md), áudio, PDF e planilhas (Excel).");
            return null;
        }

        let localPath = '';
        try {
            localPath = await this.downloadFile(ctx, doc.file_id);
            
            if (isMd) {
                const content = await fs.readFile(localPath, 'utf-8');
                return content;
            }

            if (isPdf) {
                const dataBuffer = await fs.readFile(localPath);
                const parser = new PDFParse({ data: dataBuffer });
                const result = await parser.getText();
                await parser.destroy();
                return result.text;
            }

            if (isExcel) {
                const workbook = xlsx.readFile(localPath);
                let text = '';
                for (const sheetName of workbook.SheetNames) {
                    text += `\n--- Sheet: ${sheetName} ---\n`;
                    const sheet = workbook.Sheets[sheetName];
                    text += xlsx.utils.sheet_to_csv(sheet);
                }
                return text;
            }
        } catch (err: any) {
            throw new Error(`Falha ao ler o documento: ${err.message}`);
        } finally {
            if (localPath) {
                await fs.unlink(localPath).catch(() => {});
            }
        }

        return null;
    }

    public static async handleAudio(ctx: Context): Promise<{ text: string, requires_audio_reply: boolean } | null> {
        let fileId = '';
        if (ctx.message?.voice) {
            fileId = ctx.message.voice.file_id;
        } else if (ctx.message?.audio) {
            fileId = ctx.message.audio.file_id;
        } else {
            return null;
        }

        let localPath = '';
        try {
            localPath = await this.downloadFile(ctx, fileId);
            
            // Execute the local whisper CLI
            // Format output to txt, output dir to tmp so it generates ${fileId}.txt
            // Whisper output dir and name logic: outputs the file base name without the original path
            // to the output dir. 
            const ext = path.extname(localPath);
            const baseName = path.basename(localPath, ext);
            
            const command = `PATH=$PATH:$HOME/.local/bin whisper "${localPath}" --language pt --model base --output_dir "${this.TMP_DIR}" --output_format txt`;
            await execAsync(command);
            
            const resultFile = path.join(this.TMP_DIR, `${baseName}.txt`);
            const transcript = await fs.readFile(resultFile, 'utf-8');
            
            // Also cleanup the text file
            await fs.unlink(resultFile).catch(() => {});
            
            const isVoiceNote = !!ctx.message?.voice;

            return {
                text: transcript.trim(),
                requires_audio_reply: isVoiceNote
            };

        } catch (err: any) {
            console.error('[MediaHandler] Audio Error:', err);
            throw new Error(`Falha ao processar o áudio: arquivo grande demais ou falha no serviço.`);
        } finally {
            if (localPath) {
                await fs.unlink(localPath).catch(() => {});
            }
        }
    }
}

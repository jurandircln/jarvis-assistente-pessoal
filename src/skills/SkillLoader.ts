import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';
import { SkillSummary } from '../types';

export class SkillLoader {
    private baseDir = path.resolve(process.cwd(), '.agents', 'skills');

    public loadActiveSkills(): SkillSummary[] {
        if (!fs.existsSync(this.baseDir)) {
            return [];
        }

        const skills: SkillSummary[] = [];
        const entries = fs.readdirSync(this.baseDir, { withFileTypes: true });

        for (const entry of entries) {
            if (entry.isDirectory()) {
                const mdPath = path.join(this.baseDir, entry.name, 'SKILL.md');
                if (fs.existsSync(mdPath)) {
                    const content = fs.readFileSync(mdPath, 'utf-8');
                    const yamlMatch = content.match(/^---\n([\s\S]*?)\n---/);
                    if (yamlMatch) {
                        try {
                            const meta = yaml.load(yamlMatch[1]) as any;
                            if (meta && meta.name) {
                                skills.push({
                                    name: meta.name,
                                    description: meta.description || '',
                                    path: mdPath
                                });
                            }
                        } catch (e) {
                            console.error(`Error parsing YAML in ${mdPath}`, e);
                        }
                    }
                }
            }
        }

        const map = new Map<string, SkillSummary>();
        skills.forEach(s => map.set(s.name, s));
        return Array.from(map.values());
    }

    public getSkillContent(skillPath: string): string | null {
        if (fs.existsSync(skillPath)) {
            return fs.readFileSync(skillPath, 'utf-8');
        }
        return null;
    }
}

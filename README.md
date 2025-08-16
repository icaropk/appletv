# Área de Membros — estilo Apple TV (Next.js + Prisma + Tailwind)

Plataforma completa com:
- Aluno: login, dashboard com carrosséis, página do curso, player de aula (Panda Video), progresso, perfil com pontos/badges.
- Admin: CRUD de cursos/módulos/aulas, liberação de acesso por aluno, seed com dados demo.
- Gamificação: pontos ao concluir aula e primeiro badge automático.

## Setup rápido

```bash
pnpm i  # ou npm i / yarn
cp .env.example .env
npx prisma migrate dev --name init
pnpm seed  # cria admin e aluno demo + 1 curso
pnpm dev
```

- **Login Aluno**: `aluno@demo.com` / `aluno123`
- **Login Admin**: `admin@demo.com` / `admin123`

## Notas
- Banco padrão SQLite (arquivo em `prisma/dev.db`). Troque por Postgres alterando `datasource db` e `DATABASE_URL`.
- Substitua `pandaUrl` das aulas pelo embed do **Panda Video**.
- Pontos e badges estão simples e fáceis de expandir.
- Layout dark responsivo com inspiração Apple TV (hero + rails horizontais).

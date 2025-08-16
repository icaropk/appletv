import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const password = await bcrypt.hash('admin123', 10)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@demo.com' },
    update: {},
    create: { name: 'Admin', email: 'admin@demo.com', passwordHash: password, role: 'ADMIN' }
  })

  const studentPass = await bcrypt.hash('aluno123', 10)
  const student = await prisma.user.upsert({
    where: { email: 'aluno@demo.com' },
    update: {},
    create: { name: 'Aluno Demo', email: 'aluno@demo.com', passwordHash: studentPass, role: 'STUDENT' }
  })

  const course = await prisma.course.create({
    data: {
      title: 'Fundamentos do Mercado de Gols',
      slug: 'fundamentos-mercado-gols',
      description: 'Aprenda o essencial para lucrar com consistência no mercado de gols.',
      posterUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1200&auto=format&fit=crop',
      category: 'Apostas',
      level: 'Iniciante',
      isPublished: true,
      modules: {
        create: [
          {
            title: 'Comece por aqui',
            order: 1,
            lessons: {
              create: [
                {
                  title: 'Boas-vindas e visão geral',
                  slug: 'boas-vindas',
                  order: 1,
                  isPreview: true,
                  pandaUrl: 'https://player-vod.pandavideo.com.br/embed/?v=SEU_VIDEO_ID_1'
                },
                {
                  title: 'Como a casa ganha dinheiro',
                  slug: 'como-a-casa-ganha',
                  order: 2,
                  pandaUrl: 'https://player-vod.pandavideo.com.br/embed/?v=SEU_VIDEO_ID_2'
                },
              ]
            }
          },
          {
            title: 'Métricas e EV',
            order: 2,
            lessons: {
              create: [
                {
                  title: 'Valor Esperado na prática',
                  slug: 'valor-esperado',
                  order: 1,
                  pandaUrl: 'https://player-vod.pandavideo.com.br/embed/?v=SEU_VIDEO_ID_3'
                }
              ]
            }
          }
        ]
      }
    }
  })

  await prisma.enrollment.create({
    data: {
      userId: student.id,
      courseId: course.id,
      status: 'ACTIVE'
    }
  })

  await prisma.badge.createMany({
    data: [
      { code: 'FIRST_LESSON', name: 'Primeira Aula', description: 'Concluiu a primeira aula.'},
      { code: 'FIRST_COURSE', name: 'Primeiro Curso', description: 'Concluiu o primeiro curso.'},
      { code: 'STREAK_7', name: 'Streak 7 dias', description: 'Assistiu aulas por 7 dias consecutivos.'}
    ],
    skipDuplicates: true
  })

  console.log('Seed OK. Admin: admin@demo.com / admin123 | Aluno: aluno@demo.com / aluno123')
}

main().finally(() => prisma.$disconnect())

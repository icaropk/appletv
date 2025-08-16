import { auth } from "@/src/lib/auth"
import { prisma } from "@/src/lib/prisma"
import { redirect } from "next/navigation"

export default async function AdminPage() {
  const session = await auth()
  const role = (session?.user as any)?.role
  if (!session || role !== 'ADMIN') redirect('/login')

  const [users, courses] = await Promise.all([
    prisma.user.findMany({ orderBy: { createdAt: 'desc' } }),
    prisma.course.findMany({ orderBy: { createdAt: 'desc' } }),
  ])

  return (
    <div className="container-narrow py-10 space-y-10">
      <h1 className="text-2xl font-semibold">Admin</h1>

      {/* USERS */}
      <section className="card p-6">
        <h2 className="text-lg font-semibold mb-4">Usuários</h2>
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead className="text-muted"><tr><th className="text-left p-2">Nome</th><th className="text-left p-2">Email</th><th className="text-left p-2">Papel</th></tr></thead>
            <tbody>
              {users.map(u => (
                <tr key={u.id} className="border-t border-white/5">
                  <td className="p-2">{u.name}</td>
                  <td className="p-2">{u.email}</td>
                  <td className="p-2">{u.role}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* CREATE COURSE */}
      <section className="card p-6">
        <h2 className="text-lg font-semibold mb-4">Criar curso</h2>
        <form className="grid md:grid-cols-2 gap-3" action={async (formData: FormData) => {
          'use server'
          const data = Object.fromEntries(formData.entries()) as any
          await prisma.course.create({
            data: {
              title: data.title as string,
              slug: data.slug as string,
              description: (data.description as string) || '',
              posterUrl: (data.posterUrl as string) || null,
              category: (data.category as string) || null,
              level: (data.level as string) || null,
              isPublished: Boolean(data.isPublished)
            }
          })
          redirect('/admin')
        }}>
          <input name="title" placeholder="Título" className="px-3 py-2 rounded-xl bg-white/5" required />
          <input name="slug" placeholder="slug" className="px-3 py-2 rounded-xl bg-white/5" required />
          <input name="posterUrl" placeholder="Poster URL" className="px-3 py-2 rounded-xl bg-white/5 md:col-span-2" />
          <input name="category" placeholder="Categoria" className="px-3 py-2 rounded-xl bg-white/5" />
          <input name="level" placeholder="Nível" className="px-3 py-2 rounded-xl bg-white/5" />
          <textarea name="description" placeholder="Descrição" className="px-3 py-2 rounded-xl bg-white/5 md:col-span-2" />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isPublished" /> Publicado</label>
          <button className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 md:col-span-2">Criar</button>
        </form>
      </section>

      {/* ENROLLMENT */}
      <section className="card p-6">
        <h2 className="text-lg font-semibold mb-4">Liberar curso para aluno</h2>
        <form className="grid md:grid-cols-3 gap-3" action={async (formData: FormData) => {
          'use server'
          const userId = formData.get('userId') as string
          const courseId = formData.get('courseId') as string
          await prisma.enrollment.upsert({
            where: { userId_courseId: { userId, courseId } },
            update: { status: 'ACTIVE' },
            create: { userId, courseId, status: 'ACTIVE' }
          })
          redirect('/admin')
        }}>
          <select name="userId" className="px-3 py-2 rounded-xl bg-white/5" required>
            <option value="">Selecione aluno</option>
            {users.filter(u => u.role === 'STUDENT').map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
          </select>
          <select name="courseId" className="px-3 py-2 rounded-xl bg-white/5" required>
            <option value="">Selecione curso</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          <button className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15">Liberar</button>
        </form>
      </section>

      {/* CREATE MODULE & LESSON */}
      <section className="card p-6 space-y-6">
        <h2 className="text-lg font-semibold">Estrutura do curso</h2>

        <form className="grid md:grid-cols-4 gap-3" action={async (formData: FormData) => {
          'use server'
          const courseId = formData.get('courseId') as string
          const title = formData.get('moduleTitle') as string
          const order = Number(formData.get('moduleOrder') || 1)
          await prisma.module.create({ data: { courseId, title, order } })
          redirect('/admin')
        }}>
          <select name="courseId" className="px-3 py-2 rounded-xl bg-white/5" required>
            <option value="">Curso</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
          </select>
          <input name="moduleTitle" placeholder="Título do módulo" className="px-3 py-2 rounded-xl bg-white/5" required />
          <input name="moduleOrder" type="number" min="1" defaultValue="1" className="px-3 py-2 rounded-xl bg-white/5" />
          <button className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15">Criar módulo</button>
        </form>

        <form className="grid md:grid-cols-4 gap-3" action={async (formData: FormData) => {
          'use server'
          const moduleId = formData.get('moduleId') as string
          const title = formData.get('lessonTitle') as string
          const slug = formData.get('lessonSlug') as string
          const order = Number(formData.get('lessonOrder') || 1)
          const pandaUrl = formData.get('pandaUrl') as string
          const isPreview = Boolean(formData.get('isPreview'))
          await prisma.lesson.create({ data: { moduleId, title, slug, order, pandaUrl, isPreview } })
          redirect('/admin')
        }}>
          <select name="moduleId" className="px-3 py-2 rounded-xl bg-white/5" required>
            <option value="">Módulo</option>
            {(await prisma.module.findMany({ orderBy: { createdAt: 'desc' } })).map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
          </select>
          <input name="lessonTitle" placeholder="Título da aula" className="px-3 py-2 rounded-xl bg-white/5" required />
          <input name="lessonSlug" placeholder="slug-da-aula" className="px-3 py-2 rounded-xl bg-white/5" required />
          <input name="lessonOrder" type="number" min="1" defaultValue="1" className="px-3 py-2 rounded-xl bg-white/5" />
          <input name="pandaUrl" placeholder="Panda Video embed URL" className="px-3 py-2 rounded-xl bg-white/5 md:col-span-3" required />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="isPreview" /> Preview livre</label>
          <button className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 md:col-span-4">Criar aula</button>
        </form>
      </section>
    </div>
  )
}

import { prisma } from "@/src/lib/prisma"
import { auth } from "@/src/lib/auth"
import { notFound, redirect } from "next/navigation"
import { LessonSidebar } from "@/src/components/lesson-sidebar"
import Link from "next/link"

export default async function CoursePage({ params }: { params: { slug: string }}) {
  const session = await auth()
  if (!session) redirect('/login')

  const course = await prisma.course.findUnique({
    where: { slug: params.slug },
    include: {
      modules: { include: { lessons: { orderBy: { order: 'asc' } } }, orderBy: { order: 'asc' } }
    }
  })
  if (!course) notFound()

  const userId = (session!.user as any).id
  const enrollment = await prisma.enrollment.findFirst({ where: { userId, courseId: course.id, status: 'ACTIVE' } })
  const canAccess = Boolean(enrollment)

  return (
    <div className="container-narrow py-8 grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2">
        <div className="card overflow-hidden">
          <img src={course.posterUrl || '/poster.jpg'} className="w-full h-[300px] object-cover" alt={course.title} />
          <div className="p-6">
            <h1 className="text-2xl font-semibold">{course.title}</h1>
            <p className="text-muted mt-2">{course.description}</p>
            <div className="mt-4 flex gap-3">
              {canAccess ? (
                <Link href={`/lesson/${course.modules[0]?.lessons[0]?.id}`} className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15">Começar</Link>
              ) : (
                <div className="text-sm text-muted">Acesso bloqueado para este curso.</div>
              )}
            </div>
          </div>
        </div>
      </div>
      <LessonSidebar course={course} />
    </div>
  )
}

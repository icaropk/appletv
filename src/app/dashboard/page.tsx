import { prisma } from "@/src/lib/prisma"
import { auth } from "@/src/lib/auth"
import { CourseCard } from "@/src/components/course-card"
import { Rail } from "@/src/components/rail"

export default async function Dashboard() {
  const session = await auth()
  if (!session) return null

  const userId = (session.user as any).id
  const enrollments = await prisma.enrollment.findMany({
    where: { userId, status: 'ACTIVE' },
    include: { course: true }
  })
  const courses = enrollments.map(e => e.course)

  const featured = await prisma.course.findMany({ where: { isPublished: true }, take: 6 })

  return (
    <div className="py-8">
      <section className="container-narrow mt-6">
        <div className="card overflow-hidden relative">
          <img src={featured[0]?.posterUrl || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=1600&auto=format&fit=crop'} className="w-full h-[38vh] object-cover" alt="hero"/>
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/20 to-transparent" />
          <div className="absolute left-6 top-6 max-w-xl">
            <div className="text-sm text-muted">Novidades todas as semanas</div>
            <h1 className="text-3xl font-semibold tracking-tight">Sua área de membros</h1>
            <p className="text-muted mt-2">Retome seus estudos e descubra cursos recomendados.</p>
          </div>
        </div>
      </section>

      <Rail title="Continuar assistindo">
        {courses.map((c: any) => <CourseCard key={c.id} course={c} />)}
      </Rail>

      <Rail title="Meus cursos">
        {courses.map((c: any) => <CourseCard key={c.id} course={c} />)}
      </Rail>

      <Rail title="Recomendados">
        {featured.map((c: any) => <CourseCard key={c.id} course={c} />)}
      </Rail>
    </div>
  )
}

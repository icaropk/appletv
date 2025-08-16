import { prisma } from "@/src/lib/prisma"
import { auth } from "@/src/lib/auth"
import { redirect } from "next/navigation"

export default async function ProfilePage() {
  const session = await auth()
  if (!session) redirect('/login')
  const userId = (session.user as any).id

  const [pointsTotal, badges, progressCount] = await Promise.all([
    prisma.pointEvent.aggregate({ where: { userId }, _sum: { points: true } }),
    prisma.userBadge.findMany({ where: { userId }, include: { badge: true } }),
    prisma.lessonProgress.count({ where: { userId, completedAt: { not: null } } })
  ])

  return (
    <div className="container-narrow py-10 space-y-6">
      <div className="card p-6">
        <h1 className="text-2xl font-semibold">Meu Perfil</h1>
        <div className="mt-2 text-muted">Pontos: <span className="text-white">{pointsTotal._sum.points || 0}</span> • Aulas concluídas: {progressCount}</div>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold">Badges</h2>
        <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
          {badges.length === 0 && <div className="text-muted">Ainda sem badges.</div>}
          {badges.map(ub => (
            <div key={ub.id} className="p-4 rounded-2xl bg-white/5">
              <div className="text-sm">{ub.badge.name}</div>
              <div className="text-xs text-muted">{ub.badge.description}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

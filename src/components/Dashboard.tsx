import { AnalyticsService } from "@/lib/services/analytics.service";
import { getSession } from "@/lib/auth";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { ArrowUpRight, CheckCircle2, Plus } from "lucide-react";

export default async function Dashboard() {
  const session = await getSession();
  const userId = session.id;
  const member = await prisma.organizationMember.findFirst({
    where: { userId, status: "active" },
    include: { organization: { select: { subscriptionStatus: true } } },
  });
  const [pipelineStats, conversionStats, activityStats, recentLeads, upcomingTasks] = await Promise.all([
    AnalyticsService.getPipelineStats(userId),
    AnalyticsService.getLeadConversionStats(userId),
    AnalyticsService.getActivityStats(userId),
    prisma.lead.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 5 }),
    (prisma as any).task.findMany({
      where: { assigneeId: userId, status: { notIn: ["Done", "Completed"] } },
      orderBy: { dueDate: "asc" }, take: 5, include: { customer: true },
    }),
  ]);

  const attention = upcomingTasks[0];
  const stats = [
    ["Pipeline value", `$${pipelineStats.totalValue.toLocaleString()}`, `${pipelineStats.totalDeals} open deals`],
    ["Conversion", `${conversionStats.conversionRate.toFixed(1)}%`, `${conversionStats.totalLeads} leads processed`],
    ["Tasks closed", String(activityStats.completedTasks30d), "In the last 30 days"],
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-5 sm:px-9 py-8 sm:py-10 pb-20 space-y-8">
      {member?.organization?.subscriptionStatus === "free" && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-zinc-200 px-4 py-3 text-sm">
          <span>Your workspace is on the Free plan.</span>
          <Link href="/settings/billing" className="text-zinc-950 underline underline-offset-4">Review plans</Link>
        </div>
      )}

      <header className="grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <p className="text-sm text-zinc-500">Workspace overview</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-zinc-950">Good morning, {session.name || "there"}.</h1>
          <p className="mt-2 text-sm text-zinc-600">{attention ? `${attention.title} is next in your queue.` : "Your queue is clear. Add a lead or start an outreach campaign."}</p>
        </div>
        <div className="flex gap-2">
          <Link href="/leads/new" className="inline-flex items-center gap-2 bg-zinc-950 px-3 py-2 text-sm text-white hover:bg-zinc-800"><Plus className="w-4 h-4" /> Add lead</Link>
          <Link href="/campaigns/new" className="inline-flex items-center gap-2 bg-zinc-200 px-3 py-2 text-sm text-zinc-900 hover:bg-zinc-300">New campaign</Link>
        </div>
      </header>

      <section aria-labelledby="pipeline-heading" className="grid gap-px overflow-hidden rounded-lg bg-zinc-200 sm:grid-cols-3">
        <h2 id="pipeline-heading" className="sr-only">Pipeline metrics</h2>
        {stats.map(([label, value, detail]) => <div key={label} className="bg-white px-5 py-5">
          <p className="text-sm text-zinc-500">{label}</p>
          <p className="mt-2 text-3xl font-semibold tabular-nums text-zinc-950">{value}</p>
          <p className="mt-1 text-xs text-zinc-500">{detail}</p>
        </div>)}
      </section>

      <section className="grid gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(300px,1fr)]">
        <div className="bg-white rounded-lg border border-zinc-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200">
            <div><h2 className="font-medium text-zinc-950">Recent leads</h2><p className="text-sm text-zinc-500">Latest additions to your pipeline</p></div>
            <Link href="/leads" className="inline-flex items-center gap-1 text-sm text-zinc-700 hover:text-zinc-950">View all <ArrowUpRight className="w-4 h-4" /></Link>
          </div>
          <div className="divide-y divide-zinc-100">
            {recentLeads.map((lead) => <Link key={lead.id} href={`/leads/${lead.id}`} className="grid grid-cols-[minmax(0,1fr)_90px_32px] items-center gap-4 px-5 py-4 hover:bg-zinc-50">
              <div className="min-w-0"><p className="font-medium text-zinc-950 truncate">{lead.name}</p><p className="text-sm text-zinc-500 truncate">{lead.company || lead.email}</p></div>
              <span className="text-right text-sm tabular-nums text-zinc-600">{lead.aiScore ?? 0}%</span><ArrowUpRight className="w-4 h-4 text-zinc-400" />
            </Link>)}
            {recentLeads.length === 0 && <p className="px-5 py-12 text-sm text-zinc-500">No leads yet. Add your first lead to begin tracking the pipeline.</p>}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-zinc-200">
          <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200"><div><h2 className="font-medium text-zinc-950">Task queue</h2><p className="text-sm text-zinc-500">Work that needs a decision</p></div><Link href="/calendar" className="text-sm text-zinc-700 hover:text-zinc-950">Calendar</Link></div>
          <div className="divide-y divide-zinc-100">
            {upcomingTasks.map((task: any) => <div key={task.id} className="flex gap-3 px-5 py-4">
              <form method="POST" action={`/api/tasks/${task.id}/complete`}><button type="submit" aria-label={`Complete ${task.title}`} className="mt-0.5 text-zinc-400 hover:text-[#1d5fbf]"><CheckCircle2 className="w-5 h-5" /></button></form>
              <div className="min-w-0 flex-1"><p className="font-medium text-sm text-zinc-950">{task.title}</p><p className="mt-1 text-xs text-zinc-500">{task.customer?.name || "Unassigned customer"}{task.dueDate ? ` · due ${new Date(task.dueDate).toLocaleDateString()}` : ""}</p></div>
              {task.priority === "High" && <span className="h-fit text-xs text-[#1d5fbf]">High</span>}
            </div>)}
            {upcomingTasks.length === 0 && <p className="px-5 py-12 text-sm text-zinc-500">Nothing is waiting for you.</p>}
          </div>
        </div>
      </section>
    </div>
  );
}

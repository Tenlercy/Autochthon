import React, { useMemo, useState } from 'react';
import { Bell, Compass, Home, Layers3, Lightbulb, Rocket, Sparkles, Target, Users, ChevronRight, CircleCheck, Lock, WandSparkles } from 'lucide-react';

type Page = 'home' | 'frontier' | 'onboarding' | 'agents';

const accent = 'from-violet-600 via-fuchsia-500 to-cyan-400';

const opportunityData = [
  {
    title: 'Launch an AI workflow copilot MVP',
    fit: 'High fit with product + systems thinking',
    horizon: '7-day sprint',
    signal: 'Repeated notes about AI orchestration, ops, and builder ambition',
  },
  {
    title: 'Explore “PM to AI builder” role expansion',
    fit: 'Strong adjacent path',
    horizon: '14-day role exploration',
    signal: 'High overlap with product sense, tool selection, and founder-style framing',
  },
  {
    title: 'Package expertise into a lightweight studio offer',
    fit: 'Medium-high fit',
    horizon: '30-day validation',
    signal: 'Clear potential for advisory / systems design / product strategy positioning',
  },
];

const agentCards = [
  {
    name: 'Chief of Staff Agent',
    purpose: 'Orchestrates priorities, routes work, and compresses system noise into one clear next step.',
    outputs: ['Daily brief', 'Priority stack', 'Decision requests'],
  },
  {
    name: 'Identity Agent',
    purpose: 'Builds the user model: role, strengths, ambition pattern, constraints, and frontier adjacency.',
    outputs: ['Capability map', 'Role graph', 'Growth signals'],
  },
  {
    name: 'Strategy Agent',
    purpose: 'Determines where the user should go next across projects, role expansion, and venture paths.',
    outputs: ['Strategic themes', '30-day plan', 'Path ranking'],
  },
  {
    name: 'Execution PM Agent',
    purpose: 'Turns ideas into scoped sprints with owners, dependencies, and deliverables.',
    outputs: ['Sprint plan', 'Checkpoint list', 'Risk register'],
  },
  {
    name: 'Opportunity Scout Agent',
    purpose: 'Surfaces relevant role, project, content, partnership, and launch opportunities.',
    outputs: ['Weekly opportunity feed', 'Why this matters', 'Entry action'],
  },
  {
    name: 'Output Agent',
    purpose: 'Converts strategy and execution into polished artifacts for the outside world.',
    outputs: ['PRD', 'Pitch deck', 'Launch copy'],
  },
];

function Sidebar({ page, setPage }: { page: Page; setPage: (page: Page) => void }) {
  const items = [
    { key: 'home' as Page, label: 'Home', icon: Home },
    { key: 'frontier' as Page, label: 'Frontier Map', icon: Compass },
    { key: 'onboarding' as Page, label: 'Onboarding', icon: Sparkles },
    { key: 'agents' as Page, label: 'Agent Cards', icon: Users },
  ];

  return (
    <aside className="w-72 shrink-0 border-r border-white/10 bg-slate-950/80 backdrop-blur-xl">
      <div className="border-b border-white/10 px-6 py-6">
        <div className={`mb-3 h-10 w-10 rounded-2xl bg-gradient-to-br ${accent}`} />
        <h1 className="text-lg font-semibold text-white">Repetive People</h1>
        <p className="mt-1 text-sm text-slate-400">Human potential amplifier for high-tech knowledge workers</p>
      </div>
      <nav className="space-y-2 px-4 py-5">
        {items.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setPage(key)}
            className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left transition ${
              page === key
                ? 'bg-white/10 text-white shadow-[0_0_0_1px_rgba(255,255,255,0.08)]'
                : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Icon className="h-5 w-5" />
            <span className="text-sm font-medium">{label}</span>
          </button>
        ))}
      </nav>
      <div className="mx-4 mt-4 rounded-3xl border border-white/10 bg-white/5 p-4">
        <p className="text-xs uppercase tracking-[0.18em] text-slate-500">System state</p>
        <div className="mt-3 flex items-center justify-between text-sm text-slate-200">
          <span>Org mode</span>
          <span className="rounded-full bg-emerald-500/20 px-2 py-1 text-xs text-emerald-300">Active</span>
        </div>
        <div className="mt-3 h-2 rounded-full bg-slate-800">
          <div className="h-2 w-2/3 rounded-full bg-gradient-to-r from-violet-500 to-cyan-400" />
        </div>
        <p className="mt-2 text-xs text-slate-500">3 active opportunities · 1 sprint underway · 6 agents aligned</p>
      </div>
    </aside>
  );
}

function SectionTitle({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle: string }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-[0.2em] text-cyan-300">{eyebrow}</p>
      <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white">{title}</h2>
      <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-400">{subtitle}</p>
    </div>
  );
}

function HomePage() {
  return (
    <div className="space-y-8">
      <section className="rounded-[28px] border border-white/10 bg-[radial-gradient(circle_at_top_left,rgba(139,92,246,0.28),transparent_34%),radial-gradient(circle_at_top_right,rgba(34,211,238,0.2),transparent_28%),rgba(15,23,42,0.92)] p-8 shadow-2xl shadow-black/30">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.22em] text-cyan-300">Home / command center</p>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight text-white">Keep your role. Expand your frontier.</h2>
            <p className="mt-4 text-base leading-7 text-slate-300">
              Repetive People organizes a persistent AI team around the user - not to replace the human role, but to compound it.
              The system translates identity, goals, and ideas into opportunity discovery, execution sprints, and real outputs.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {['Role-first UX', 'Human-led governance', 'Idea-to-reality workflow', 'Persistent agent team'].map((tag) => (
                <span key={tag} className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-200">{tag}</span>
              ))}
            </div>
          </div>
          <div className="grid min-w-[320px] gap-4 rounded-[24px] border border-white/10 bg-slate-950/60 p-5">
            <div className="flex items-center justify-between text-sm text-slate-300"><span>Today’s most valuable move</span><Target className="h-4 w-4 text-cyan-300" /></div>
            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-sm font-medium text-white">Start the 7-day MVP sprint</p>
              <p className="mt-2 text-sm leading-6 text-slate-400">Outcome: product scope, problem statement, landing page copy, and first clickable demo frame.</p>
              <button className="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-slate-950">Open sprint <ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-4 lg:grid-cols-3">
        {[
          { label: 'Current role', value: 'Product-minded builder', note: 'Role identity anchored in systems, tools, and execution', icon: Layers3 },
          { label: 'Frontier score', value: '68 / 100', note: 'High adjacency to AI builder, advisor, and founder paths', icon: Compass },
          { label: 'Active sprint', value: '7-day MVP', note: '1 project underway, 3 outputs scheduled this week', icon: Rocket },
        ].map(({ label, value, note, icon: Icon }) => (
          <div key={label} className="rounded-[24px] border border-white/10 bg-white/5 p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-400">{label}</p>
              <Icon className="h-5 w-5 text-violet-300" />
            </div>
            <p className="mt-4 text-3xl font-semibold text-white">{value}</p>
            <p className="mt-2 text-sm leading-6 text-slate-400">{note}</p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6">
          <SectionTitle
            eyebrow="Opportunity Engine"
            title="Relevant opportunities, ranked by frontier fit"
            subtitle="The system does not dump generic recommendations. Each opportunity is tied to the user’s observed ambition pattern, capability graph, and nearest role adjacencies."
          />
          <div className="mt-6 space-y-4">
            {opportunityData.map((item, idx) => (
              <div key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-sm text-slate-500">0{idx + 1}</p>
                    <h3 className="mt-1 text-lg font-medium text-white">{item.title}</h3>
                    <p className="mt-2 text-sm text-cyan-300">{item.fit}</p>
                  </div>
                  <span className="rounded-full border border-white/10 bg-slate-950/70 px-3 py-1 text-xs text-slate-300">{item.horizon}</span>
                </div>
                <p className="mt-4 text-sm leading-6 text-slate-400">{item.signal}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6">
            <SectionTitle
              eyebrow="My Team"
              title="Agent team snapshot"
              subtitle="Six agents are active, but only one voice reaches the user at a time: the Chief of Staff layer."
            />
            <div className="mt-6 space-y-3">
              {['Chief of Staff', 'Strategy', 'Identity', 'Execution PM', 'Opportunity Scout', 'Output'].map((name) => (
                <div key={name} className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                  <span className="text-sm text-white">{name}</span>
                  <span className="rounded-full bg-emerald-500/15 px-2 py-1 text-xs text-emerald-300">Aligned</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-cyan-300">Governance</p>
                <h3 className="mt-2 text-xl font-semibold text-white">Human-led approvals</h3>
              </div>
              <Lock className="h-5 w-5 text-cyan-300" />
            </div>
            <ul className="mt-5 space-y-3 text-sm leading-6 text-slate-400">
              <li>• No high-risk action is executed without user approval.</li>
              <li>• All strategic recommendations must explain why they are relevant.</li>
              <li>• The system prefers “one clear next step” over agent noise.</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

function FrontierPage() {
  const nodes = useMemo(
    () => [
      { title: 'Current Role', subtitle: 'PM / builder', pos: 'left-10 top-24', style: 'from-violet-500 to-fuchsia-500' },
      { title: 'AI Builder', subtitle: 'High adjacency', pos: 'left-[30%] top-8', style: 'from-cyan-400 to-sky-500' },
      { title: 'Operator-Founder', subtitle: 'Emerging path', pos: 'right-[24%] top-28', style: 'from-emerald-400 to-cyan-400' },
      { title: 'Advisor / Studio', subtitle: 'Service pathway', pos: 'left-[28%] bottom-20', style: 'from-amber-400 to-orange-500' },
      { title: 'Content / IP', subtitle: 'Brand extension', pos: 'right-16 bottom-14', style: 'from-pink-400 to-rose-500' },
      { title: 'Productized Tool', subtitle: 'Venture node', pos: 'left-1/2 top-1/2', style: 'from-white to-slate-300' },
    ],
    []
  );

  return (
    <div className="space-y-8">
      <SectionTitle
        eyebrow="Frontier Map"
        title="A map of role adjacency, latent potential, and expansion paths"
        subtitle="Users do not begin by understanding the whole professional landscape. The map starts small around the current role, then lights up adjacent paths based on skills, ambition signals, and validated action."
      />

      <div className="grid gap-6 xl:grid-cols-[1.4fr_0.8fr]">
        <div className="relative min-h-[620px] overflow-hidden rounded-[30px] border border-white/10 bg-[radial-gradient(circle_at_center,rgba(15,23,42,1),rgba(2,6,23,1))] p-8">
          <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(rgba(255,255,255,0.06)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.06)_1px,transparent_1px)] [background-size:40px_40px]" />
          <div className="relative h-full w-full">
            {nodes.map((node) => (
              <div key={node.title} className={`absolute ${node.pos} w-48`}>
                <div className={`rounded-[26px] border border-white/10 bg-gradient-to-br ${node.style} p-[1px] shadow-xl shadow-black/30`}>
                  <div className="rounded-[25px] bg-slate-950/90 p-4 backdrop-blur-xl">
                    <p className="text-sm font-medium text-white">{node.title}</p>
                    <p className="mt-1 text-xs leading-5 text-slate-300">{node.subtitle}</p>
                  </div>
                </div>
              </div>
            ))}
            <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1000 700" fill="none">
              <path d="M170 220 C 260 130, 380 120, 520 140" stroke="rgba(103,232,249,0.55)" strokeWidth="3" strokeDasharray="10 8" />
              <path d="M520 140 C 650 160, 720 200, 820 250" stroke="rgba(52,211,153,0.55)" strokeWidth="3" strokeDasharray="10 8" />
              <path d="M170 220 C 250 330, 300 430, 380 530" stroke="rgba(251,191,36,0.55)" strokeWidth="3" strokeDasharray="10 8" />
              <path d="M520 360 C 700 360, 760 430, 840 550" stroke="rgba(244,114,182,0.55)" strokeWidth="3" strokeDasharray="10 8" />
              <path d="M520 140 C 510 240, 520 320, 520 360" stroke="rgba(255,255,255,0.35)" strokeWidth="3" />
              <path d="M380 530 C 450 470, 470 420, 520 360" stroke="rgba(250,204,21,0.45)" strokeWidth="3" />
            </svg>
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6">
            <h3 className="text-xl font-semibold text-white">How the map lights up</h3>
            <div className="mt-5 space-y-4 text-sm leading-6 text-slate-400">
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="font-medium text-white">1. Identity signals</p>
                <p className="mt-2">Role history, strengths, constraints, energy pattern, and ambition profile define the visible starting radius.</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="font-medium text-white">2. Adjacency logic</p>
                <p className="mt-2">The system ranks adjacent roles based on capability transfer, user intent, and observed curiosity.</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
                <p className="font-medium text-white">3. Action validation</p>
                <p className="mt-2">Paths brighten as the user acts. New projects, accepted suggestions, and output quality change the frontier graph.</p>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6">
            <h3 className="text-xl font-semibold text-white">Design notes</h3>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-400">
              <li>• Center the user around their current role, not around abstract agent choices.</li>
              <li>• Use “why this is adjacent to you” copy on every visible node.</li>
              <li>• Treat black zones as discoverable, not as dead ends.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function OnboardingPage() {
  const sections = [
    {
      title: 'Identity & Current Role',
      fields: ['Current role', 'Years of experience', 'Primary domain', 'How you describe yourself in one sentence'],
    },
    {
      title: 'Ambition & Direction',
      fields: ['What do you want to become?', 'What do you want to build this year?', 'What kind of frontier do you want to explore?'],
    },
    {
      title: 'Assets & Signals',
      fields: ['Resume / portfolio / GitHub', 'Chat history or personal notes', 'Past projects you are proud of'],
    },
    {
      title: 'Constraints & Operating Style',
      fields: ['Available hours per week', 'Risk tolerance', 'Preferred working mode', 'What you do not want AI to do for you'],
    },
  ];

  return (
    <div className="space-y-8">
      <SectionTitle
        eyebrow="Onboarding"
        title="Build the user model with confidence, not with friction"
        subtitle="The onboarding flow should feel like a guided strategy intake. Users should leave feeling understood, energized, and already in motion toward a concrete next step."
      />

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-cyan-300">Form structure</p>
              <h3 className="mt-2 text-2xl font-semibold text-white">Step-by-step intake questionnaire</h3>
            </div>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300">Estimated time: 6-8 min</span>
          </div>
          <div className="mt-6 space-y-5">
            {sections.map((section, index) => (
              <div key={section.title} className="rounded-[24px] border border-white/10 bg-white/5 p-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-cyan-400 text-sm font-semibold text-slate-950">{index + 1}</div>
                  <h4 className="text-lg font-medium text-white">{section.title}</h4>
                </div>
                <div className="mt-4 grid gap-3">
                  {section.fields.map((field) => (
                    <div key={field} className="rounded-2xl border border-white/10 bg-slate-950/70 p-4 text-sm text-slate-300">{field}</div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6">
            <h3 className="text-xl font-semibold text-white">What the system should produce immediately</h3>
            <div className="mt-5 space-y-3">
              {['Core role statement', 'Capability map', 'Adjacent role graph', 'Top 3 opportunity hypotheses', 'Recommended first sprint'].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-slate-200">
                  <CircleCheck className="h-4 w-4 text-emerald-300" />
                  {item}
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6">
            <h3 className="text-xl font-semibold text-white">UX rules</h3>
            <ul className="mt-4 space-y-3 text-sm leading-6 text-slate-400">
              <li>• Start with familiar identity language, not AI jargon.</li>
              <li>• Ask what the user wants to become - not just what they do today.</li>
              <li>• Make upload optional but rewarding; explain why each asset helps.</li>
              <li>• End onboarding with action, not analysis only.</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

function AgentsPage() {
  return (
    <div className="space-y-8">
      <SectionTitle
        eyebrow="Agent Cards"
        title="A human-centered agent org, presented as product-friendly building blocks"
        subtitle="The UI should not overwhelm users with orchestration complexity. Agent cards are both explanatory and operational: they show what each agent owns, what it outputs, and how it contributes to the user’s growth OS."
      />

      <div className="grid gap-5 xl:grid-cols-2 2xl:grid-cols-3">
        {agentCards.map((agent) => (
          <div key={agent.name} className="rounded-[28px] border border-white/10 bg-slate-900/80 p-6 shadow-xl shadow-black/20">
            <div className="flex items-center justify-between">
              <div className={`h-11 w-11 rounded-2xl bg-gradient-to-br ${accent} p-[1px]`}>
                <div className="flex h-full w-full items-center justify-center rounded-2xl bg-slate-950"><WandSparkles className="h-5 w-5 text-white" /></div>
              </div>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300">Core agent</span>
            </div>
            <h3 className="mt-5 text-xl font-semibold text-white">{agent.name}</h3>
            <p className="mt-3 text-sm leading-6 text-slate-400">{agent.purpose}</p>
            <div className="mt-5 border-t border-white/10 pt-5">
              <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Typical outputs</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {agent.outputs.map((output) => (
                  <span key={output} className="rounded-full border border-white/10 bg-slate-950/70 px-3 py-2 text-xs text-slate-200">{output}</span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-[30px] border border-white/10 bg-slate-900/80 p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-cyan-300">Operating principle</p>
            <h3 className="mt-2 text-2xl font-semibold text-white">One user-facing voice, many internal specialists</h3>
          </div>
          <Bell className="h-5 w-5 text-cyan-300" />
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-3">
          {[
            { title: 'Clear ownership', body: 'Each agent has a narrow role boundary. Avoid overlap and repetitive output.' },
            { title: 'Structured handoff', body: 'Work moves from identity → strategy → research → execution → output → review.' },
            { title: 'Noise compression', body: 'The Chief of Staff layer compresses agent activity into one coherent recommendation.' },
          ].map((item) => (
            <div key={item.title} className="rounded-2xl border border-white/10 bg-white/5 p-5">
              <p className="text-lg font-medium text-white">{item.title}</p>
              <p className="mt-3 text-sm leading-6 text-slate-400">{item.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>('home');

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="flex min-h-screen">
        <Sidebar page={page} setPage={setPage} />
        <main className="flex-1 overflow-auto">
          <div className="mx-auto max-w-[1680px] px-8 py-8 lg:px-10">
            {page === 'home' && <HomePage />}
            {page === 'frontier' && <FrontierPage />}
            {page === 'onboarding' && <OnboardingPage />}
            {page === 'agents' && <AgentsPage />}
          </div>
        </main>
      </div>
    </div>
  );
}

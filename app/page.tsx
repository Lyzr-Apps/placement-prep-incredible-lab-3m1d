'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'
import { callAIAgent } from '@/lib/aiAgent'
import {
  RiDashboardLine,
  RiCalendarLine,
  RiChat3Line,
  RiSettings4Line,
  RiBriefcaseLine,
  RiFireLine,
  RiAlertLine,
  RiGithubFill,
  RiMailLine,
  RiSendPlaneFill,
  RiNotification3Line,
  RiCheckLine,
  RiArrowDownSLine,
  RiBookOpenLine,
  RiRobotLine,
  RiLoader4Line,
  RiArrowUpSLine,
  RiExternalLinkLine,
  RiStarLine,
  RiTimeLine,
  RiCodeLine,
  RiUserLine,
  RiBuilding2Line,
  RiSparklingLine,
} from 'react-icons/ri'

// ---- Constants ----
const MANAGER_AGENT_ID = '69995f8e0ab3a50ca2485439'
const ADVISOR_AGENT_ID = '69995f8e938bc0103dbe0c4d'

// ---- Types ----
interface PlacementCalendarItem {
  company: string
  date: string
  role: string
  eligibility: string
  status: string
  urgency: string
}

interface SkillRadarItem {
  skill: string
  score: number
  status: string
}

interface DayPlan {
  day: string
  topic: string
  tasks: string
  resources: string
  estimated_hours: number
}

interface WeekPlan {
  week_number: number
  theme: string
  days: DayPlan[]
  milestone: string
}

interface CodingStats {
  total_repos: number
  total_commits: number
  current_streak: number
  top_languages: string[]
}

interface ManagerResponse {
  placement_calendar: PlacementCalendarItem[]
  skill_radar: SkillRadarItem[]
  weekly_plan: WeekPlan[]
  overall_readiness_score: number
  key_insights: string[]
  next_actions: string[]
  coding_stats: CodingStats
}

interface AdvisorResource {
  title: string
  url: string
  type: string
}

interface ChatMessage {
  role: 'user' | 'advisor'
  content: string
  suggestions?: string[]
  resources?: AdvisorResource[]
  timestamp: string
}

interface ProfileData {
  name: string
  college: string
  targetCompanies: string
  preferredLanguages: string
}

// ---- Agents Info ----
const AGENTS = [
  { id: MANAGER_AGENT_ID, name: 'Placement Prep Coordinator', purpose: 'Orchestrates sub-agents, generates prep plan' },
  { id: '69995f6d938bc0103dbe0c4b', name: 'Email Analyzer Agent', purpose: 'Fetches placement emails from Gmail' },
  { id: '69995f6e0ab3a50ca248542e', name: 'Coding Activity Analyzer', purpose: 'Analyzes GitHub coding activity' },
  { id: ADVISOR_AGENT_ID, name: 'Prep Advisor Agent', purpose: 'Answers prep questions, gives tips' },
]

// ---- Sample Data ----
const SAMPLE_MANAGER_RESPONSE: ManagerResponse = {
  placement_calendar: [
    { company: 'Google', date: '2026-03-10', role: 'SDE Intern', eligibility: 'CGPA >= 8.0', status: 'Open', urgency: 'High' },
    { company: 'Microsoft', date: '2026-03-18', role: 'SDE I', eligibility: 'CGPA >= 7.5', status: 'Open', urgency: 'Medium' },
    { company: 'Amazon', date: '2026-03-25', role: 'SDE Intern', eligibility: 'All branches', status: 'Upcoming', urgency: 'Low' },
    { company: 'Adobe', date: '2026-04-02', role: 'Software Engineer', eligibility: 'CS/IT Only', status: 'Upcoming', urgency: 'Low' },
  ],
  skill_radar: [
    { skill: 'Data Structures & Algorithms', score: 65, status: 'Needs Improvement' },
    { skill: 'Object-Oriented Programming', score: 78, status: 'Good' },
    { skill: 'Web Development', score: 55, status: 'Weak' },
    { skill: 'System Design', score: 40, status: 'Critical' },
    { skill: 'Database Management', score: 72, status: 'Good' },
  ],
  weekly_plan: [
    {
      week_number: 1,
      theme: 'DSA Foundations & Arrays',
      days: [
        { day: 'Monday', topic: 'Array Basics', tasks: 'Solve 5 easy array problems on LeetCode', resources: 'LeetCode Array Tag, NeetCode 150', estimated_hours: 3 },
        { day: 'Tuesday', topic: 'Two Pointers', tasks: 'Practice two-pointer technique problems', resources: 'NeetCode Two Pointers playlist', estimated_hours: 3 },
        { day: 'Wednesday', topic: 'Sliding Window', tasks: 'Solve sliding window problems', resources: 'LeetCode Sliding Window', estimated_hours: 2.5 },
        { day: 'Thursday', topic: 'Hash Maps', tasks: 'Practice hash map based problems', resources: 'LeetCode Hash Table tag', estimated_hours: 3 },
        { day: 'Friday', topic: 'Mock Interview', tasks: 'Timed practice - solve 2 medium problems in 45 min', resources: 'LeetCode Contest, Pramp', estimated_hours: 2 },
      ],
      milestone: 'Complete 20 array/string problems',
    },
    {
      week_number: 2,
      theme: 'Linked Lists & Stacks',
      days: [
        { day: 'Monday', topic: 'Linked List Basics', tasks: 'Implement singly & doubly linked lists', resources: 'GeeksForGeeks Linked Lists', estimated_hours: 3 },
        { day: 'Tuesday', topic: 'Linked List Problems', tasks: 'Solve reverse, merge, cycle detection', resources: 'LeetCode Linked List', estimated_hours: 3 },
        { day: 'Wednesday', topic: 'Stack Fundamentals', tasks: 'Implement stack, solve balanced parens', resources: 'NeetCode Stack playlist', estimated_hours: 2.5 },
        { day: 'Thursday', topic: 'Monotonic Stack', tasks: 'Next greater element, daily temperatures', resources: 'LeetCode Stack tag', estimated_hours: 3 },
        { day: 'Friday', topic: 'Review & Contest', tasks: 'Weekly contest + revision', resources: 'LeetCode Weekly Contest', estimated_hours: 2 },
      ],
      milestone: 'Complete 15 linked list & stack problems',
    },
    {
      week_number: 3,
      theme: 'Trees & System Design Intro',
      days: [
        { day: 'Monday', topic: 'Binary Trees', tasks: 'Traversals, height, diameter problems', resources: 'NeetCode Trees playlist', estimated_hours: 3 },
        { day: 'Tuesday', topic: 'BST Operations', tasks: 'Insert, delete, validate BST', resources: 'LeetCode BST tag', estimated_hours: 3 },
        { day: 'Wednesday', topic: 'System Design Basics', tasks: 'Study load balancing, caching concepts', resources: 'System Design Primer GitHub', estimated_hours: 2.5 },
        { day: 'Thursday', topic: 'OOP Review', tasks: 'Design patterns - Singleton, Factory, Observer', resources: 'Refactoring Guru', estimated_hours: 3 },
        { day: 'Friday', topic: 'Full Mock Interview', tasks: 'DSA + HR round simulation', resources: 'Pramp, InterviewBit', estimated_hours: 2 },
      ],
      milestone: 'Complete tree problems + system design notes',
    },
  ],
  overall_readiness_score: 58,
  key_insights: [
    'System Design is the weakest area - needs focused attention before Google drive',
    'Strong OOP fundamentals can be leveraged for design pattern questions',
    'Coding streak shows consistent practice - maintain momentum',
    'Web Development skills need improvement for full-stack roles',
  ],
  next_actions: [
    'Complete 5 LeetCode medium problems this week',
    'Start System Design Primer on GitHub',
    'Register for Google placement drive before deadline',
    'Practice 1 mock interview on Pramp this weekend',
  ],
  coding_stats: {
    total_repos: 23,
    total_commits: 347,
    current_streak: 12,
    top_languages: ['Python', 'JavaScript', 'Java', 'C++'],
  },
}

const SAMPLE_CHAT_MESSAGES: ChatMessage[] = [
  {
    role: 'user',
    content: 'What should I focus on this week for placement prep?',
    timestamp: '10:30 AM',
  },
  {
    role: 'advisor',
    content: 'Based on your current skill assessment, I recommend focusing on **Data Structures & Algorithms** this week, specifically arrays and two-pointer techniques. Your system design score is also low, so dedicate at least 2 hours to reading the System Design Primer.\n\nHere are some targeted suggestions to maximize your preparation:',
    suggestions: [
      'Solve 3 medium-difficulty array problems daily on LeetCode',
      'Watch the NeetCode Two Pointers playlist (2 hours)',
      'Read chapters 1-3 of System Design Primer on GitHub',
      'Practice explaining your thought process out loud while solving problems',
    ],
    resources: [
      { title: 'NeetCode 150 - Curated DSA Problems', url: 'https://neetcode.io/practice', type: 'Practice' },
      { title: 'System Design Primer', url: 'https://github.com/donnemartin/system-design-primer', type: 'Reading' },
      { title: 'LeetCode Array Problems', url: 'https://leetcode.com/tag/array/', type: 'Practice' },
    ],
    timestamp: '10:31 AM',
  },
]

// ---- Helper Functions ----
function parseAgentResponse(result: any): any {
  try {
    if (!result?.response?.result) {
      if (result?.response?.message) {
        try { return JSON.parse(result.response.message) } catch { return null }
      }
      return null
    }
    const data = result.response.result
    if (typeof data === 'string') {
      try { return JSON.parse(data) } catch { return null }
    }
    return data
  } catch { return null }
}

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### '))
          return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## '))
          return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# '))
          return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* '))
          return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line))
          return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) =>
    i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part
  )
}

function getUrgencyColor(urgency: string): string {
  const u = (urgency ?? '').toLowerCase()
  if (u === 'high') return 'bg-red-500/20 text-red-400 border-red-500/30'
  if (u === 'medium') return 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
  return 'bg-green-500/20 text-green-400 border-green-500/30'
}

function getScoreColor(score: number): string {
  if (score >= 75) return 'bg-green-500'
  if (score >= 50) return 'bg-yellow-500'
  return 'bg-red-500'
}

function getScoreBarBg(score: number): string {
  if (score >= 75) return 'bg-green-500/20'
  if (score >= 50) return 'bg-yellow-500/20'
  return 'bg-red-500/20'
}

function getStatusBadgeColor(status: string): string {
  const s = (status ?? '').toLowerCase()
  if (s === 'good' || s === 'strong') return 'bg-green-500/20 text-green-400'
  if (s === 'needs improvement') return 'bg-yellow-500/20 text-yellow-400'
  if (s === 'weak' || s === 'critical') return 'bg-red-500/20 text-red-400'
  return 'bg-muted text-muted-foreground'
}

// ---- ErrorBoundary ----
class InlineErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props)
    this.state = { hasError: false, error: '' }
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message }
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-xl font-semibold mb-2">Something went wrong</h2>
            <p className="text-muted-foreground mb-4 text-sm">{this.state.error}</p>
            <button onClick={() => this.setState({ hasError: false, error: '' })} className="px-4 py-2 bg-primary text-primary-foreground rounded-xl text-sm">
              Try again
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

// ---- Skeleton Components ----
function SkeletonCard() {
  return (
    <div className="bg-card border border-border rounded-xl p-5 animate-pulse">
      <div className="h-4 bg-muted rounded w-1/3 mb-3" />
      <div className="h-8 bg-muted rounded w-1/2 mb-2" />
      <div className="h-3 bg-muted rounded w-2/3" />
    </div>
  )
}

function SkeletonList() {
  return (
    <div className="space-y-3 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div key={i} className="bg-card border border-border rounded-xl p-4">
          <div className="h-4 bg-muted rounded w-2/3 mb-2" />
          <div className="h-3 bg-muted rounded w-1/2" />
        </div>
      ))}
    </div>
  )
}

// ---- Sidebar Nav ----
function Sidebar({ activeScreen, setActiveScreen }: { activeScreen: string; setActiveScreen: (s: string) => void }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: RiDashboardLine },
    { id: 'prepplan', label: 'Prep Plan', icon: RiCalendarLine },
    { id: 'advisor', label: 'Ask Advisor', icon: RiChat3Line },
    { id: 'settings', label: 'Settings', icon: RiSettings4Line },
  ]

  return (
    <div className="w-16 lg:w-56 h-screen flex-shrink-0 border-r border-border flex flex-col" style={{ background: 'hsl(231, 18%, 12%)' }}>
      <div className="p-3 lg:p-5 flex items-center gap-2 border-b border-border">
        <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'hsl(265, 89%, 72%)' }}>
          <RiSparklingLine className="text-white text-sm" />
        </div>
        <span className="hidden lg:block font-bold text-sm tracking-tight text-foreground">PlacementPrep AI</span>
      </div>
      <nav className="flex-1 p-2 lg:p-3 space-y-1">
        {navItems.map((item) => {
          const isActive = activeScreen === item.id
          return (
            <button
              key={item.id}
              onClick={() => setActiveScreen(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'text-primary-foreground shadow-lg shadow-purple-500/20' : 'text-muted-foreground hover:text-foreground hover:bg-secondary'}`}
              style={isActive ? { background: 'hsl(265, 89%, 72%)' } : undefined}
            >
              <item.icon className="text-lg flex-shrink-0" />
              <span className="hidden lg:block">{item.label}</span>
            </button>
          )
        })}
      </nav>
      <div className="p-2 lg:p-3 border-t border-border">
        <div className="flex items-center gap-2 px-3 py-2">
          <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'hsl(265, 89%, 72%, 0.2)' }}>
            <RiUserLine className="text-xs" style={{ color: 'hsl(265, 89%, 72%)' }} />
          </div>
          <span className="hidden lg:block text-xs text-muted-foreground truncate">Student</span>
        </div>
      </div>
    </div>
  )
}

// ---- Header ----
function AppHeader({ profileName, sampleData, setSampleData }: { profileName: string; sampleData: boolean; setSampleData: (v: boolean) => void }) {
  return (
    <div className="h-14 border-b border-border flex items-center justify-between px-4 lg:px-6 flex-shrink-0 bg-card">
      <h1 className="text-sm font-semibold tracking-tight text-foreground">PlacementPrep AI</h1>
      <div className="flex items-center gap-4">
        <label className="flex items-center gap-2 cursor-pointer">
          <span className="text-xs text-muted-foreground">Sample Data</span>
          <button
            onClick={() => setSampleData(!sampleData)}
            className={`relative w-9 h-5 rounded-full transition-colors duration-200 ${sampleData ? '' : 'bg-muted'}`}
            style={sampleData ? { background: 'hsl(265, 89%, 72%)' } : undefined}
          >
            <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200 ${sampleData ? 'translate-x-4' : 'translate-x-0.5'}`} />
          </button>
        </label>
        <button className="relative p-2 rounded-xl hover:bg-secondary transition-colors">
          <RiNotification3Line className="text-lg text-muted-foreground" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full flex items-center justify-center" style={{ background: 'hsl(265, 89%, 72%, 0.2)' }}>
            <RiUserLine className="text-xs" style={{ color: 'hsl(265, 89%, 72%)' }} />
          </div>
          <span className="text-xs font-medium text-foreground hidden sm:block">{profileName || 'Student'}</span>
        </div>
      </div>
    </div>
  )
}

// ---- Stat Card ----
function StatCard({ icon: Icon, label, value, subtext, color }: { icon: React.ComponentType<any>; label: string; value: string | number; subtext: string; color: string }) {
  return (
    <div className="bg-card border border-border rounded-xl p-5 transition-all duration-300 hover:shadow-lg hover:shadow-purple-500/10">
      <div className="flex items-start justify-between mb-3">
        <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{label}</span>
        <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${color}20` }}>
          <Icon style={{ color }} className="text-base" />
        </div>
      </div>
      <div className="text-2xl font-bold tracking-tight text-foreground">{value}</div>
      <p className="text-xs text-muted-foreground mt-1">{subtext}</p>
    </div>
  )
}

// ---- Readiness Score Ring ----
function ReadinessRing({ score }: { score: number }) {
  const safeScore = typeof score === 'number' ? Math.min(100, Math.max(0, score)) : 0
  const circumference = 2 * Math.PI * 40
  const strokeDashoffset = circumference - (safeScore / 100) * circumference
  const color = safeScore >= 75 ? 'hsl(135, 94%, 60%)' : safeScore >= 50 ? 'hsl(31, 100%, 65%)' : 'hsl(0, 100%, 62%)'

  return (
    <div className="relative w-28 h-28 flex-shrink-0">
      <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r="40" fill="none" stroke="hsl(232, 16%, 28%)" strokeWidth="8" />
        <circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} className="transition-all duration-1000" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold tracking-tight" style={{ color }}>{safeScore}</span>
        <span className="text-[10px] text-muted-foreground">/ 100</span>
      </div>
    </div>
  )
}

// ---- Dashboard Screen ----
function DashboardScreen({
  data,
  loading,
  error,
  onGenerate,
  sampleData,
}: {
  data: ManagerResponse | null
  loading: boolean
  error: string | null
  onGenerate: () => void
  sampleData: boolean
}) {
  const displayData = sampleData ? SAMPLE_MANAGER_RESPONSE : data
  const calendar = Array.isArray(displayData?.placement_calendar) ? displayData.placement_calendar : []
  const skills = Array.isArray(displayData?.skill_radar) ? displayData.skill_radar : []
  const insights = Array.isArray(displayData?.key_insights) ? displayData.key_insights : []
  const actions = Array.isArray(displayData?.next_actions) ? displayData.next_actions : []
  const weeklyPlan = Array.isArray(displayData?.weekly_plan) ? displayData.weekly_plan : []
  const codingStats = displayData?.coding_stats
  const readiness = displayData?.overall_readiness_score ?? 0
  const weakAreas = skills.filter((s) => (s?.score ?? 0) < 60).length

  const hasData = displayData !== null

  return (
    <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-5">
      {/* Error */}
      {error && (
        <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 flex items-start gap-3">
          <RiAlertLine className="text-red-400 text-lg flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium text-red-400">Failed to generate prep plan</p>
            <p className="text-xs text-red-400/70 mt-1">{error}</p>
          </div>
          <button onClick={onGenerate} className="text-xs px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors">Retry</button>
        </div>
      )}

      {/* Stat Cards */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard icon={RiBriefcaseLine} label="Upcoming Drives" value={hasData ? calendar.length : '--'} subtext={hasData ? `${calendar.filter((c) => (c?.urgency ?? '').toLowerCase() === 'high').length} high urgency` : 'Generate plan to see'} color="hsl(191, 97%, 70%)" />
          <StatCard icon={RiFireLine} label="Coding Streak" value={hasData ? `${codingStats?.current_streak ?? 0} days` : '--'} subtext={hasData ? `${codingStats?.total_commits ?? 0} total commits` : 'Generate plan to see'} color="hsl(31, 100%, 65%)" />
          <StatCard icon={RiAlertLine} label="Weak Areas" value={hasData ? weakAreas : '--'} subtext={hasData ? `${skills.length} skills assessed` : 'Generate plan to see'} color="hsl(0, 100%, 62%)" />
        </div>
      )}

      {/* Main Content */}
      {!hasData && !loading ? (
        <div className="bg-card border border-border rounded-xl p-8 lg:p-12 text-center">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'hsl(265, 89%, 72%, 0.15)' }}>
            <RiSparklingLine className="text-2xl" style={{ color: 'hsl(265, 89%, 72%)' }} />
          </div>
          <h3 className="text-lg font-bold tracking-tight text-foreground mb-2">Generate Your Placement Prep Plan</h3>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-6 leading-relaxed">
            The AI coordinator will analyze your Gmail for placement drives and your GitHub for coding activity, then create a personalized weekly preparation plan.
          </p>
          <button
            onClick={onGenerate}
            disabled={loading}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-primary-foreground transition-all duration-200 hover:shadow-lg hover:shadow-purple-500/25 active:scale-95"
            style={{ background: 'hsl(265, 89%, 72%)' }}
          >
            <RiSparklingLine className="text-base" />
            Generate Prep Plan
          </button>
          <p className="text-xs text-muted-foreground mt-4">This may take a minute as the AI analyzes your data</p>
        </div>
      ) : loading ? (
        <div className="bg-card border border-border rounded-xl p-8 text-center">
          <RiLoader4Line className="animate-spin text-3xl mx-auto mb-4" style={{ color: 'hsl(265, 89%, 72%)' }} />
          <h3 className="text-sm font-semibold text-foreground mb-1">Generating Your Prep Plan</h3>
          <p className="text-xs text-muted-foreground">Analyzing emails and GitHub activity...</p>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 mt-6">
            <div className="lg:col-span-3">
              <SkeletonList />
            </div>
            <div className="lg:col-span-2">
              <SkeletonCard />
            </div>
          </div>
        </div>
      ) : hasData ? (
        <>
          {/* Readiness + Insights */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-5">
              <ReadinessRing score={readiness} />
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-1">Overall Readiness</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {readiness >= 75 ? 'Great progress! Keep up the momentum.' : readiness >= 50 ? 'Getting there. Focus on weak areas.' : 'Needs significant improvement. Follow the weekly plan.'}
                </p>
              </div>
            </div>
            <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5">
              <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <RiStarLine style={{ color: 'hsl(31, 100%, 65%)' }} />
                Key Insights
              </h4>
              <ul className="space-y-2">
                {insights.map((insight, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: 'hsl(265, 89%, 72%)' }} />
                    {insight}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Calendar + Skills */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            {/* Placement Calendar */}
            <div className="lg:col-span-3 bg-card border border-border rounded-xl p-5">
              <h4 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <RiCalendarLine style={{ color: 'hsl(191, 97%, 70%)' }} />
                Placement Calendar
              </h4>
              {calendar.length === 0 ? (
                <p className="text-xs text-muted-foreground">No upcoming drives found.</p>
              ) : (
                <div className="space-y-3">
                  {calendar.map((item, i) => (
                    <div key={i} className="bg-secondary/50 border border-border rounded-xl p-4 flex items-center justify-between gap-4 transition-all duration-200 hover:bg-secondary">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <RiBuilding2Line className="text-sm text-muted-foreground flex-shrink-0" />
                          <span className="text-sm font-semibold text-foreground truncate">{item?.company ?? 'Unknown'}</span>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full border font-medium ${getUrgencyColor(item?.urgency ?? '')}`}>{item?.urgency ?? 'N/A'}</span>
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                          <span>{item?.role ?? 'N/A'}</span>
                          <span>{item?.date ?? 'TBD'}</span>
                          <span>{item?.eligibility ?? ''}</span>
                        </div>
                      </div>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${(item?.status ?? '').toLowerCase() === 'open' ? 'bg-green-500/20 text-green-400' : 'bg-muted text-muted-foreground'}`}>
                        {item?.status ?? 'Unknown'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Skill Radar */}
            <div className="lg:col-span-2 bg-card border border-border rounded-xl p-5">
              <h4 className="text-sm font-semibold text-foreground mb-4 flex items-center gap-2">
                <RiCodeLine style={{ color: 'hsl(265, 89%, 72%)' }} />
                Skill Proficiency
              </h4>
              {skills.length === 0 ? (
                <p className="text-xs text-muted-foreground">No skills assessed yet.</p>
              ) : (
                <div className="space-y-4">
                  {skills.map((skill, i) => (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-medium text-foreground truncate mr-2">{skill?.skill ?? 'Unknown'}</span>
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${getStatusBadgeColor(skill?.status ?? '')}`}>{skill?.status ?? 'N/A'}</span>
                          <span className="text-xs font-semibold text-foreground w-8 text-right">{skill?.score ?? 0}</span>
                        </div>
                      </div>
                      <div className={`h-2 rounded-full ${getScoreBarBg(skill?.score ?? 0)}`}>
                        <div className={`h-full rounded-full transition-all duration-700 ${getScoreColor(skill?.score ?? 0)}`} style={{ width: `${skill?.score ?? 0}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Coding Stats */}
              {codingStats && (
                <div className="mt-5 pt-4 border-t border-border">
                  <h5 className="text-xs font-semibold text-foreground mb-3 flex items-center gap-1.5">
                    <RiGithubFill className="text-sm" />
                    Coding Activity
                  </h5>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="text-center">
                      <div className="text-lg font-bold text-foreground">{codingStats?.total_repos ?? 0}</div>
                      <div className="text-[10px] text-muted-foreground">Repos</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-foreground">{codingStats?.total_commits ?? 0}</div>
                      <div className="text-[10px] text-muted-foreground">Commits</div>
                    </div>
                  </div>
                  {Array.isArray(codingStats?.top_languages) && codingStats.top_languages.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {codingStats.top_languages.map((lang, i) => (
                        <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary text-muted-foreground">{lang}</span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Next Actions + Weekly Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="bg-card border border-border rounded-xl p-5">
              <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <RiCheckLine style={{ color: 'hsl(135, 94%, 60%)' }} />
                Next Actions
              </h4>
              <ul className="space-y-2">
                {actions.map((action, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
                    <span className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0 mt-0.5 bg-secondary">
                      <RiArrowDownSLine className="text-[10px]" style={{ color: 'hsl(135, 94%, 60%)' }} />
                    </span>
                    {action}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-card border border-border rounded-xl p-5">
              <h4 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
                <RiCalendarLine style={{ color: 'hsl(326, 100%, 68%)' }} />
                Weekly Plan Summary
              </h4>
              {weeklyPlan.length === 0 ? (
                <p className="text-xs text-muted-foreground">No weekly plan generated yet.</p>
              ) : (
                <div className="space-y-2">
                  {weeklyPlan.map((week, i) => (
                    <div key={i} className="flex items-center gap-3 bg-secondary/50 rounded-xl px-4 py-3">
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold" style={{ background: 'hsl(265, 89%, 72%, 0.2)', color: 'hsl(265, 89%, 72%)' }}>
                        W{week?.week_number ?? i + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-foreground truncate">{week?.theme ?? 'Untitled'}</div>
                        <div className="text-[10px] text-muted-foreground">{week?.milestone ?? ''}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Regenerate button */}
          <div className="flex justify-center pt-2">
            <button
              onClick={onGenerate}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-xs text-foreground bg-secondary border border-border transition-all duration-200 hover:bg-muted active:scale-95"
            >
              <RiSparklingLine className="text-sm" style={{ color: 'hsl(265, 89%, 72%)' }} />
              Regenerate Plan
            </button>
          </div>
        </>
      ) : null}
    </div>
  )
}

// ---- Prep Plan Screen ----
function PrepPlanScreen({ data, sampleData }: { data: ManagerResponse | null; sampleData: boolean }) {
  const displayData = sampleData ? SAMPLE_MANAGER_RESPONSE : data
  const weeklyPlan = Array.isArray(displayData?.weekly_plan) ? displayData.weekly_plan : []
  const [expandedWeek, setExpandedWeek] = useState<number | null>(0)
  const [checkedTasks, setCheckedTasks] = useState<Record<string, boolean>>({})

  useEffect(() => {
    try {
      const stored = localStorage.getItem('placementprep_checked_tasks')
      if (stored) setCheckedTasks(JSON.parse(stored))
    } catch { /* ignore */ }
  }, [])

  const toggleTask = useCallback((key: string) => {
    setCheckedTasks((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      try { localStorage.setItem('placementprep_checked_tasks', JSON.stringify(next)) } catch { /* ignore */ }
      return next
    })
  }, [])

  if (weeklyPlan.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto p-4 lg:p-6">
        <div className="bg-card border border-border rounded-xl p-8 lg:p-12 text-center">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-4" style={{ background: 'hsl(265, 89%, 72%, 0.15)' }}>
            <RiCalendarLine className="text-xl" style={{ color: 'hsl(265, 89%, 72%)' }} />
          </div>
          <h3 className="text-lg font-bold tracking-tight text-foreground mb-2">No Prep Plan Yet</h3>
          <p className="text-sm text-muted-foreground max-w-sm mx-auto leading-relaxed">
            Head to the Dashboard and click &quot;Generate Prep Plan&quot; to create your personalized weekly schedule.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold tracking-tight text-foreground">Weekly Preparation Plan</h2>
        <span className="text-xs text-muted-foreground">{weeklyPlan.length} weeks</span>
      </div>
      {weeklyPlan.map((week, wi) => {
        const isExpanded = expandedWeek === wi
        const days = Array.isArray(week?.days) ? week.days : []
        const completedDays = days.filter((_, di) => checkedTasks[`w${wi}-d${di}`]).length

        return (
          <div key={wi} className="bg-card border border-border rounded-xl overflow-hidden transition-all duration-300">
            <button
              onClick={() => setExpandedWeek(isExpanded ? null : wi)}
              className="w-full flex items-center justify-between p-5 text-left hover:bg-secondary/50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold" style={{ background: 'hsl(265, 89%, 72%, 0.2)', color: 'hsl(265, 89%, 72%)' }}>
                  W{week?.week_number ?? wi + 1}
                </div>
                <div>
                  <div className="text-sm font-semibold text-foreground">{week?.theme ?? 'Untitled Week'}</div>
                  <div className="text-[10px] text-muted-foreground mt-0.5">{completedDays}/{days.length} days completed</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="hidden sm:block">
                  <div className="w-20 h-1.5 rounded-full bg-muted">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${days.length > 0 ? (completedDays / days.length) * 100 : 0}%`, background: 'hsl(135, 94%, 60%)' }} />
                  </div>
                </div>
                {isExpanded ? <RiArrowUpSLine className="text-lg text-muted-foreground" /> : <RiArrowDownSLine className="text-lg text-muted-foreground" />}
              </div>
            </button>
            {isExpanded && (
              <div className="border-t border-border p-4 lg:p-5 space-y-3">
                {week?.milestone && (
                  <div className="bg-secondary/50 rounded-xl px-4 py-2.5 text-xs text-muted-foreground flex items-center gap-2">
                    <RiStarLine style={{ color: 'hsl(31, 100%, 65%)' }} className="flex-shrink-0" />
                    <span>Milestone: <strong className="text-foreground">{week.milestone}</strong></span>
                  </div>
                )}
                {days.map((day, di) => {
                  const taskKey = `w${wi}-d${di}`
                  const isChecked = checkedTasks[taskKey] ?? false
                  return (
                    <div key={di} className={`border border-border rounded-xl p-4 transition-all duration-200 ${isChecked ? 'bg-green-500/5 border-green-500/20' : 'bg-secondary/30'}`}>
                      <div className="flex items-start gap-3">
                        <button
                          onClick={() => toggleTask(taskKey)}
                          className={`w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all duration-200 ${isChecked ? 'border-green-500 bg-green-500' : 'border-muted-foreground/30 hover:border-muted-foreground/60'}`}
                        >
                          {isChecked && <RiCheckLine className="text-white text-xs" />}
                        </button>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                            <span className="text-xs font-bold text-foreground">{day?.day ?? 'Day'}</span>
                            <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: 'hsl(265, 89%, 72%, 0.15)', color: 'hsl(265, 89%, 72%)' }}>
                              {day?.topic ?? 'Topic'}
                            </span>
                            {(day?.estimated_hours ?? 0) > 0 && (
                              <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                                <RiTimeLine className="text-[10px]" />
                                {day.estimated_hours}h
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed mb-1.5">{day?.tasks ?? ''}</p>
                          {day?.resources && (
                            <div className="flex items-center gap-1.5 text-[10px] text-muted-foreground">
                              <RiBookOpenLine className="flex-shrink-0" style={{ color: 'hsl(191, 97%, 70%)' }} />
                              <span>{day.resources}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ---- Ask Advisor Screen ----
function AdvisorScreen({ sampleData, setActiveAgentId }: { sampleData: boolean; setActiveAgentId: (id: string | null) => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const displayMessages = sampleData && messages.length === 0 ? SAMPLE_CHAT_MESSAGES : messages

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [displayMessages, loading])

  const quickActions = [
    'Explain my weak areas',
    'Interview tips for tech companies',
    'What to study this week',
    'How to prepare for system design',
  ]

  const sendMessage = useCallback(async (text: string) => {
    if (!text.trim()) return
    const userMsg: ChatMessage = {
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setLoading(true)
    setError(null)
    setActiveAgentId(ADVISOR_AGENT_ID)

    try {
      const result = await callAIAgent(text.trim(), ADVISOR_AGENT_ID)
      setActiveAgentId(null)

      if (result?.success) {
        const parsed = parseAgentResponse(result)
        const advisorMsg: ChatMessage = {
          role: 'advisor',
          content: parsed?.message ?? result?.response?.message ?? 'I received your question. Let me think about that.',
          suggestions: Array.isArray(parsed?.suggestions) ? parsed.suggestions : [],
          resources: Array.isArray(parsed?.resources) ? parsed.resources : [],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
        setMessages((prev) => [...prev, advisorMsg])
      } else {
        setError(result?.error ?? 'Failed to get response from advisor')
      }
    } catch (err) {
      setActiveAgentId(null)
      setError(err instanceof Error ? err.message : 'Network error')
    } finally {
      setLoading(false)
    }
  }, [setActiveAgentId])

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage(input)
    }
  }, [input, sendMessage])

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Chat Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-4">
        {displayMessages.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4" style={{ background: 'hsl(265, 89%, 72%, 0.15)' }}>
              <RiRobotLine className="text-xl" style={{ color: 'hsl(265, 89%, 72%)' }} />
            </div>
            <h3 className="text-base font-bold tracking-tight text-foreground mb-1">Prep Advisor</h3>
            <p className="text-xs text-muted-foreground max-w-sm leading-relaxed mb-6">
              Ask me anything about your placement preparation. I can explain concepts, suggest resources, and provide interview tips.
            </p>
            <div className="flex flex-wrap gap-2 justify-center max-w-lg">
              {quickActions.map((action, i) => (
                <button
                  key={i}
                  onClick={() => sendMessage(action)}
                  className="text-xs px-3.5 py-2 rounded-xl border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-200"
                >
                  {action}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {displayMessages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className="max-w-[85%] lg:max-w-[70%]">
                  {msg.role === 'advisor' && (
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <div className="w-5 h-5 rounded-md flex items-center justify-center" style={{ background: 'hsl(265, 89%, 72%, 0.2)' }}>
                        <RiRobotLine className="text-[10px]" style={{ color: 'hsl(265, 89%, 72%)' }} />
                      </div>
                      <span className="text-[10px] font-medium text-muted-foreground">Prep Advisor</span>
                      <span className="text-[10px] text-muted-foreground/50">{msg.timestamp}</span>
                    </div>
                  )}
                  <div className={`rounded-xl px-4 py-3 ${msg.role === 'user' ? 'text-primary-foreground text-sm' : 'bg-card border border-border text-sm text-foreground'}`} style={msg.role === 'user' ? { background: 'hsl(265, 89%, 72%)' } : undefined}>
                    {msg.role === 'advisor' ? renderMarkdown(msg.content) : <p>{msg.content}</p>}
                  </div>
                  {msg.role === 'user' && (
                    <div className="flex justify-end mt-1">
                      <span className="text-[10px] text-muted-foreground/50">{msg.timestamp}</span>
                    </div>
                  )}
                  {/* Suggestions */}
                  {msg.role === 'advisor' && Array.isArray(msg.suggestions) && msg.suggestions.length > 0 && (
                    <div className="mt-2 bg-card border border-border rounded-xl p-3">
                      <h5 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Suggestions</h5>
                      <ul className="space-y-1.5">
                        {msg.suggestions.map((s, si) => (
                          <li key={si} className="flex items-start gap-2 text-xs text-muted-foreground leading-relaxed">
                            <RiCheckLine className="text-[10px] mt-1 flex-shrink-0" style={{ color: 'hsl(135, 94%, 60%)' }} />
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {/* Resources */}
                  {msg.role === 'advisor' && Array.isArray(msg.resources) && msg.resources.length > 0 && (
                    <div className="mt-2 bg-card border border-border rounded-xl p-3">
                      <h5 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">Resources</h5>
                      <div className="space-y-2">
                        {msg.resources.map((r, ri) => (
                          <a key={ri} href={r?.url ?? '#'} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-xs group hover:bg-secondary/50 rounded-lg px-2 py-1.5 transition-colors -mx-1">
                            <RiBookOpenLine className="text-sm flex-shrink-0" style={{ color: 'hsl(191, 97%, 70%)' }} />
                            <span className="flex-1 text-foreground group-hover:underline truncate">{r?.title ?? 'Resource'}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">{r?.type ?? 'Link'}</span>
                            <RiExternalLinkLine className="text-[10px] text-muted-foreground flex-shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-card border border-border rounded-xl px-4 py-3 flex items-center gap-2">
                  <RiLoader4Line className="animate-spin text-sm" style={{ color: 'hsl(265, 89%, 72%)' }} />
                  <span className="text-xs text-muted-foreground">Advisor is thinking...</span>
                </div>
              </div>
            )}
          </>
        )}
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-3 flex items-center gap-2">
            <RiAlertLine className="text-red-400 text-sm flex-shrink-0" />
            <span className="text-xs text-red-400 flex-1">{error}</span>
            <button onClick={() => setError(null)} className="text-[10px] text-red-400 underline">Dismiss</button>
          </div>
        )}
      </div>

      {/* Quick Actions (when messages exist) */}
      {displayMessages.length > 0 && !loading && (
        <div className="px-4 lg:px-6 pb-2">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {quickActions.map((action, i) => (
              <button
                key={i}
                onClick={() => sendMessage(action)}
                className="text-[10px] px-3 py-1.5 rounded-lg border border-border bg-card text-muted-foreground hover:text-foreground hover:bg-secondary transition-all duration-200 whitespace-nowrap flex-shrink-0"
              >
                {action}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="p-4 lg:px-6 border-t border-border bg-card">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about your placement prep..."
            disabled={loading}
            className="flex-1 bg-secondary border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring disabled:opacity-50"
          />
          <button
            onClick={() => sendMessage(input)}
            disabled={loading || !input.trim()}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-primary-foreground transition-all duration-200 hover:shadow-lg hover:shadow-purple-500/25 active:scale-95 disabled:opacity-50 disabled:shadow-none"
            style={{ background: 'hsl(265, 89%, 72%)' }}
          >
            {loading ? <RiLoader4Line className="animate-spin text-sm" /> : <RiSendPlaneFill className="text-sm" />}
          </button>
        </div>
      </div>
    </div>
  )
}

// ---- Settings Screen ----
function SettingsScreen() {
  const [profile, setProfile] = useState<ProfileData>({
    name: '',
    college: '',
    targetCompanies: '',
    preferredLanguages: '',
  })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    try {
      const stored = localStorage.getItem('placementprep_profile')
      if (stored) setProfile(JSON.parse(stored))
    } catch { /* ignore */ }
  }, [])

  const saveProfile = useCallback(() => {
    try {
      localStorage.setItem('placementprep_profile', JSON.stringify(profile))
      setSaved(true)
      const timer = setTimeout(() => setSaved(false), 2000)
      return () => clearTimeout(timer)
    } catch { /* ignore */ }
  }, [profile])

  return (
    <div className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-5">
      <h2 className="text-lg font-bold tracking-tight text-foreground">Settings</h2>

      {/* Integration Status */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Integrations</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-red-500/10">
              <RiMailLine className="text-lg text-red-400" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-foreground">Gmail</div>
              <div className="text-[10px] text-muted-foreground">Email analysis for placement drives</div>
            </div>
            <span className="text-[10px] px-2.5 py-1 rounded-full bg-green-500/20 text-green-400 font-medium">Connected</span>
          </div>
          <div className="bg-card border border-border rounded-xl p-5 flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-muted">
              <RiGithubFill className="text-lg text-foreground" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-foreground">GitHub</div>
              <div className="text-[10px] text-muted-foreground">Coding activity analysis</div>
            </div>
            <span className="text-[10px] px-2.5 py-1 rounded-full bg-green-500/20 text-green-400 font-medium">Connected</span>
          </div>
        </div>
      </div>

      {/* Profile */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Profile</h3>
        <div className="bg-card border border-border rounded-xl p-5 space-y-4">
          <div>
            <label className="block text-xs font-medium text-foreground mb-1.5">Full Name</label>
            <input
              type="text"
              value={profile.name}
              onChange={(e) => setProfile((prev) => ({ ...prev, name: e.target.value }))}
              placeholder="John Doe"
              className="w-full bg-secondary border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground mb-1.5">College / University</label>
            <input
              type="text"
              value={profile.college}
              onChange={(e) => setProfile((prev) => ({ ...prev, college: e.target.value }))}
              placeholder="IIT Bombay"
              className="w-full bg-secondary border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground mb-1.5">Target Companies</label>
            <input
              type="text"
              value={profile.targetCompanies}
              onChange={(e) => setProfile((prev) => ({ ...prev, targetCompanies: e.target.value }))}
              placeholder="Google, Microsoft, Amazon"
              className="w-full bg-secondary border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-foreground mb-1.5">Preferred Languages</label>
            <input
              type="text"
              value={profile.preferredLanguages}
              onChange={(e) => setProfile((prev) => ({ ...prev, preferredLanguages: e.target.value }))}
              placeholder="Python, Java, C++"
              className="w-full bg-secondary border border-border rounded-xl px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={saveProfile}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-sm text-primary-foreground transition-all duration-200 hover:shadow-lg hover:shadow-purple-500/25 active:scale-95"
              style={{ background: 'hsl(265, 89%, 72%)' }}
            >
              Save Profile
            </button>
            {saved && (
              <span className="text-xs text-green-400 flex items-center gap-1">
                <RiCheckLine className="text-sm" />
                Saved successfully
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Agent Info */}
      <div>
        <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">AI Agents</h3>
        <div className="bg-card border border-border rounded-xl p-5">
          <div className="space-y-3">
            {AGENTS.map((agent) => (
              <div key={agent.id} className="flex items-center gap-3">
                <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-xs font-medium text-foreground">{agent.name}</span>
                  <span className="text-[10px] text-muted-foreground ml-2">{agent.purpose}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ---- Agent Status Bar ----
function AgentStatusBar({ activeAgentId }: { activeAgentId: string | null }) {
  if (!activeAgentId) return null
  const agent = AGENTS.find((a) => a.id === activeAgentId)
  return (
    <div className="px-4 lg:px-6 py-2 border-t border-border bg-card flex items-center gap-2">
      <RiLoader4Line className="animate-spin text-sm" style={{ color: 'hsl(265, 89%, 72%)' }} />
      <span className="text-[10px] text-muted-foreground">
        {agent ? `${agent.name} is processing...` : 'Agent processing...'}
      </span>
    </div>
  )
}

// ---- Main Page ----
export default function Page() {
  const [activeScreen, setActiveScreen] = useState('dashboard')
  const [sampleData, setSampleData] = useState(false)
  const [managerData, setManagerData] = useState<ManagerResponse | null>(null)
  const [managerLoading, setManagerLoading] = useState(false)
  const [managerError, setManagerError] = useState<string | null>(null)
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [profileName, setProfileName] = useState('')

  useEffect(() => {
    try {
      const stored = localStorage.getItem('placementprep_profile')
      if (stored) {
        const p = JSON.parse(stored)
        if (p?.name) setProfileName(p.name)
      }
    } catch { /* ignore */ }
  }, [])

  const generatePrepPlan = useCallback(async () => {
    setManagerLoading(true)
    setManagerError(null)
    setActiveAgentId(MANAGER_AGENT_ID)

    try {
      const result = await callAIAgent(
        'Analyze my Gmail for placement drives and my GitHub for coding activity, then generate a comprehensive weekly preparation plan.',
        MANAGER_AGENT_ID
      )
      setActiveAgentId(null)

      if (result?.success) {
        const parsed = parseAgentResponse(result)
        if (parsed) {
          setManagerData(parsed as ManagerResponse)
        } else {
          setManagerError('Could not parse the coordinator response. Please try again.')
        }
      } else {
        setManagerError(result?.error ?? 'Failed to generate prep plan. Please try again.')
      }
    } catch (err) {
      setActiveAgentId(null)
      setManagerError(err instanceof Error ? err.message : 'Network error occurred.')
    } finally {
      setManagerLoading(false)
    }
  }, [])

  return (
    <InlineErrorBoundary>
      <div className="min-h-screen flex bg-background text-foreground font-sans">
        <Sidebar activeScreen={activeScreen} setActiveScreen={setActiveScreen} />
        <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
          <AppHeader profileName={profileName} sampleData={sampleData} setSampleData={setSampleData} />
          {activeScreen === 'dashboard' && (
            <DashboardScreen
              data={managerData}
              loading={managerLoading}
              error={managerError}
              onGenerate={generatePrepPlan}
              sampleData={sampleData}
            />
          )}
          {activeScreen === 'prepplan' && (
            <PrepPlanScreen data={managerData} sampleData={sampleData} />
          )}
          {activeScreen === 'advisor' && (
            <AdvisorScreen
              sampleData={sampleData}
              setActiveAgentId={setActiveAgentId}
            />
          )}
          {activeScreen === 'settings' && <SettingsScreen />}
          <AgentStatusBar activeAgentId={activeAgentId} />
        </div>
      </div>
    </InlineErrorBoundary>
  )
}

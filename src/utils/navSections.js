import {
  LayoutDashboard,
  BarChart3,
  UserPlus,
  GraduationCap,
  School,
  Users,
  Package,
  Boxes,
  BookOpen,
  UserCog,
  UserCheck,
  ClipboardList,
  FileBadge,
  ShieldAlert,
  Award,
  Trophy,
  Wallet,
  Receipt,
  Landmark,
  LifeBuoy,
  MessageSquareWarning,
  FolderOpen,
  UsersRound,
  CircleUser,
  Settings,
  Info,
  Megaphone,
  CalendarDays,
  CalendarRange,
  NotebookPen,
  BookMarked,
  RefreshCw,
  BadgeIndianRupee,
} from "lucide-react"

export const NAV = [
  {
    section: "Overview",
    items: [
      {
        to: "/",
        label: "Dashboard",
        icon: LayoutDashboard,
        roles: ["admin", "clerk", "supervisor", "teacher"],
      },
      {
        to: "/portal",
        label: "My Dashboard",
        icon: LayoutDashboard,
        roles: ["student", "parent"],
      },
      {
        to: "/reports",
        label: "Reports",
        icon: BarChart3,
        roles: ["admin", "clerk", "supervisor"],
      },
    ],
  },
  {
    section: "Records",
    items: [
      {
        to: "/admissions",
        label: "Admissions",
        icon: UserPlus,
        roles: ["admin", "clerk", "supervisor"],
      },
      {
        to: "/students",
        label: "Students",
        icon: GraduationCap,
        roles: ["admin", "clerk", "supervisor", "teacher"],
      },
      {
        to: "/classes",
        label: "Classes & Sections",
        icon: School,
        roles: ["admin", "clerk", "supervisor"],
      },
      {
        to: "/parents",
        label: "Parents",
        icon: UsersRound,
        roles: ["admin", "clerk", "supervisor"],
      },
      {
        to: "/assets",
        label: "Assets",
        icon: Package,
        roles: ["admin", "clerk", "supervisor"],
      },
      {
        to: "/inventory",
        label: "Stock / Inventory",
        icon: Boxes,
        roles: ["admin", "clerk", "supervisor"],
      },
      {
        to: "/subjects",
        label: "Subjects",
        icon: BookOpen,
        roles: ["admin", "clerk", "supervisor"],
      },
      {
        to: "/teachers",
        label: "Teachers",
        icon: UserCog,
        roles: ["admin", "clerk", "supervisor"],
      },
      {
        to: "/substitutes",
        label: "Substitutes",
        icon: RefreshCw,
        roles: ["admin", "clerk", "supervisor"],
      },
    ],
  },
  {
    section: "Daily",
    items: [
      {
        to: "/timetable",
        label: "Timetable",
        icon: CalendarRange,
        roles: ["admin", "clerk", "supervisor", "teacher", "student", "parent"],
      },
      {
        to: "/attendance",
        label: "Attendance",
        icon: UserCheck,
        roles: ["admin", "clerk", "supervisor", "teacher"],
      },
      {
        to: "/notices",
        label: "School Notices",
        icon: Megaphone,
        roles: ["admin", "clerk", "supervisor", "teacher", "student", "parent"],
      },
      {
        to: "/calendar",
        label: "Calendar",
        icon: CalendarDays,
        roles: ["admin", "clerk", "supervisor", "teacher", "student", "parent"],
      },
      {
        to: "/logbook",
        label: "Teaching Logbook",
        icon: BookMarked,
        roles: ["admin", "supervisor", "teacher"],
      },
    ],
  },
  {
    section: "Academic",
    items: [
      {
        to: "/discipline",
        label: "Discipline",
        icon: ShieldAlert,
        roles: ["admin", "clerk", "supervisor", "teacher"],
        badgeKey: "openIncidents",
      },
      {
        to: "/conduct",
        label: "Conduct",
        icon: Award,
        roles: ["admin", "clerk", "supervisor", "teacher"],
      },
      {
        to: "/activities",
        label: "Activities",
        icon: Trophy,
        roles: ["admin", "clerk", "supervisor", "teacher"],
      },
      {
        to: "/ptm",
        label: "PTM",
        icon: UsersRound,
        roles: ["admin", "clerk", "supervisor", "teacher", "parent"],
      },
    ],
  },
  {
    section: "Exam",
    items: [
      {
        to: "/exams",
        label: "Exams",
        icon: ClipboardList,
        roles: ["admin", "clerk", "supervisor", "teacher"],
      },
      {
        to: "/marks",
        label: "Results / Marks",
        icon: Award,
        roles: ["admin", "clerk", "supervisor", "teacher"],
      },
      {
        to: "/hall-tickets",
        label: "Hall Tickets",
        icon: FileBadge,
        roles: ["admin", "clerk", "supervisor", "student", "parent"],
      },
    ],
  },
  {
    section: "Finance",
    items: [
      {
        to: "/fees",
        label: "Fees Collection",
        icon: Wallet,
        roles: ["admin", "clerk", "supervisor"],
      },
      {
        to: "/payroll",
        label: "Payroll / Salary",
        icon: BadgeIndianRupee,
        roles: ["admin", "clerk", "supervisor", "teacher"],
      },
      {
        to: "/daily-accounts",
        label: "Daily Accounts",
        icon: Landmark,
        roles: ["admin", "clerk", "supervisor"],
      },
      {
        to: "/fee-structure",
        label: "Fee Structure",
        icon: Receipt,
        roles: ["admin", "clerk", "supervisor"],
      },
    ],
  },
  {
    section: "Support",
    items: [
      {
        to: "/helpdesk",
        label: "Helpdesk",
        icon: LifeBuoy,
        roles: ["admin", "clerk", "supervisor", "teacher", "student", "parent"],
        badgeKey: "openTickets",
      },
      {
        to: "/complaints",
        label: "Complaints",
        icon: MessageSquareWarning,
        roles: ["admin", "clerk", "supervisor", "teacher", "student", "parent"],
        badgeKey: "openComplaints",
      },
    ],
  },
  {
    section: "Administration",
    items: [
      {
        to: "/staffs",
        label: "Staff",
        icon: Users,
        roles: ["admin", "clerk", "supervisor", "teacher"],
      },
    ],
  },
  {
    section: "Profile",
    items: [
      {
        to: "/account",
        label: "My Account",
        icon: CircleUser,
        roles: ["admin", "clerk", "supervisor", "teacher", "student", "parent"],
      },
      { to: "/settings", label: "Settings", icon: Settings, roles: ["admin"] },
    ],
  },
]

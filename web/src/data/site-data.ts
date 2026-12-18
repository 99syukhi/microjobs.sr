import type { RoleCard } from "@/lib/types";

export const districts: string[] = [
  "Paramaribo",
  "Wanica",
  "Nickerie",
  "Commewijne",
  "Para",
  "Saramacca",
  "Coronie",
  "Marowijne",
];

export const roleCards: RoleCard[] = [
  {
    id: "role-hire",
    label: "Hire",
    description: "Post a role and review applicants",
    icon: "briefcase",
  },
  {
    id: "role-apply",
    label: "Apply",
    description: "Find work that fits your skills",
    icon: "layout-grid",
  },
  {
    id: "role-collaborate",
    label: "Collaborate",
    description: "Join a project team",
    icon: "users",
  },
  {
    id: "role-showcase",
    label: "Showcase",
    description: "Build your portfolio",
    icon: "sparkles",
  },
];

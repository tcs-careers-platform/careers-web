export const portals = [
  {
    id: "candidate",
    label: "Candidate",
    description:
      "Discover jobs, track applications and prepare for your next interview.",
    color: "#6239e6",
  },
  {
    id: "recruiter",
    label: "Recruiter",
    description:
      "Publish roles, run drives and move candidates through your pipeline.",
    color: "#1565c8",
  },
  {
    id: "manager",
    label: "Hiring manager",
    description: "Approve openings, review feedback and make hiring decisions.",
    color: "#8441bc",
  },
  {
    id: "interviewer",
    label: "Interviewer",
    description: "Prepare for upcoming interviews and submit your feedback.",
    color: "#087f77",
  },
  {
    id: "hr",
    label: "HR",
    description: "Manage offers, verification and the first day for new hires.",
    color: "#bd326e",
  },
  {
    id: "admin",
    label: "Administrator",
    description:
      "Monitor activity, configure the platform and review audit logs.",
    color: "#3e55b9",
  },
  {
    id: "support",
    label: "Support",
    description: "Respond to questions and resolve candidate requests.",
    color: "#a55018",
  },
];
export const findPortal = (id: string) => portals.find((p) => p.id === id);

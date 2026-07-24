// Mock data standing in for the ASP.NET Core REST API described in
// Nirvana-Durian-Rewards-Portal-Architecture.md — swap each export for a
// fetch() call against the real API once the backend is deployed.

export const currentUser = {
  fullName: "Tan Li Wen",
  nric: "880101-14-5566",
  memberId: "NDR-2021-004821",
  customerNumber: "CN-88201104",
  email: "liwen.tan@email.com",
  phone: "+60 12-345 6788",
  address: "12, Jalan Damansara Utama, 47400 Petaling Jaya",
  registrationDate: "2021-03-12",
};

export const bankAccount = {
  bankName: "Maybank",
  accountMask: "•••• 7231",
  status: "PENDING" as const,
};

export const approvalHistory = [
  { step: "Submitted for review", date: "2026-07-21", detail: "Bank Statement.pdf uploaded", state: "done" },
  { step: "Admin review in progress", date: null, detail: "Assigned to Compliance", state: "current" },
  { step: "Decision", date: null, detail: "Awaiting outcome", state: "pending" },
];

export const ghrSummary = {
  unitsHeld: 18420.0,
  rewardBalance: 6140.0,
  rewardStatus: "ACTIVE" as const,
  expiryDate: "2027-12-31",
};

export const ghrTransactions = [
  { date: "2026-07-14", type: "Reward Credit", description: "Q2 loyalty cycle", units: 340.0, amount: 420.0, balance: 6140.0 },
  { date: "2026-07-02", type: "Purchase", description: "500 unit purchase", units: 500.0, amount: 1250.0, balance: 5720.0 },
  { date: "2026-06-18", type: "Redemption", description: "Certificate redemption", units: -120.0, amount: -300.0, balance: 4470.0 },
  { date: "2026-06-05", type: "Reward Credit", description: "Q1 loyalty cycle", units: 280.0, amount: 350.0, balance: 4770.0 },
  { date: "2026-05-22", type: "Purchase", description: "300 unit purchase", units: 300.0, amount: 750.0, balance: 4420.0 },
];

export const announcements = [
  {
    title: "Double GHR Units This Season",
    description:
      "From now until 31 August, every qualifying purchase earns 2x Golden Harvest Reward units.",
    publishDate: "2026-07-01",
  },
];

export const notifications = [
  { title: "Bank information submitted for review", category: "Approval", date: "2026-07-21", read: false },
  { title: "June 2026 E-Statement is ready", category: "System", date: "2026-07-01", read: true },
  { title: "Reward credit applied — RM 420.00", category: "Reward", date: "2026-07-14", read: true },
];

export const certificates = [
  { number: "GHR-CERT-2026-00417", issueDate: "2026-06-14", status: "ACTIVE" as const },
  { number: "GHR-CERT-2025-00298", issueDate: "2025-11-02", status: "ACTIVE" as const },
  { number: "GHR-CERT-2024-00113", issueDate: "2024-08-19", status: "ACTIVE" as const },
  { number: "GHR-CERT-2023-00042", issueDate: "2023-05-07", status: "EXPIRED" as const },
];

export const statements = [
  { period: "June 2026", summary: "2 credits, 1 redemption", closingBalance: 6140.0 },
  { period: "May 2026", summary: "1 credit, 1 purchase", closingBalance: 4420.0 },
  { period: "April 2026", summary: "1 purchase", closingBalance: 3300.0 },
];

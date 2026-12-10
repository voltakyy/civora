import { IssueDetailClient } from "./IssueDetailClient";

export function generateStaticParams() {
  return Array.from({ length: 25 }, (_, i) => ({ id: `rep-${i + 1}` }));
}

export default function IssueDetailPage() {
  return <IssueDetailClient />;
}

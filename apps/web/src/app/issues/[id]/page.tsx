import { IssueDetailClient } from "./IssueDetailClient";

export function generateStaticParams() {
  return ["rep-1", "rep-2", "rep-3", "rep-4", "rep-5", "rep-6", "rep-7", "rep-8"].map((id) => ({
    id,
  }));
}

export default function IssueDetailPage() {
  return <IssueDetailClient />;
}

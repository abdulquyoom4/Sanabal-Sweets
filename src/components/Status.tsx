import { STATUS_LABEL } from "@/lib/shop";
const cls: Record<string, string> = {
  pending: "bg-amber-100 text-amber-800", confirmed: "bg-sky-100 text-sky-800", preparing: "bg-violet-100 text-violet-800",
  out_for_delivery: "bg-orange-100 text-orange-800", delivered: "bg-green/10 text-green", cancelled: "bg-rose/10 text-rose",
};
export default function Status({ s }: { s: string }) {
  return <span className={`chip ${cls[s] ?? "bg-ink/10"}`}>{STATUS_LABEL[s] ?? s}</span>;
}

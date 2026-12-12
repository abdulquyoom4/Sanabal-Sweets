import type { Metadata } from "next";
import MessagesClient from "./MessagesClient";
export const metadata: Metadata = { title: "Messages" };
export default function Page() { return <MessagesClient />; }

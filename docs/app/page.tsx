import { redirect } from "next/navigation";

// No landing page: "/" opens the installation guide.
export default function Home() {
  redirect("/getting-started");
}

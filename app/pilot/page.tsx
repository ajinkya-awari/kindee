import { PilotSignup } from "../../components/pilot-signup";

export default async function PilotPage({ searchParams }: PageProps<"/pilot">) {
  const { source } = await searchParams;
  return <main><PilotSignup source={source === "app" ? "app" : "qr"} /></main>;
}

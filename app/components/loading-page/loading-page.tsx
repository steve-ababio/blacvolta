import PulseLoader from "@/app/components/pulseloader/pulseloader";

export default function LoadingPage() {
  return (
    <div
      className="min-h-screen w-full bg-black flex items-center justify-center"
      role="status"
      aria-label="Loading"
    >
      <PulseLoader />
    </div>
  );
}

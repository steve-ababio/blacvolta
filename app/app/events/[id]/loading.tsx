import PulseLoader from "@/app/components/pulseloader/pulseloader";

export default function EventLoading() {
  return (
    <div className="h-screen w-full bg-[rgb(22,22,22)] flex items-center justify-center">
      <PulseLoader />
    </div>
  );
}

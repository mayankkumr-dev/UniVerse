import { PlacementBoard } from "../components/PlacementBoard";
import { PullToRefresh } from "../components/PullToRefresh";

export default function PlacementsPage() {
  const handleRefresh = () =>
    new Promise<void>((resolve) => setTimeout(() => resolve(), 1500));

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <div className="hidden md:block sticky top-0 z-10 bg-background/80 backdrop-blur-md border-b border-border p-6">
        <h2 className="text-lg font-bold text-foreground">Placement & Internships</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Find your dream opportunity
        </p>
      </div>
      <div className="p-4 md:p-6 pb-24 md:pb-6">
        <PlacementBoard />
      </div>
    </PullToRefresh>
  );
}

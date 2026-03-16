import { RoadmapCanvas } from '@/components/canvas/RoadmapCanvas';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { DataProvider } from '@/components/providers/DataProvider';

export default function Home() {
  return (
    <div className="relative w-full h-full">
      <DataProvider>
        <Breadcrumbs />
        <RoadmapCanvas />
      </DataProvider>
    </div>
  );
}

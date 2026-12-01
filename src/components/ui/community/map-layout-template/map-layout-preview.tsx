import { Avatar, AvatarFallback } from '@cognite/aura/components/avatar';
import { Badge } from '@cognite/aura/components/badge';
import { Button } from '@cognite/aura/components/button';
import {
  CardContent,
  CardDescription,
  CardTitle,
} from '@cognite/aura/components/card';
import type { ReactNode } from 'react';

import {
  formatMapDate,
  mapAssetStatuses,
  type MapSiteRow,
} from './map-layout-template.data';

function MapLayoutPreview({
  site,
  layer,
}: {
  site?: MapSiteRow;
  layer?: { name: string; description: string };
}): ReactNode {
  const title = site?.name ?? layer?.name ?? '';
  const description = site?.type ?? layer?.description ?? '';
  const initials = title
    .split(/[\s-]+/)
    .slice(0, 2)
    .map((word) => word[0])
    .join('')
    .toUpperCase();

  return (
    <aside
      data-slot="map-preview"
      aria-label="Preview"
      className="flex w-[282px] shrink-0 flex-col border-l"
    >
      <div className="flex items-start gap-3 px-3 py-3">
        <Avatar className="size-9 shrink-0">
          <AvatarFallback>{initials}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col">
          <CardTitle className="truncate font-sans text-base font-medium leading-5 tracking-normal">
            {title}
          </CardTitle>
          <CardDescription className="truncate">{description}</CardDescription>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col px-3">
        <CardContent className="flex flex-col gap-3">
          {site ? (
            <>
              <Badge variant={mapAssetStatuses[site.status]}>
                {site.status}
              </Badge>
              <span className="text-sm text-foreground">
                {site.description}
              </span>
              <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                <span>Area: {site.area}</span>
                <span>Owner: {site.owner}</span>
                <span>
                  Last inspection: {formatMapDate(site.lastInspection)}
                </span>
              </div>
            </>
          ) : (
            <span className="text-sm text-foreground">
              {layer?.description}
            </span>
          )}
        </CardContent>
      </div>
      <div className="flex gap-2 border-t px-3 py-3">
        <Button variant="secondary" className="flex-1">
          Add comment
        </Button>
        <Button className="flex-1">View details</Button>
      </div>
    </aside>
  );
}

MapLayoutPreview.displayName = 'MapLayoutPreview';

export { MapLayoutPreview };

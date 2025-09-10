'use client';
import { useState, useTransition, useCallback, useEffect, useMemo, useRef } from 'react';
import dynamic from 'next/dynamic';
import { getGisDataAction, getVectorDataAction, getCitiesAction } from '@/app/actions';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ScrollArea } from './ui/scroll-area';
import {
  Loader2,
  Link as LinkIcon,
  AlertCircle,
  Settings,
  Globe as GlobeIcon,
  Play,
  Pause,
  Search,
  Download,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import type { PolygonFeature } from './globe';
import { useTheme } from 'next-themes';
import { Input } from './ui/input';
import { Separator } from './ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from './ui/collapsible';
import { SheetClose } from '@/components/ui/sheet';
import { X } from 'lucide-react';


const Globe = dynamic(() => import('./globe').then(m => m.Globe), {
  ssr: false,
  loading: () => <div className="absolute inset-0 mx-auto aspect-square h-full max-h-[1000px] max-w-[1000px] bg-background/50 animate-pulse rounded-full" />,
});


type GisDataSource = {
  name: string;
  description: string;
  url: string;
  category: string;
};

type GisDataResult = {
  country: string;
  dataSources: GisDataSource[];
};

type VectorDataResult = {
  description: string;
  downloadUrl: string;
  format: string;
  source: string;
};

export type GlobeStyle = 'day' | 'dark' | 'satellite';

export function GlobeCta() {
  const [isDataPending, startDataTransition] = useTransition();
  const [isVectorDataPending, startVectorDataTransition] = useTransition();
  const [isCitiesPending, startCitiesTransition] = useTransition();
  const [result, setResult] = useState<GisDataResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSheetOpen, setSheetOpen] = useState(false);
  const [isSettingsOpen, setSettingsOpen] = useState(false);
  const [clickedCountry, setClickedCountry] = useState<string | null>(null);
  const [isHovering, setHovering] = useState(false);
  const [countryPolygons, setCountryPolygons] = useState<PolygonFeature[]>([]);
  const [highlightedFeature, setHighlightedFeature] = useState<PolygonFeature | null>(null);
  const { theme } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  
  // State for Advanced Fetch
  const [dataTypeQuery, setDataTypeQuery] = useState('building footprints');
  const [cityQuery, setCityQuery] = useState('');
  const [vectorDataResult, setVectorDataResult] = useState<VectorDataResult | null>(null);
  const [vectorDataError, setVectorDataError] = useState<string | null>(null);
  const [isQueryBuilderOpen, setQueryBuilderOpen] = useState(true);
  const [cities, setCities] = useState<string[]>([]);

  // Globe settings
  const [globeStyle, setGlobeStyle] = useState<GlobeStyle>('dark');
  const [autoRotate, setAutoRotate] = useState(true);

  useEffect(() => {
    if (theme) {
        setGlobeStyle(theme === 'dark' ? 'dark' : 'day');
    }
  }, [theme]);


  useEffect(() => {
    fetch(
      'https://raw.githubusercontent.com/vasturiano/react-globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson'
    )
      .then(res => res.json())
      .then(data => {
        const features = data.features as PolygonFeature[];
        setCountryPolygons(features);
      });
  }, []);

  // NEW: collapse the query builder by default on small screens
useEffect(() => {
  if (typeof window !== 'undefined') {
    setQueryBuilderOpen(window.innerWidth >= 640); // sm and up = open
  }
}, []);

// NEW: hide the global contact FAB whenever any sheet is open
useEffect(() => {
  const anyOpen = isSheetOpen || isSettingsOpen;
  const el = document.documentElement;
  if (anyOpen) {
    el.setAttribute('data-overlay-open', 'true');
  } else {
    el.removeAttribute('data-overlay-open');
  }
  return () => el.removeAttribute('data-overlay-open');
}, [isSheetOpen, isSettingsOpen]);


  const handleCountryClick = useCallback((feature: PolygonFeature) => {
    const countryName = feature.properties?.ADMIN;
    setError(null);
    setResult(null);
    setVectorDataResult(null);
    setVectorDataError(null);
    setSearchQuery('');
    setCityQuery('');
    setCities([]);
    setClickedCountry(countryName);
    setHighlightedFeature({ ...feature, fillColor: 'rgba(44, 222, 182, 0.4)', altitude: 0.015 });
    setSheetOpen(true);

    startDataTransition(async () => {
      if (countryName) {
        const res = await getGisDataAction({ country: countryName });
        if (res.error) {
          setError(res.error);
        } else if (res.data) {
          setResult(res.data);
        }
      } else {
        setError('Could not identify the country. Please try a different location.');
      }
    });

    startCitiesTransition(async () => {
        if (countryName) {
            const res = await getCitiesAction({ country: countryName });
            if (res.data?.cities) {
                setCities(res.data.cities);
            }
        }
    });
  }, []);

  const handleFetchVectorData = useCallback(() => {
    if (!clickedCountry || !dataTypeQuery) return;
    setVectorDataResult(null);
    setVectorDataError(null);

    startVectorDataTransition(async () => {
      const finalCityQuery = cityQuery === 'worldwide' ? '' : cityQuery;
      const res = await getVectorDataAction({ country: clickedCountry, dataType: dataTypeQuery, city: finalCityQuery });
      if (res.error) {
        setVectorDataError(res.error);
      } else if (res.data) {
        setVectorDataResult(res.data);
      }
    });
  }, [clickedCountry, dataTypeQuery, cityQuery]);

  const polygonsWithHighlight = useMemo(() => {
    if (!highlightedFeature) return countryPolygons;
    const featureId = highlightedFeature.properties?.ISO_A3;
    return countryPolygons.map(f =>
      f.properties?.ISO_A3 === featureId ? highlightedFeature : f
    );
  }, [countryPolygons, highlightedFeature]);

  const filteredDataSources = useMemo(() => {
    if (!result) return [];
    return result.dataSources.filter(source => 
      source.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      source.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      source.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [result, searchQuery]);


  return (
    <>
      <div
        className="absolute inset-0 z-0 h-full w-full"
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
      >
        <Globe
          onClick={handleCountryClick}
          polygons={polygonsWithHighlight}
          globeStyle={globeStyle}
          autoRotate={autoRotate}
        />
        <div
          className={`pointer-events-none absolute bottom-40 inset-0 flex items-center justify-center transition-opacity duration-300 ${isHovering ? 'opacity-75' : 'opacity-0'
            }`}
        >
          <div className="rounded-lg bg-background/50 px-4 py-2 text-center text-foreground backdrop-blur-sm">
            <p>Click on a country to explore open GIS data.</p>
          </div>
        </div>
        <Button
          variant="outline"
          size="icon"
          className="absolute bottom-4 right-4 z-10 rounded-full"
          onClick={() => setSettingsOpen(true)}
        >
          <Settings className="h-5 w-5" />
          <span className="sr-only">Globe Settings</span>
        </Button>
      </div>

      <Sheet
  open={isSheetOpen}
  onOpenChange={(isOpen) => {
    setSheetOpen(isOpen);
    if (!isOpen) setHighlightedFeature(null);
  }}
>
  {/* Mobile-first: remove default padding on the sheet; we create our own */}
  <SheetContent className="w-full p-0 sm:max-w-lg sm:p-0">
    {/* Sheet scaffold: sticky header + scrollable content */}
    <div className="flex h-[100dvh] flex-col sm:h-[90vh]">
      {/* Sticky header */}
      <div className="sticky top-0 z-30 border-b bg-background/95 px-5 pb-3 pt-5">
  <div className="relative">
    {/* give room on the right for the X */}
    <SheetHeader className="text-left space-y-1 pr-12">
      <SheetTitle className="text-2xl">Open GIS Data Explorer</SheetTitle>
      {isDataPending && !result && (
        <SheetDescription>
          {clickedCountry ? `Fetching data for ${clickedCountry}...` : 'Identifying location...'}
        </SheetDescription>
      )}
      {result && (
        <SheetDescription>
          Showing top open data sources for {result.country}.
        </SheetDescription>
      )}
    </SheetHeader>

    {/* Close button (on top of the sticky header) */}
    <SheetClose asChild>
      <button
        className="absolute right-2 top-2 inline-flex h-9 w-9 items-center justify-center rounded-md
                   text-muted-foreground hover:bg-muted focus-visible:outline-none
                   focus-visible:ring-2 focus-visible:ring-primary"
        aria-label="Close panel"
      >
        <X className="h-5 w-5" />
      </button>
    </SheetClose>
  </div>
</div>

      {/* Scrollable body */}
      <ScrollArea className="flex-1 px-5">
        {/* Advanced Fetch Section */}
        <Collapsible open={isQueryBuilderOpen} onOpenChange={setQueryBuilderOpen} className="my-5">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Vector Data Query Builder</h3>
            <CollapsibleTrigger asChild>
              <Button variant="ghost" size="icon">
                {isQueryBuilderOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                <span className="sr-only">Toggle Query Builder</span>
              </Button>
            </CollapsibleTrigger>
          </div>

          <CollapsibleContent>
            <div className="mt-2 space-y-4 rounded-lg border bg-card/50 p-4">
              <div className="space-y-2">
                <Label htmlFor="data-type-query">Describe the data you need</Label>
                <Input
                  id="data-type-query"
                  value={dataTypeQuery}
                  onChange={(e) => setDataTypeQuery(e.target.value)}
                  placeholder="e.g., building footprints, POIs"
                  disabled={isVectorDataPending}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="city-query">City / Area</Label>
                <Select
                  value={cityQuery}
                  onValueChange={setCityQuery}
                  disabled={isCitiesPending || cities.length === 0}
                >
                  <SelectTrigger id="city-query">
                    <SelectValue placeholder={isCitiesPending ? 'Loading cities...' : 'Select a city'} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="worldwide">Worldwide / Any</SelectItem>
                    {cities.map((city) => (
                      <SelectItem key={city} value={city}>
                        {city}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={handleFetchVectorData} disabled={isVectorDataPending || !dataTypeQuery} className="w-full">
                {isVectorDataPending ? <Loader2 className="animate-spin" /> : <Search />}
                <span className="ml-2">Find Vector Data</span>
              </Button>

              {isVectorDataPending && (
                <div className="flex items-center justify-center gap-2 py-4 text-muted-foreground">
                  <Loader2 className="h-5 w-5 animate-spin" />
                  <p>Searching for data source...</p>
                </div>
              )}

              {vectorDataError && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{vectorDataError}</AlertDescription>
                </Alert>
              )}

              {vectorDataResult && (
                <div className="space-y-3 rounded-md bg-muted/50 p-4">
                  <div className="flex items-start justify-between">
                    <h4 className="pr-2 font-semibold text-foreground">{vectorDataResult.source}</h4>
                    <Badge variant="secondary">{vectorDataResult.format}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{vectorDataResult.description}</p>
                  <Button asChild>
                    <a href={vectorDataResult.downloadUrl} target="_blank" rel="noopener noreferrer">
                      {vectorDataResult.format === 'Overpass Query' ? (
                        <ExternalLink className="mr-2 h-4 w-4" />
                      ) : (
                        <Download className="mr-2 h-4 w-4" />
                      )}
                      {vectorDataResult.format === 'Overpass Query' ? 'Open Query Builder' : 'Download File'}
                    </a>
                  </Button>
                </div>
              )}
            </div>
          </CollapsibleContent>
        </Collapsible>

        <Separator className="my-5" />

        {/* General Data Sources Section */}
        <div>
          <h3 className="mb-3 text-lg font-semibold">General Data Portals</h3>

          {/* Stick the search to the top of the scrollable area */}
          <div className="sticky top-0 z-10 bg-background/95 py-2">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search datasets..."
                className="pl-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                disabled={isDataPending || !result}
              />
            </div>
          </div>
        </div>

        <div className="py-5">
          {isDataPending && (
            <div className="flex flex-col items-center justify-center gap-4 py-12">
              <Loader2 className="h-12 w-12 animate-spin text-primary" />
              <p className="text-muted-foreground">Searching for datasets...</p>
            </div>
          )}

          {error && !isDataPending && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {result && (
            <div className="space-y-5">
              {filteredDataSources.length > 0 ? (
                filteredDataSources.map((source, index) => (
                  <div key={index} className="rounded-lg border bg-card/50 p-4 transition-all hover:shadow-md">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="flex-1 font-semibold text-foreground">{source.name}</h3>
                      <Badge variant="secondary" className="shrink-0">
                        {source.category}
                      </Badge>
                    </div>
                    <p className="mt-2 text-sm text-muted-foreground">{source.description}</p>
                    <Button asChild size="sm" variant="link" className="mt-2 px-0">
                      <a href={source.url} target="_blank" rel="noopener noreferrer">
                        <LinkIcon className="mr-2 h-4 w-4" />
                        Visit Source
                      </a>
                    </Button>
                  </div>
                ))
              ) : (
                <div className="py-12 text-center text-muted-foreground">
                  <p>No results found for “{searchQuery}”.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  </SheetContent>
</Sheet>

      {/* Settings Sheet */}
      <Sheet open={isSettingsOpen} onOpenChange={setSettingsOpen}>
        <SheetContent side="left" className="w-full sm:max-w-xs">
          <SheetHeader className="text-left">
            <SheetTitle className="text-2xl">
              Globe Settings
            </SheetTitle>
            <SheetDescription>
              Customize the appearance and behavior of the globe.
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-8 py-6">
            <div className="space-y-4">
              <Label className="flex items-center gap-2 font-semibold">
                <GlobeIcon className="h-5 w-5" />
                Map Style
              </Label>
              <RadioGroup
                value={globeStyle}
                onValueChange={(value: string) => setGlobeStyle(value as GlobeStyle)}
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="dark" id="dark" />
                  <Label htmlFor="dark">Dark</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="day" id="day" />
                  <Label htmlFor="day">Day</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="satellite" id="satellite" />
                  <Label htmlFor="satellite">Satellite</Label>
                </div>
              </RadioGroup>
            </div>
            <div className="space-y-4">
              <Label className="flex items-center gap-2 font-semibold">
                {autoRotate ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
                Auto-Rotation
              </Label>
              <div className="flex items-center space-x-2">
                <Switch
                  id="auto-rotate"
                  checked={autoRotate}
                  onCheckedChange={setAutoRotate}
                />
                <Label htmlFor="auto-rotate">{autoRotate ? 'Enabled' : 'Disabled'}</Label>
              </div>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

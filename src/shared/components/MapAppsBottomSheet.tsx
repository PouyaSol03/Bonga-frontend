import { BottomSheet } from "./BottomSheet";
import { Typography } from "../ui/Typography";

interface MapAppsBottomSheetProps {
  isOpen: boolean;
  lat: number;
  lng: number;
  onClose: () => void;
}

const MAP_APP_LOGOS: Record<string, string> = {
  google: "/images/map-apps/google-maps.svg",
  neshan: "/images/map-apps/neshan.png",
  balad: "/images/map-apps/balad.png",
  waze: "/images/map-apps/waze.svg",
};

export function MapAppsBottomSheet({ isOpen, lat, lng, onClose }: MapAppsBottomSheetProps) {
  if (!isOpen) return null;

  const mapApps = [
    {
      id: "google",
      label: "گوگل مپ (Google Maps)",
      url: `https://www.google.com/maps?q=${lat},${lng}`,
    },
    {
      id: "neshan",
      label: "نشان (Neshan)",
      url: `https://neshan.org/maps/share/${lat},${lng}`,
    },
    {
      id: "balad",
      label: "بلد (Balad)",
      url: `https://balad.ir/location?latitude=${lat}&longitude=${lng}&zoom=15`,
    },
    {
      id: "waze",
      label: "ویز (Waze)",
      url: `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`,
    },
  ];

  return (
    <BottomSheet
      ariaLabel="انتخاب برنامه نقشه"
      isOpen={isOpen}
      onClose={onClose}
      title="انتخاب برنامه نقشه"
    >
      <div className="grid grid-cols-2 gap-3" dir="rtl">
        {mapApps.map((app) => (
          <a
            key={app.id}
            href={app.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={onClose}
            className="border-outline bg-surface-container hover:bg-surface-container-high flex flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-center transition-colors"
          >
            <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-black/5">
              <img
                src={MAP_APP_LOGOS[app.id]}
                alt=""
                aria-hidden="true"
                className="h-full w-full object-contain"
              />
            </span>
            <Typography as="span" variant="body" size="medium" weight="medium" className="text-on-surface">
              {app.label}
            </Typography>
          </a>
        ))}
      </div>
    </BottomSheet>
  );
}

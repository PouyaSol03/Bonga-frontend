import { useEffect, useRef, useState } from "react";
import { AdLocationMap } from "../../components/AdLocationMap";
import { BottomSheet } from "../../../../shared/components/BottomSheet";
import { DetailSection } from ".././viewAdComponents";
import type { ViewAdDetails } from ".././viewAdTypes";
import { Typography } from "../../../../shared/ui/Typography";
import { InlineMoreButton } from "./InlineMoreButton";

const DESCRIPTION_COLLAPSED_HEIGHT = 350;
export function DescriptionSection({details,mapPosition}:{details:ViewAdDetails;mapPosition:{latitude:number;longitude:number}|null}) {
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false);
  const [isDescriptionOverflowing, setIsDescriptionOverflowing] = useState(false);
  const descriptionRef = useRef<HTMLParagraphElement | null>(null);

const shouldShowDescriptionMore=isDescriptionOverflowing;
  useEffect(() => {
    const updateDescriptionOverflow = () => {
      const element = descriptionRef.current;

      if (!element) {
        setIsDescriptionOverflowing(false);
        return;
      }

      setIsDescriptionOverflowing(element.scrollHeight > DESCRIPTION_COLLAPSED_HEIGHT + 1);
    };

    updateDescriptionOverflow();
    window.addEventListener("resize", updateDescriptionOverflow);

    return () => {
      window.removeEventListener("resize", updateDescriptionOverflow);
    };
  }, [details.description]);
return (
          <DetailSection icon="apartment" title="توضیحات">
            <div
              className="text-on-surface relative mt-6 overflow-hidden text-right text-base leading-8 font-normal transition-all duration-300 ease-in-out"
              style={{
                height:
                  shouldShowDescriptionMore && !isDescriptionExpanded
                    ? DESCRIPTION_COLLAPSED_HEIGHT
                    : "auto",
              }}
            >
              <Typography
                as="p"
                variant="body"
                size="medium"
                weight="regular"
                ref={descriptionRef}
                className="m-0 whitespace-pre-line"
              >
                {details.description}
              </Typography>
              {shouldShowDescriptionMore && !isDescriptionExpanded ? (
                <div className="from-surface/0 to-surface pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-b" />
              ) : null}
            </div>
            {shouldShowDescriptionMore ? (
              <InlineMoreButton
                isOpen={isDescriptionExpanded}
                onClick={() => setIsDescriptionExpanded((current) => !current)}
              >
                {isDescriptionExpanded ? "نمایش کمتر توضیحات" : "نمایش ادامه توضیحات"}
              </InlineMoreButton>
            ) : null}
            {mapPosition ? (
              <MapPreview latitude={mapPosition.latitude} longitude={mapPosition.longitude} />
            ) : null}
          </DetailSection>
); }

function MapPreview({ latitude, longitude }: { latitude: number; longitude: number }) {
  const [isMapSheetOpen, setIsMapSheetOpen] = useState(false);

  const mapApps = [
    {
      id: "google",
      label: "گوگل مپ (Google Maps)",
      url: `https://www.google.com/maps?q=${latitude},${longitude}`,
    },
    {
      id: "neshan",
      label: "نشان (Neshan)",
      url: `https://neshan.org/maps/share/${latitude},${longitude}`,
    },
    {
      id: "balad",
      label: "بلد (Balad)",
      url: `https://balad.ir/location?latitude=${latitude}&longitude=${longitude}&zoom=15`,
    },
    {
      id: "waze",
      label: "ویز (Waze)",
      url: `https://waze.com/ul?ll=${latitude},${longitude}&navigate=yes`,
    },
  ];

  return (
    <>
      <div
        className="mt-6 cursor-pointer"
        onClick={() => setIsMapSheetOpen(true)}
        role="button"
        tabIndex={0}
        aria-label="باز کردن موقعیت در نقشه"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setIsMapSheetOpen(true);
          }
        }}
      >
        <div className="pointer-events-none">
          <AdLocationMap
            latitude={latitude}
            longitude={longitude}
            title="موقعیت آگهی روی نقشه"
          />
        </div>
      </div>

      {isMapSheetOpen ? (
        <BottomSheet
          ariaLabel="انتخاب برنامه نقشه"
          isOpen={isMapSheetOpen}
          onClose={() => setIsMapSheetOpen(false)}
          title="انتخاب برنامه نقشه"
        >
        <div className="grid grid-cols-2 gap-3" dir="rtl">
          {mapApps.map((app) => (
            <a
              key={app.id}
              href={app.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setIsMapSheetOpen(false)}
              className="border-outline bg-surface-container hover:bg-surface-container-high flex flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-center transition-colors"
            >
              <MapAppLogo appId={app.id} />
              <Typography as="span" variant="body" size="medium" weight="medium" className="text-on-surface">
                {app.label}
              </Typography>
            </a>
          ))}
        </div>
        </BottomSheet>
      ) : null}
    </>
  );
}

function MapAppLogo({ appId }: { appId: string }) {
  const logoSrc =
    appId === "google"
      ? "/images/map-apps/google-maps.svg"
      : appId === "neshan"
        ? "/images/map-apps/neshan.png"
        : appId === "balad"
          ? "/images/map-apps/balad.png"
          : "/images/map-apps/waze.svg";

  return (
    <span className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 shadow-sm ring-1 ring-black/5">
      <img
        src={logoSrc}
        alt=""
        aria-hidden="true"
        className="h-full w-full object-contain"
        loading="lazy"
      />
    </span>
  );
}

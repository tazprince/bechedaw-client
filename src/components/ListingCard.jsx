import Link from "next/link";
import { MapPin, Tag } from "lucide-react";

export default function ListingCard({ listing }) {
  const id = listing._id || listing.id;
  const image =
    Array.isArray(listing.images) && listing.images.length
      ? listing.images[0]
      : "https://placehold.co/600x400/f1f5f9/334155?text=Bechedaw";

  return (
    <Link
      href={`/listings/${id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
        <img
          src={image}
          alt={listing.title}
          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
        />
        {listing.isFeatured ? (
          <span className="absolute left-3 top-3 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-semibold text-white shadow">
            Featured
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
              <Tag className="h-3 w-3" />
              {listing.condition || "used"}
            </span>
            <span className="text-base font-extrabold text-slate-900">
              ৳{Number(listing.price || 0).toLocaleString()}
            </span>
          </div>

          <h3 className="mt-2 line-clamp-1 text-sm font-bold text-slate-900 group-hover:text-emerald-700">
            {listing.title}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
            {listing.description || "Verified community marketplace listing."}
          </p>
        </div>

        <div className="mt-4 flex items-center gap-1 text-xs text-slate-500">
          <MapPin className="h-3.5 w-3.5 text-slate-400" />
          <span>{listing.location || "Bangladesh"}</span>
        </div>
      </div>
    </Link>
  );
}
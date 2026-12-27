import Link from "next/link";
import { MapPin } from "lucide-react";

export default function ListingCard({ listing, index = 0 }) {
  const id = listing._id || listing.id;
  const image =
    Array.isArray(listing.images) && listing.images.length
      ? listing.images[0]
      : "https://placehold.co/700x520/ebe4d6/13221c?text=Bechedaw+Find";

  const offsetClass = index % 3 === 1 ? "lg:translate-y-4" : "";

  return (
    <Link
      href={`/listings/${id}`}
      className={`group relative flex flex-col overflow-hidden rounded-[26px] border border-[#e3dacb] bg-[#fffdf9] p-2.5 transition duration-300 hover:-translate-y-1 hover:border-[#b84a27]/60 hover:shadow-[0_20px_40px_-24px_rgba(19,34,28,0.35)] ${offsetClass}`}
    >
      <div className="relative h-52 w-full overflow-hidden rounded-[20px] bg-[#ebe4d6]">
        <img
          src={image}
          alt={listing.title}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
        <span className="absolute left-3 top-3 rounded-full bg-[#fffdf9]/95 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-[#13221c] backdrop-blur">
          {listing.condition || "used"}
        </span>
        {listing.isFeatured ? (
          <span className="absolute right-3 top-3 rounded-full bg-[#d49b27] px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-[#13221c]">
            Pick
          </span>
        ) : null}
      </div>

      <div className="flex flex-1 flex-col justify-between px-2 pb-2 pt-3.5">
        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h3 className="line-clamp-1 text-base font-extrabold tracking-tight text-[#13221c] group-hover:text-[#b84a27]">
              {listing.title}
            </h3>
            <span className="shrink-0 font-mono text-sm font-bold tabular-nums text-[#b84a27]">
              ৳{Number(listing.price || 0).toLocaleString()}
            </span>
          </div>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#13221c]/65">
            {listing.description || "Verified community drop with server-backed checkout."}
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-dashed border-[#e3dacb] pt-2.5 text-[11px] font-medium text-[#13221c]/60">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3 text-[#b84a27]" />
            {listing.location || "Dhaka"}
          </span>
          <span className="font-semibold text-[#13221c] group-hover:translate-x-0.5 transition">
            Inspect →
          </span>
        </div>
      </div>
    </Link>
  );
}
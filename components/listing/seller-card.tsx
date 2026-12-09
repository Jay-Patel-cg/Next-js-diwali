import Link from "next/link";
import { Building2, Calendar, MessageCircle, ShieldCheck } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CONTACT_PREFERENCES } from "@/lib/constants";
import { getInitials } from "@/lib/utils";
import type { PublicProfile } from "@/types/database";

export function SellerCard({ seller }: { seller: PublicProfile | null }) {
  if (!seller) return null;

  const prefLabel =
    CONTACT_PREFERENCES.find((p) => p.value === seller.contact_preference)
      ?.label ?? "In-app Enquiries";

  const joinedDate = new Date(seller.created_at).toLocaleDateString("en-IN", {
    month: "short",
    year: "numeric",
  });

  return (
    <Card>
      <CardContent className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage
                src={seller.avatar_url ?? undefined}
                alt={seller.full_name}
              />
              <AvatarFallback>{getInitials(seller.full_name)}</AvatarFallback>
            </Avatar>
            <div>
              <Link
                href={`/seller/${seller.id}`}
                className="text-base font-semibold text-stone-900 hover:text-[#C84B31]"
              >
                {seller.full_name || "Campus Student"}
              </Link>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5">
                <Badge variant="secondary" className="text-[11px]">
                  <ShieldCheck className="h-3 w-3" />
                  Student Seller
                </Badge>
                {seller.is_demo && (
                  <Badge variant="outline" className="text-[11px]">
                    Sample Account
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-2 text-xs text-stone-600">
          {(seller.college_name || seller.campus) && (
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 shrink-0 text-stone-400" />
              <span>
                {[seller.college_name, seller.campus].filter(Boolean).join(" · ")}
              </span>
            </div>
          )}
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 shrink-0 text-stone-400" />
            <span>Member since {joinedDate}</span>
          </div>
          <div className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4 shrink-0 text-stone-400" />
            <span>Prefers: {prefLabel}</span>
          </div>
        </div>

        <Button asChild variant="outline" size="sm" className="w-full">
          <Link href={`/seller/${seller.id}`}>View Seller Profile</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

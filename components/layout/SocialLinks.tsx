import { FaFacebook, FaInstagram, FaSnapchat, FaTiktok } from "react-icons/fa6";
import { useSite } from "@/lib/site";

export function SocialLinks() {
  const { social } = useSite();
  const links = [
    { label: "Facebook", href: social.facebook, icon: FaFacebook },
    { label: "Instagram", href: social.instagram, icon: FaInstagram },
    { label: "TikTok", href: social.tiktok, icon: FaTiktok },
    { label: "Snapchat", href: social.snapchat, icon: FaSnapchat },
  ].filter(({ href }) => href);
  return (
    <div className="flex items-center gap-2">
      {links.map(({ label, href, icon: Icon }) => (
        <a
          key={label}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={label}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-current/15 transition-colors hover:border-gold hover:text-gold"
        >
          <Icon className="h-4 w-4" />
        </a>
      ))}
    </div>
  );
}

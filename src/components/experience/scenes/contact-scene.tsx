import { profile } from "@/data/profile";
import { SECTION_CONTENT_STAGE, SECTION_TYPE } from "@/components/experience/section-ui";
import { cn } from "@/lib/cn";
import { externalLinkProps, siteLinks } from "@/lib/site-links";

function TransmissionWave() {
  return (
    <svg
      viewBox="0 0 480 32"
      className="mt-10 h-8 w-full text-emerald-500/40"
      aria-hidden
      preserveAspectRatio="none"
    >
      <path
        d="M0 16 Q 30 8, 60 16 T 120 16 T 180 16 T 240 16 T 300 16 T 360 16 T 420 16 T 480 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
      />
    </svg>
  );
}

type ContactLink = {
  label: string;
  value: string;
  href: string;
  external?: boolean;
};

function buildContactLinks(): ContactLink[] {
  const links: ContactLink[] = [
    {
      label: "Email",
      value: profile.contact.email,
      href: `mailto:${profile.contact.email}`,
    },
    {
      label: "Phone",
      value: profile.contact.phone,
      href: `tel:${profile.contact.phone.replace(/\s/g, "")}`,
    },
  ];

  if (siteLinks.github) {
    links.push({
      label: "GitHub",
      value: profile.contact.github.label,
      href: siteLinks.github,
      external: true,
    });
  }
  if (siteLinks.linkedin) {
    links.push({
      label: "LinkedIn",
      value: profile.contact.linkedin.label,
      href: siteLinks.linkedin,
      external: true,
    });
  }
  if (siteLinks.site) {
    links.push({
      label: "Portfolio",
      value: profile.contact.portfolio.label,
      href: siteLinks.site,
      external: true,
    });
  }

  return links;
}

/** Communication Center — full-stage final transmission. */
export function ContactScene() {
  const contactLinks = buildContactLinks();

  return (
    <div className={cn("flex w-full flex-col justify-center", SECTION_CONTENT_STAGE)}>
      <p className="font-mono text-[10px] tracking-[0.4em] uppercase text-emerald-400/70">
        Communication Center · Final Transmission
      </p>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start lg:gap-12">
        <div className="border-l-2 border-emerald-500/40 pl-8 sm:pl-10">
          <p className={cn("font-mono text-[10px] uppercase", SECTION_TYPE.meta)}>
            Status <span className="text-emerald-300">Mission complete</span>
          </p>

          <h2
            data-tour="contact-headline"
            className={cn(
              "mt-6 text-[clamp(2rem,5.5vw,3.25rem)] leading-tight font-medium tracking-tight",
              SECTION_TYPE.heading,
            )}
          >
            Let&apos;s build
            <br />
            something real
          </h2>

          <p className={cn("mt-6 max-w-2xl text-lg leading-relaxed", SECTION_TYPE.body)}>
            Interested in business systems, SaaS, or custom software? Reach out — I&apos;d love to
            hear about your project.
          </p>

          <TransmissionWave />

          <div className="mt-8 flex w-full flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <a
              data-tour="contact-action"
              href={`mailto:${profile.contact.email}`}
              className={cn(
                "inline-flex min-h-11 w-full items-center justify-center border border-emerald-400/45 bg-emerald-500/10 px-6 py-3 sm:w-auto sm:px-10 sm:py-4",
                "font-mono text-xs tracking-[0.2em] text-emerald-100 uppercase",
                "transition-colors hover:border-emerald-300/60 hover:bg-emerald-500/15",
              )}
            >
              Initiate contact
            </a>

            {siteLinks.nbsWebsite ? (
              <a
                href={siteLinks.nbsWebsite}
                {...externalLinkProps}
                className={cn(
                  "inline-flex min-h-11 w-full items-center justify-center gap-2 border border-white/15 bg-white/[0.03] px-6 py-3 sm:w-auto sm:py-4",
                  "font-mono text-[11px] tracking-[0.16em] text-zinc-300 uppercase",
                  "transition-colors hover:border-emerald-400/35 hover:text-emerald-100",
                )}
              >
                <span className="text-center break-words">Visit Nazzal Business Systems</span>
                <span aria-hidden className="shrink-0 text-[12px] leading-none opacity-75">
                  ↗
                </span>
              </a>
            ) : null}
          </div>
        </div>

        <div
          data-tour="contact-details"
          className={cn(
            "space-y-4 font-mono text-[11px] tracking-wider lg:pt-8",
            SECTION_TYPE.meta,
          )}
        >
          <div>
            <p className={cn("text-[9px] uppercase", SECTION_TYPE.label)}>Location</p>
            <p className={cn("mt-1", SECTION_TYPE.body)}>{profile.location}</p>
          </div>

          {contactLinks.map((link) => (
            <div key={link.label} className="min-w-0">
              <p className={cn("text-[9px] uppercase", SECTION_TYPE.label)}>{link.label}</p>
              <a
                href={link.href}
                {...(link.external ? externalLinkProps : {})}
                className={cn(
                  "mt-1 block min-h-11 break-all py-2 transition-colors hover:text-emerald-200 sm:min-h-0 sm:py-0",
                  SECTION_TYPE.body,
                )}
              >
                {link.value}
              </a>
            </div>
          ))}
        </div>
      </div>

      <p className={cn("mt-12 font-mono text-[9px] tracking-[0.45em] uppercase", SECTION_TYPE.label)}>
        End of transmission · {profile.name}
      </p>
    </div>
  );
}

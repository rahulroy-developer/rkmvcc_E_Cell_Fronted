import React from "react";

/**
 * TestimonialCard
 * Props: quote, authorName, authorTitle, avatarUrl
 */
export interface TestimonialCardProps {
  quote: string;
  authorName: string;
  authorTitle: string;
  avatarUrl: string;
}

export const TestimonialCard: React.FC<TestimonialCardProps> = ({
  quote,
  authorName,
  authorTitle,
  avatarUrl,
}) => {
  return (
    <div className="testimonial-card flex flex-col items-start gap-4 p-6 bg-card text-card-foreground border border-border/60 rounded-xl shadow-lg w-96 flex-shrink-0 transition-transform duration-200 hover:-translate-y-1">
      <p className="text-muted-foreground text-base sm:text-lg leading-relaxed italic">
        "{quote}"
      </p>
      <div className="flex items-center gap-4 mt-auto pt-2">
        <img
          src={avatarUrl}
          alt={authorName}
          className="w-12 h-12 rounded-full bg-muted object-cover border border-border"
          loading="lazy"
        />
        <div>
          <h4 className="text-base font-bold text-foreground">{authorName}</h4>
          <p className="text-xs sm:text-sm text-muted-foreground">{authorTitle}</p>
        </div>
      </div>
    </div>
  );
};

/**
 * HorizontalScroller
 * Props: children, speed (e.g., "40s"), direction ("left" | "right")
 */
export interface HorizontalScrollerProps {
  children: React.ReactNode;
  speed?: string;
  direction?: "left" | "right";
}

export const HorizontalScroller: React.FC<HorizontalScrollerProps> = ({
  children,
  speed = "40s",
  direction = "left",
}) => {
  const animationClass =
    direction === "right"
      ? "animate-scroll-horizontal-reverse"
      : "animate-scroll-horizontal";

  return (
    <div className="w-full overflow-hidden group relative mask-fade">
      <div
        className={`flex ${animationClass}`}
        style={{ ["--scroll-duration" as any]: speed }}
      >
        <div className="flex items-stretch justify-center gap-8 px-4">
          {children}
        </div>
        <div
          className="flex items-stretch justify-center gap-8 px-4"
          aria-hidden="true"
        >
          {children}
        </div>
      </div>
    </div>
  );
};

export interface TestimonialItem {
  id: string;
  quote: string;
  authorName: string;
  authorTitle: string;
  avatarUrl: string;
}

export interface TestimonialRow {
  id: string;
  speed?: string;
  direction?: "left" | "right";
  testimonials: TestimonialItem[];
}

export interface TestimonialsData {
  title: string;
  subtitle: string;
  rows: TestimonialRow[];
}

export interface TestimonialsSectionProps {
  data: TestimonialsData;
}

/**
 * TestimonialsSection
 * Props: data { title, subtitle, rows[] }
 */
export default function TestimonialsSection({ data }: TestimonialsSectionProps) {
  return (
    <section className="testimonials-section relative flex flex-col items-center gap-12 p-6 sm:p-10 w-full max-w-7xl mx-auto overflow-hidden">
      <div className="flex flex-col items-center gap-4 text-center z-10 max-w-2xl">
        <h2 className="text-3xl sm:text-5xl font-extrabold text-foreground leading-tight tracking-tight animate-fadeInUp">
          {data.title}
        </h2>
        <p className="text-base sm:text-lg text-muted-foreground animate-fadeInUp delay-100">
          {data.subtitle}
        </p>
      </div>

      <div className="flex flex-col gap-8 z-10 w-full max-w-6xl">
        {data.rows.map((row) => (
          <HorizontalScroller
            key={row.id}
            speed={row.speed}
            direction={row.direction}
          >
            {row.testimonials.map((t) => (
              <TestimonialCard
                key={t.id}
                quote={t.quote}
                authorName={t.authorName}
                authorTitle={t.authorTitle}
                avatarUrl={t.avatarUrl}
              />
            ))}
          </HorizontalScroller>
        ))}
      </div>

      <div
        className="absolute inset-0 pointer-events-none bg-radial"
        aria-hidden="true"
        style={{ zIndex: 0 }}
      />
    </section>
  );
}

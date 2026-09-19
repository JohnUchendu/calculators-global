import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import Footer from "@/components/layout/Footer";
import { generateToolMetadata, buildFaqJsonLd } from "@/lib/metadata";

type Props = {
  params: Promise<{ slug: string }>;
  children: React.ReactNode;
};

// Per-page title, description, canonical, hreflang, OG/Twitter cards and
// robots directives — previously written in lib/metadata.ts but never
// wired up, so every calculator page fell back to the site-wide default.
export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  return generateToolMetadata({ params });
}

export default async function CalculatorsLayout({ children, params }: Props) {
  const { slug } = await params;
  const faqJsonLd = buildFaqJsonLd(slug);

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: faqJsonLd }}
        />
      )}

      <Header />

      <div className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex gap-10">
          <Sidebar />

          {/* Calculator content — white card matching blog article style */}
          <main className="flex-1 min-w-0">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 sm:p-8">
              {children}
            </div>
          </main>
        </div>
      </div>

      <Footer />
    </div>
  );
}

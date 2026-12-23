import Link from "next/link";
import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How MoneyToolsLab collects, uses, and protects information when you use our free calculators, operated by JKTL LLC.",
  alternates: { canonical: "https://www.moneytoolslab.com/privacy-policy" },
};

const LAST_UPDATED = "December 23, 2026";

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Header />

      <main className="flex-1">
        <div className="bg-white border-b border-gray-200">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
            <h1 className="text-3xl font-bold text-gray-900 mb-3">
              Privacy Policy
            </h1>
            <p className="text-gray-400 text-sm">
              Last updated: {LAST_UPDATED}
            </p>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
          <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 space-y-8 text-sm text-gray-600 leading-relaxed">

            <section>
              <h2 className="text-base font-semibold text-gray-900 mb-3">1. Overview</h2>
              <p>
                This Privacy Policy explains how <strong className="text-gray-800">JKTL LLC</strong>{" "}
                as MoneyToolsLab handles information when you use{" "}
                <strong>www.moneytoolslab.com</strong>. Our calculators are
                free to use and do not require an account or sign-up.
              </p>
            </section>

            <div className="h-px bg-gray-100" />

            <section>
              <h2 className="text-base font-semibold text-gray-900 mb-3">2. Calculator inputs</h2>
              <p>
                The numbers you enter into our calculators (loan amounts,
                interest rates, salaries, and similar figures) are processed{" "}
                <strong className="text-gray-800">entirely in your browser</strong>.
                We do not transmit, store, or have access to the values you
                enter into any calculator.
              </p>
            </section>

            <div className="h-px bg-gray-100" />

            <section>
              <h2 className="text-base font-semibold text-gray-900 mb-3">3. Information we collect automatically</h2>
              <p className="mb-3">
                Like most websites, we automatically receive some technical
                information when you visit, such as your approximate location
                (country/region), device and browser type, pages visited, and
                how you arrived at the site. This is collected through
                standard web server logs and analytics tools and is used in
                aggregate — it is not used to identify you personally.
              </p>
              <p>
                If contact forms are used elsewhere on the site, we collect
                only the information you voluntarily submit (such as your
                email address) to respond to your message.
              </p>
            </section>

            <div className="h-px bg-gray-100" />

            <section>
              <h2 className="text-base font-semibold text-gray-900 mb-3">4. Cookies and similar technologies</h2>
              <p>
                Optional measurement is off unless you consent. When enabled, browser storage remembers your choice and whether you have visited before. We count pages, search arrivals, calculator interactions, valid results and related tool clicks. Events exclude financial inputs, results, query strings and full referrers. The receiving server can see network information such as your IP address. You can turn measurement off using the control below. Advertising requires separate consent where applicable.
              </p>
            </section>

            <div className="h-px bg-gray-100" />

            <section>
              <h2 className="text-base font-semibold text-gray-900 mb-3">5. Advertising and affiliate links</h2>
              <p>
                MoneyToolsLab may display advertising and clearly labelled affiliate
                links to third-party financial products and services, as
                described in our{" "}
                <Link href="/terms" className="text-green-600 hover:text-green-700 transition-colors">
                  Terms of Use
                </Link>. Advertising and affiliate partners may use cookies or
                similar technologies to serve relevant ads and measure
                performance. We do not share the values you enter into our
                calculators with advertisers.
              </p>
            </section>

            <div className="h-px bg-gray-100" />

            <section>
              <h2 className="text-base font-semibold text-gray-900 mb-3">6. How we use information</h2>
              <p>
                Any information we do collect is used to operate and improve
                the site — for example, understanding which calculators are
                most useful, fixing bugs, and responding to messages sent
                through our contact channels. We do not sell personal
                information to third parties.
              </p>
            </section>

            <div className="h-px bg-gray-100" />

            <section>
              <h2 className="text-base font-semibold text-gray-900 mb-3">7. Data retention</h2>
              <p>
                Calculator inputs are never stored, since they are processed
                only in your browser and discarded when you close or navigate
                away from the page. Aggregate analytics data is retained only
                as long as needed for the purposes described above.
              </p>
            </section>

            <div className="h-px bg-gray-100" />

            <section>
              <h2 className="text-base font-semibold text-gray-900 mb-3">8. Privacy for children</h2>
              <p>
                MoneyToolsLab is not directed at children under 13, and we do
                not knowingly collect personal information from children.
              </p>
            </section>

            <div className="h-px bg-gray-100" />

            <section>
              <h2 className="text-base font-semibold text-gray-900 mb-3">9. Your rights</h2>
              <p>
                Depending on where you live, you may have rights to access,
                correct, or request deletion of personal information we hold
                about you. Since we do not require an account and do not
                store calculator inputs, in most cases we hold very little
                personal information to begin with. To make a request, use
                the details in the Contact section below.
              </p>
            </section>

            <div className="h-px bg-gray-100" />

            <section>
              <h2 className="text-base font-semibold text-gray-900 mb-3">10. Changes to this policy</h2>
              <p>
                We may update this Privacy Policy from time to time. Changes
                are effective immediately upon posting to this page, and the
                revision date above will reflect the most recent
                revision.
              </p>
            </section>

            <div className="h-px bg-gray-100" />

            <section>
              <h2 className="text-base font-semibold text-gray-900 mb-3">11. Contact</h2>
              <p>
                For questions about this Privacy Policy, contact us at{" "}
                <a
                  href="mailto:info@jktl.com.ng"
                  className="text-green-600 hover:text-green-700 transition-colors"
                >
                  info@jktl.com.ng
                </a>.
              </p>
            </section>

          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

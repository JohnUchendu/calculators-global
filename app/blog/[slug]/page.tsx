import TermsArticle from "@/content/blog/car-loan-term-and-extra-payments.mdx";
import FeesArticle from "@/content/blog/loan-fees-and-cash-received.mdx";
import { notFound } from "next/navigation";
import { getPostBySlug } from "@/lib/blog";
import BlogLayout from "@/components/blog/BlogLayout";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

import Post_RisingRates from "@/content/blog/how-rising-interest-rates-affect-mortgages-2026.mdx";
import Post_CompoundVsSimple from "@/content/blog/compound-interest-vs-simple-interest.mdx";
import Post_5030Rule from "@/content/blog/how-much-should-you-save-each-month-50-30-20-rule.mdx";
import Post_PersonalVsMortgage from "@/content/blog/personal-loan-vs-mortgage-which-to-choose.mdx";
import Post_CarVsPersonal from "@/content/blog/car-loan-vs-personal-loan-buying-a-car.mdx";

const POST_COMPONENTS: Record<string, React.ComponentType> = {
  "car-loan-term-and-extra-payments": TermsArticle,
  "loan-fees-and-cash-received": FeesArticle,
  "how-rising-interest-rates-affect-mortgages-2026":     Post_RisingRates,
  "compound-interest-vs-simple-interest":                Post_CompoundVsSimple,
  "how-much-should-you-save-each-month-50-30-20-rule":   Post_5030Rule,
  "personal-loan-vs-mortgage-which-to-choose":           Post_PersonalVsMortgage,
  "car-loan-vs-personal-loan-buying-a-car":              Post_CarVsPersonal,
};

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  const PostContent = POST_COMPONENTS[slug];
  if (!post || !PostContent) notFound();
  return <>
    <Header />
    <BlogLayout post={post}><PostContent /></BlogLayout>
    <Footer />
  </>;
}

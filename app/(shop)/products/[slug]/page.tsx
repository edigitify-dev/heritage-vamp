import { notFound } from "next/navigation";
import { fromPrice, shopProducts } from "@/data/shop";
import ProductDetail from "@/components/shop/ProductDetail";

export function generateStaticParams() { return shopProducts.map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = shopProducts.find((x) => x.slug === slug);
  if (!p) return { title: "Product" };
  const title = `${p.name} blinds | Heritage Window Solutions`;
  const description = `Made-to-measure ${p.name.toLowerCase()} blinds. ${p.text}`;
  return {
    title,
    description,
    openGraph: { title, description, images: [`/images/${p.image}.webp`] },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = shopProducts.find((x) => x.slug === slug);
  if (!product) notFound();
  // related: same light control first, then the rest
  const related = [...shopProducts.filter((x) => x.slug !== slug)]
    .sort((a, b) => Number(b.light === product.light) - Number(a.light === product.light))
    .slice(0, 4);
  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: `${product.name} blinds`,
    description: product.text,
    category: "Window blinds",
    brand: { "@type": "Brand", name: "Heritage Window Solutions" },
    offers: { "@type": "Offer", priceCurrency: "INR", price: fromPrice(product), availability: "https://schema.org/InStock" },
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <ProductDetail product={product} related={related} />
    </>
  );
}

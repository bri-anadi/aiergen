import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { getArticleBySlug, getArticleSlugs, getAllArticlesMetadata } from "@/lib/markdown"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArticleCard } from "@/components/article-card"
import Link from "next/link"
import { notFound } from "next/navigation"

// Generate static params for all articles
export async function generateStaticParams() {
  const slugs = getArticleSlugs()
  return slugs.map((slug) => ({ slug }))
}

// Generate metadata for SEO
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  try {
    const article = getArticleBySlug(slug)
    return {
      title: `${article.title} | Pemindai Alergen`,
      description: article.excerpt,
    }
  } catch (error) {
    return {
      title: "Artikel Tidak Ditemukan",
    }
  }
}

export default async function ArticleDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  let article

  try {
    article = getArticleBySlug(slug)
  } catch (error) {
    notFound()
  }

  // Get related articles
  const allArticles = getAllArticlesMetadata()
  const relatedArticles = allArticles.filter((a) => article.relatedSlugs.includes(a.slug))

  return (
    <div className="min-h-screen px-4 py-8 sm:p-6 lg:p-8 max-w-4xl mx-auto">

      {/* Breadcrumb */}
      <nav className="text-sm my-6 flex gap-4 flex-row md:items-center text-muted-fg">
        <Link href="/">
          <Button intent="outline">Kembali</Button>
        </Link>
        <div>
          <Link href="/" className="hover:text-fg">
            AIergen.id
          </Link>
          {" / "}
          <span className="text-fg">{article.title}</span>
        </div>
      </nav>

      {/* Header */}
      <div className="mb-4">
        <div className="text-6xl mb-8">{article.icon}</div>
        <div className="space-x-2">
          <Badge isCircle={false} intent="secondary">{article.category}</Badge>
          <Badge isCircle={false} >{article.readTime} menit</Badge>
        </div>
      </div>

      {/* Markdown Content */}
      <article className="prose prose-slate dark:prose-invert max-w-none mb-12">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{article.content}</ReactMarkdown>
      </article>

      {/* Related Articles */}
      {relatedArticles.length > 0 && (
        <div className="mt-12 pt-8 border-t">
          <h3 className="text-2xl font-bold mb-6">Artikel Terkait</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedArticles.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

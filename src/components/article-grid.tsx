"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { ArticleCard } from "@/components/article-card"
import type { ArticleMetadata } from "@/lib/markdown"

export function ArticleGrid() {
  const [articles, setArticles] = useState<ArticleMetadata[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchArticles() {
      try {
        const response = await fetch("/api/articles")
        const data = await response.json()
        setArticles(data)
      } catch (error) {
        console.error("Failed to fetch articles:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchArticles()
  }, [])

  if (loading) {
    return (
      <section className="mt-12">
        <div className="flex justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent" />
        </div>
      </section>
    )
  }

  const featuredArticles = articles.slice(0, 6)

  if (articles.length === 0) {
    return null
  }

  return (
    <section className="mt-12">
      <h2 className="text-2xl font-bold mb-6">
        Artikel Kesehatan & Nutrisi
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {featuredArticles.map((article) => (
          <ArticleCard key={article.slug} article={article} />
        ))}
      </div>

      {articles.length > 6 && (
        <div className="mt-8 text-center">
          <Link href="/articles">
            <Button intent="outline">
              Lihat Semua Artikel ({articles.length})
            </Button>
          </Link>
        </div>
      )}
    </section>
  )
}

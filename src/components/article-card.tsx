import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { ArticleMetadata } from "@/lib/markdown"

interface ArticleCardProps {
  article: ArticleMetadata
}

export function ArticleCard({ article }: ArticleCardProps) {
  return (
    <Link href={`/articles/${article.slug}`}>
      <Card className="hover:ring-2 hover:ring-offset-2 hover:ring-primary transition-shadow cursor-pointer h-full flex flex-col">
        <CardHeader>
          <div className="text-4xl mb-2">{article.icon}</div>
          <CardTitle className="text-base">{article.title}</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col justify-between">
          <p className="text-sm text-muted-fg line-clamp-3 mb-4">
            {article.excerpt}
          </p>
          <div className="space-x-4">
            <span className="text-muted-fg text-xs">
              {article.readTime} menit baca
            </span>
            <Badge intent="secondary" className="mb-2 w-fit" isCircle={false}>
              {article.category}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </Link>
  )
}

import fs from 'fs'
import path from 'path'
import matter from 'gray-matter'

export interface ArticleMetadata {
  title: string
  slug: string
  category: "Alergi" | "Nutrisi" | "Tips" | "Makanan"
  excerpt: string
  icon: string
  readTime: number
  relatedSlugs: string[]
}

export interface Article extends ArticleMetadata {
  content: string // markdown content without frontmatter
}

const articlesDirectory = path.join(process.cwd(), 'src/data/articles')

// Ensure articles directory exists
function ensureArticlesDirectory() {
  if (!fs.existsSync(articlesDirectory)) {
    fs.mkdirSync(articlesDirectory, { recursive: true })
  }
}

// Get all article files
export function getArticleSlugs(): string[] {
  ensureArticlesDirectory()

  try {
    const files = fs.readdirSync(articlesDirectory)
    return files
      .filter(file => file.endsWith('.md'))
      .map(file => file.replace(/\.md$/, ''))
  } catch (error) {
    console.error('Error reading articles directory:', error)
    return []
  }
}

// Get single article by slug
export function getArticleBySlug(slug: string): Article {
  ensureArticlesDirectory()

  const fullPath = path.join(articlesDirectory, `${slug}.md`)

  if (!fs.existsSync(fullPath)) {
    throw new Error(`Article not found: ${slug}`)
  }

  const fileContents = fs.readFileSync(fullPath, 'utf8')

  // Parse frontmatter
  const { data, content } = matter(fileContents)

  return {
    slug,
    title: data.title || 'Untitled',
    category: data.category || 'Tips',
    excerpt: data.excerpt || '',
    icon: data.icon || '📄',
    readTime: data.readTime || 5,
    relatedSlugs: data.relatedSlugs || [],
    content,
  }
}

// Get all articles (for listing)
export function getAllArticles(): Article[] {
  const slugs = getArticleSlugs()
  const articles = slugs.map(slug => getArticleBySlug(slug))

  // Sort by title
  return articles.sort((a, b) => a.title.localeCompare(b.title))
}

// Get articles metadata only (lighter, without content)
export function getAllArticlesMetadata(): ArticleMetadata[] {
  const articles = getAllArticles()
  return articles.map(({ content, ...metadata }) => metadata)
}

// Get articles by category
export function getArticlesByCategory(category: ArticleMetadata['category']): Article[] {
  const articles = getAllArticles()
  return articles.filter(article => article.category === category)
}

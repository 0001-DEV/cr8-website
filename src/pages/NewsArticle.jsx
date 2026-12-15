import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { fetchWpPostBySlugOrId, fetchWpPosts, FALLBACK_POSTS } from '../utils/wordpress'
import './News.css'

export default function NewsArticle() {
  const { slug, id } = useParams()
  const identifier = slug || id

  const [post, setPost] = useState(null)
  const [relatedPosts, setRelatedPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setNotFound(false)

    fetchWpPostBySlugOrId(identifier, { signal: controller.signal })
      .then((wpPost) => {
        if (wpPost) {
          setPost(wpPost)
          setNotFound(false)
        } else {
          setPost(null)
          setNotFound(true)
        }
        setLoading(false)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        const fallback = FALLBACK_POSTS.find(
          (item) => String(item.id) === String(identifier) || item.slug === identifier
        )
        if (fallback) {
          setPost(fallback)
          setNotFound(false)
        } else {
          setPost(null)
          setNotFound(true)
        }
        setLoading(false)
      })

    fetchWpPosts({ perPage: 4, signal: controller.signal })
      .then(({ posts: wpPosts }) => {
        setRelatedPosts(
          wpPosts
            .filter((item) => item.slug !== identifier && String(item.id) !== String(identifier))
            .slice(0, 3)
        )
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setRelatedPosts(
          FALLBACK_POSTS.filter(
            (item) => item.slug !== identifier && String(item.id) !== String(identifier)
          ).slice(0, 3)
        )
      })

    return () => controller.abort()
  }, [identifier])

  useEffect(() => {
    if (post?.title) {
      document.title = `${post.title} — Xtreme Cr8tivity`
    }
    return () => {
      document.title = 'Xtreme Cr8tivity'
    }
  }, [post])

  return (
    <div className="blog-page">
      <Header />
      <main className="article-container">
        <div className="blog-top-bar">
          <Link to="/news" className="blog-back-link">
            ← Back to News & Press
          </Link>
          <Link to="/" className="blog-back-link">
            Home
          </Link>
        </div>

        {loading ? (
          <div aria-busy="true">
            <div className="blog-skeleton" style={{ height: '3rem', width: '80%', marginBottom: '1rem' }} />
            <div className="blog-skeleton" style={{ height: '1rem', width: '40%', marginBottom: '2rem' }} />
            <div className="blog-skeleton" style={{ height: '360px', width: '100%', marginBottom: '2rem' }} />
            <div className="blog-skeleton" style={{ height: '1rem', width: '100%', marginBottom: '0.75rem' }} />
            <div className="blog-skeleton" style={{ height: '1rem', width: '92%', marginBottom: '0.75rem' }} />
            <div className="blog-skeleton" style={{ height: '1rem', width: '85%' }} />
          </div>
        ) : notFound || !post ? (
          <div className="blog-state-box">
            <h2>Article not found</h2>
            <p>This story may have been moved or unpublished.</p>
            <div style={{ marginTop: '1.5rem' }}>
              <Link to="/news" className="blog-load-more" style={{ display: 'inline-block', textDecoration: 'none' }}>
                Browse all articles
              </Link>
            </div>
          </div>
        ) : (
          <article>
            <header className="article-header">
              {post.categories?.length > 0 && (
                <div className="article-categories">
                  {post.categories.map((cat) => (
                    <span key={cat} className="blog-category-pill">
                      {cat}
                    </span>
                  ))}
                </div>
              )}
              <h1 className="article-title">{post.title}</h1>
              <div className="article-meta">
                {post.author && <span>By {post.author}</span>}
                {post.date && <span>• {post.date}</span>}
                {post.readTime && <span>• {post.readTime}</span>}
              </div>
            </header>

            {post.image && (
              <div className="article-hero-image-wrap">
                <img
                  src={post.image}
                  alt={post.title}
                  className="article-hero-image"
                  loading="eager"
                  decoding="async"
                />
              </div>
            )}

            <div
              className="wp-content"
              dangerouslySetInnerHTML={{ __html: post.contentHtml }}
            />
          </article>
        )}

        {relatedPosts.length > 0 && (
          <section className="article-related">
            <h2 className="article-related-heading">More from News & Press</h2>
            <div className="blog-grid">
              {relatedPosts.map((item) => (
                <Link key={item.id} to={`/news/${item.slug}`} className="blog-card">
                  <div className="blog-card-image-wrap">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="blog-card-image"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="blog-card-body">
                    <h3 className="blog-card-title">{item.title}</h3>
                    <div className="blog-card-footer">
                      <span>{item.meta}</span>
                      <span className="blog-card-readmore">Read →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  )
}

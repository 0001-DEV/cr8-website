import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import Footer from '../components/Footer'
import { fetchWpPosts, FALLBACK_POSTS } from '../utils/wordpress'
import './News.css'

export default function NewsList() {
  const [posts, setPosts] = useState([])
  const [page, setPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [usingFallback, setUsingFallback] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)

    fetchWpPosts({ perPage: 9, page: 1, signal: controller.signal })
      .then(({ posts: wpPosts, totalPages: wpTotalPages }) => {
        setPosts(wpPosts)
        setTotalPages(wpTotalPages)
        setPage(1)
        setUsingFallback(false)
        setLoading(false)
      })
      .catch((err) => {
        if (err.name === 'AbortError') return
        setPosts(FALLBACK_POSTS)
        setTotalPages(1)
        setUsingFallback(true)
        setLoading(false)
      })

    return () => controller.abort()
  }, [])

  const handleLoadMore = async () => {
    if (loadingMore || page >= totalPages || usingFallback) return
    const nextPage = page + 1
    setLoadingMore(true)
    try {
      const { posts: morePosts, totalPages: wpTotalPages } = await fetchWpPosts({
        perPage: 9,
        page: nextPage,
      })
      setPosts((prev) => [...prev, ...morePosts])
      setPage(nextPage)
      setTotalPages(wpTotalPages)
    } catch {
      // Keep existing posts if loading the next page fails
    } finally {
      setLoadingMore(false)
    }
  }

  return (
    <div className="blog-page">
      <Header />
      <main className="blog-container">
        <div className="blog-top-bar">
          <Link to="/" className="blog-back-link">
            ← Home
          </Link>
        </div>

        <section className="blog-index-hero">
          <h1 className="blog-index-title">News & Press</h1>
          <p className="blog-index-subtitle">
            Stories, insights, and perspectives from Xtreme Cr8tivity.
          </p>
        </section>

        {loading ? (
          <div className="blog-grid" aria-busy="true">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="blog-card">
                <div className="blog-card-image-wrap blog-skeleton" />
                <div className="blog-card-body">
                  <div className="blog-skeleton" style={{ height: '1.25rem', width: '85%' }} />
                  <div className="blog-skeleton" style={{ height: '1rem', width: '65%' }} />
                  <div className="blog-skeleton" style={{ height: '0.85rem', width: '45%', marginTop: '0.75rem' }} />
                </div>
              </div>
            ))}
          </div>
        ) : posts.length === 0 ? (
          <div className="blog-state-box">
            <h2>No articles published yet</h2>
            <p>Check back soon for our latest updates and stories.</p>
          </div>
        ) : (
          <>
            <div className="blog-grid">
              {posts.map((post) => (
                <Link key={post.id} to={`/news/${post.slug}`} className="blog-card">
                  <div className="blog-card-image-wrap">
                    <img
                      src={post.image}
                      alt={post.title}
                      className="blog-card-image"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="blog-card-body">
                    {post.categories?.length > 0 && (
                      <div className="blog-card-categories">
                        {post.categories.slice(0, 2).map((cat) => (
                          <span key={cat} className="blog-category-pill">
                            {cat}
                          </span>
                        ))}
                      </div>
                    )}
                    <h2 className="blog-card-title">{post.title}</h2>
                    {post.excerpt && <p className="blog-card-excerpt">{post.excerpt}</p>}
                    <div className="blog-card-footer">
                      <span>{post.meta}</span>
                      <span className="blog-card-readmore">Read →</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {!usingFallback && page < totalPages && (
              <div className="blog-pagination">
                <button
                  type="button"
                  onClick={handleLoadMore}
                  disabled={loadingMore}
                  className="blog-load-more"
                >
                  {loadingMore ? 'Loading...' : 'Load more articles'}
                </button>
              </div>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  )
}

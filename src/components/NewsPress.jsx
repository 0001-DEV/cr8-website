import './NewsPress.css'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { fetchWpPosts, FALLBACK_POSTS } from '../utils/wordpress'

export default function NewsPress() {
  const [posts, setPosts] = useState(FALLBACK_POSTS)
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    const controller = new AbortController()

    fetchWpPosts({ perPage: 8, signal: controller.signal })
      .then(({ posts: wpPosts }) => {
        if (wpPosts.length > 0) {
          setPosts(wpPosts)
        }
        setIsLoaded(true)
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setIsLoaded(true)
        }
      })

    return () => controller.abort()
  }, [])

  // Repeat items for seamless infinite marquee when there are enough posts
  const shouldScroll = posts.length >= 3
  const displayItems = shouldScroll
    ? [...posts, ...posts].map((post, idx) => ({
        ...post,
        _renderKey: `${post.id}-${idx}`,
        reverse: idx % 2 === 1,
      }))
    : posts.map((post, idx) => ({
        ...post,
        _renderKey: `${post.id}-${idx}`,
        reverse: idx % 2 === 1,
      }))

  return (
    <section className="news-press" data-loaded={isLoaded ? 'true' : 'false'}>
      <div className="section-container">
        <div className="news-press-header">
          <h2>News & Press</h2>
          <Link to="/news" className="news-view-all">
            View all
            <span aria-hidden="true">→</span>
          </Link>
        </div>

        <div className="news-images-container">
          <div className={`news-images-scroll ${shouldScroll ? '' : 'news-images-static'}`}>
            {displayItems.map((item) => (
              <article
                key={item._renderKey}
                className={`news-item ${item.reverse ? 'news-item-reverse' : ''}`}
              >
                {!item.reverse && (
                  <Link to={`/news/${item.slug}`} className="news-image-link">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="news-image"
                      loading="lazy"
                      decoding="async"
                    />
                  </Link>
                )}
                <div className="news-text">
                  <Link to={`/news/${item.slug}`} className="news-title-link">
                    <p className="news-title">{item.title}</p>
                  </Link>
                  <p className="news-meta">{item.meta}</p>
                  <Link
                    to={`/news/${item.slug}`}
                    className="news-arrow-link"
                    aria-label={`Read ${item.title}`}
                  >
                    <svg
                      className="news-arrow"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <line x1="5" y1="5" x2="19" y2="19" />
                      <polyline points="12 19 19 19 19 12" />
                    </svg>
                  </Link>
                </div>
                {item.reverse && (
                  <Link to={`/news/${item.slug}`} className="news-image-link">
                    <img
                      src={item.image}
                      alt={item.title}
                      className="news-image"
                      loading="lazy"
                      decoding="async"
                    />
                  </Link>
                )}
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

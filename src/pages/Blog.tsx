import { usePageTitle } from "@/components/layout/usePageTitle";
import Breadcrumbs from "@/components/layout/Breadcrumbs";

const blogPosts = [
  {
    id: 1,
    title: "The Renaissance of Canvas Art in Modern Interiors",
    excerpt: "Discover how traditional canvas paintings are making a spectacular comeback in contemporary home design, bringing warmth and character to minimalist spaces.",
    date: "May 15, 2026",
    category: "Interior Design",
    image: "https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&q=80",
    readTime: "5 min read"
  },
  {
    id: 2,
    title: "Choosing the Perfect Frame for Your Masterpiece",
    excerpt: "A guide to selecting frames that complement rather than overpower your artwork. Learn about materials, colors, and styles that elevate your canvas.",
    date: "May 02, 2026",
    category: "Art Curation",
    image: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80",
    readTime: "4 min read"
  },
  {
    id: 3,
    title: "Behind the Brush: Aryans Art Studio Tour",
    excerpt: "Take an exclusive look inside our creative sanctuary. See where the magic happens and how our artists bring blank canvases to life with passion.",
    date: "April 18, 2026",
    category: "Behind the Scenes",
    image: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&q=80",
    readTime: "7 min read"
  },
  {
    id: 4,
    title: "Understanding Color Psychology in Paintings",
    excerpt: "How the colors in your artwork affect your mood and the atmosphere of your room. Dive deep into the emotional impact of different color palettes.",
    date: "April 05, 2026",
    category: "Art Theory",
    image: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&q=80",
    readTime: "6 min read"
  }
];

const Blog = () => {
  usePageTitle("Blog | OnCanvas");

  return (
    <div className="-mx-4 sm:-mx-6 lg:-mx-8 -mt-10 sm:-mt-14 lg:-mt-16">
      <div className="px-4 sm:px-6 lg:px-8 pt-10 sm:pt-14">
        <Breadcrumbs
          items={[
            { label: "Home", path: "/" },
            { label: "Blog" },
          ]}
        />
      </div>
      <main className="pb-20">
        {/* Blog Hero Section */}
        <div className="relative h-[40vh] min-h-[300px] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img 
              src="https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&q=80" 
              alt="Blog Hero" 
              className="w-full h-full object-cover brightness-[0.4]"
            />
          </div>
          <div className="relative z-10 text-center px-4 max-w-3xl mx-auto mt-8">
            <h1 className="type-hero text-white mb-4">
              The Art Journal
            </h1>
            <p className="type-body text-white/85 text-base sm:text-lg max-w-xl mx-auto">
              Stories, insights, and inspiration from the world of canvas and creativity.
            </p>
          </div>
        </div>

        {/* Blog Posts Grid */}
        <div className="page-container px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
            {blogPosts.map((post) => (
              <article key={post.id} className="premium-card group cursor-pointer">
                <div className="premium-card-media aspect-[4/3]">
                  <img src={post.image} alt={post.title} loading="lazy" />
                  <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded-full bg-white/95 border border-[#8b1a1a]/10">
                    <span className="type-eyebrow normal-case tracking-wider text-primary mb-0">
                      {post.category}
                    </span>
                  </div>
                </div>

                <div className="premium-card-body">
                  <div className="flex items-center gap-2 type-eyebrow mb-2 normal-case tracking-widest">
                    <span>{post.date}</span>
                    <span className="w-1 h-1 rounded-full bg-primary/30" />
                    <span>{post.readTime}</span>
                  </div>

                  <h3 className="type-card-title text-lg sm:text-xl mb-2 group-hover:text-primary transition-colors line-clamp-2">
                    {post.title}
                  </h3>

                  <p className="type-body line-clamp-3 flex-1 mb-4">{post.excerpt}</p>

                  <span className="type-btn inline-flex items-center text-primary mt-auto">
                    Read Article
                    <svg
                      className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                  </span>
                </div>
              </article>
            ))}
          </div>
          
          <div className="mt-20 flex justify-center">
            <button className="type-btn px-8 py-3 border border-[#8b1a1a]/20 text-primary rounded-full hover:bg-primary hover:text-primary-foreground transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:ring-offset-2">
              Load More Articles
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Blog;

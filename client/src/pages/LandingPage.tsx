import { Link } from 'react-router-dom';
import { Users, Star, ShoppingBag, TrendingUp, Heart, MessageCircle, ArrowRight } from 'lucide-react';

const features = [
  {
    icon: Users,
    title: 'Trusted Network',
    desc: 'See what the people you trust are actually buying and using every day.',
  },
  {
    icon: Star,
    title: 'Curated by Friends',
    desc: 'Every product is vouched for personally — no paid placements, no fake reviews.',
  },
  {
    icon: ShoppingBag,
    title: 'Any Category',
    desc: 'From skincare to cookware to cleaning products — cover all your buying decisions.',
  },
  {
    icon: TrendingUp,
    title: 'Platform Trending',
    desc: 'Discover what\'s popular across all users, filtered by category. The wisdom of the crowd, trusted.',
  },
  {
    icon: Heart,
    title: 'Likes & Reactions',
    desc: 'Show your friends you love their picks. Engagement that actually means something.',
  },
  {
    icon: MessageCircle,
    title: 'Real Conversations',
    desc: 'Ask questions, share tips, and get the inside scoop directly from the people you know.',
  },
];

const categories = [
  'Skincare', 'Cookware', 'Cleaning', 'Makeup', 'Tech',
  'Books', 'Coffee & Tea', 'Fitness', 'Pets', 'Baby & Kids',
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bone">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b border-smoke">
        <div className="max-w-5xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="font-extrabold text-xl text-haze-400 tracking-tight">
            Trove
          </div>
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn-ghost text-sm">Sign in</Link>
            <Link to="/register" className="btn-primary text-sm">Get started</Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-4 py-20 text-center">
        <div className="inline-flex items-center gap-2 bg-moss-50 text-moss-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
          Trusted recommendations from people you know
        </div>
        <h1 className="text-5xl sm:text-6xl font-extrabold text-driftwood leading-tight mb-6">
          What are your friends{' '}
          <span className="text-haze-500">actually using?</span>
        </h1>
        <p className="text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
          Trove is a social network for product recommendations. Follow your friends, see what
          they love across every category, and discover trusted products for every buying decision.
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link to="/register" className="btn-primary text-base px-6 py-3">
            Join for free
            <ArrowRight size={18} />
          </Link>
          <Link to="/login" className="btn-outline text-base px-6 py-3">
            Sign in
          </Link>
        </div>

        {/* Category pills */}
        <div className="flex flex-wrap items-center justify-center gap-2 mt-12">
          {categories.map((name) => (
            <span key={name} className="inline-flex items-center bg-white border border-smoke text-gray-600 text-sm px-3 py-1.5 rounded-full">
              {name}
            </span>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white py-20">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-3xl font-bold text-driftwood text-center mb-4">
            How Trove works
          </h2>
          <p className="text-gray-500 text-center mb-12 max-w-xl mx-auto">
            The social layer that was always missing from shopping decisions.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="bg-bone rounded-2xl p-6 border border-smoke">
                <div className="h-10 w-10 bg-haze-50 rounded-xl flex items-center justify-center mb-4">
                  <Icon size={20} className="text-haze-600" />
                </div>
                <h3 className="font-semibold text-driftwood mb-2">{title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-5xl mx-auto px-4 py-20 text-center">
        <h2 className="text-4xl font-bold text-driftwood mb-4">
          Your friends are the best influencers
        </h2>
        <p className="text-lg text-gray-500 mb-8 max-w-lg mx-auto">
          Stop trusting sponsored posts. Start trusting the people whose opinions actually matter.
        </p>
        <Link to="/register" className="btn-accent text-base px-8 py-3">
          Create your profile
          <ArrowRight size={18} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-smoke py-8">
        <div className="max-w-5xl mx-auto px-4 flex items-center justify-between text-sm text-gray-400">
          <div className="font-extrabold text-gray-600 tracking-tight">
            Trove
          </div>
          <p>Trusted product recommendations.</p>
        </div>
      </footer>
    </div>
  );
}

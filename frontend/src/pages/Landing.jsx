import { Link } from 'react-router-dom';
import { Leaf, BarChart3, FileText, Target, Shield, Zap, ArrowRight, Check } from 'lucide-react';

const FEATURES = [
  {
    icon: BarChart3,
    title: 'Carbon Footprint Tracking',
    desc: 'Track Scope 1, 2 & 3 emissions with pre-loaded emission factors from EPA, DEFRA, and IEA. No PhD required.',
  },
  {
    icon: FileText,
    title: 'One-Click Reports',
    desc: 'Generate GRI, CSRD, and CDP-aligned sustainability reports. From raw data to board-ready PDF in minutes.',
  },
  {
    icon: Target,
    title: 'Science-Based Goals',
    desc: 'Set reduction targets aligned with SBTi and Paris Agreement pathways. Track progress automatically.',
  },
  {
    icon: Shield,
    title: 'Compliance Ready',
    desc: 'Stay ahead of CSRD, SEC climate disclosure, and supply chain due diligence requirements.',
  },
  {
    icon: Zap,
    title: 'Smart Integrations',
    desc: 'Connect Xero, QuickBooks, Shopify, and utility providers. Auto-calculate emissions from financial data.',
  },
  {
    icon: BarChart3,
    title: 'Industry Benchmarks',
    desc: 'See how your footprint compares to industry peers. Turn sustainability into a competitive talking point.',
  },
];

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    desc: 'For brands just getting started',
    features: ['Up to 100 emission entries', '1 user', 'Basic dashboard', 'Annual report (1)', 'Community support'],
    cta: 'Start Free',
    highlight: false,
  },
  {
    name: 'Starter',
    price: '$49',
    period: '/month',
    desc: 'For small brands tracking seriously',
    features: ['Up to 1,000 entries', '5 users', 'Full dashboard + trends', 'Unlimited reports', 'CSV import', 'Email support'],
    cta: 'Start 14-Day Trial',
    highlight: false,
  },
  {
    name: 'Growth',
    price: '$149',
    period: '/month',
    desc: 'For growing brands with supply chains',
    features: [
      'Unlimited entries', '15 users', 'All Scope 3 categories', 'Accounting integrations',
      'Industry benchmarks', 'GRI + CSRD frameworks', 'Priority support',
    ],
    cta: 'Start 14-Day Trial',
    highlight: true,
  },
  {
    name: 'Pro',
    price: '$349',
    period: '/month',
    desc: 'For brands leading on sustainability',
    features: [
      'Everything in Growth', 'Unlimited users', 'API access', 'Custom emission factors',
      'Audit trail + verification', 'White-label reports', 'Dedicated account manager',
    ],
    cta: 'Talk to Sales',
    highlight: false,
  },
];

export default function Landing() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <nav className="border-b border-gray-100 bg-white/80 backdrop-blur sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-verde-600 rounded-lg flex items-center justify-center">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-verde-800">Verde</span>
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm text-gray-600">
            <a href="#features" className="hover:text-gray-900">Features</a>
            <a href="#pricing" className="hover:text-gray-900">Pricing</a>
            <a href="#frameworks" className="hover:text-gray-900">Frameworks</a>
          </div>
          <div className="flex items-center gap-3">
            <Link to="/login" className="text-sm text-gray-600 hover:text-gray-900 font-medium">Log in</Link>
            <Link to="/signup" className="btn-primary text-sm">Get Started</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-20 pb-16 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-verde-50 text-verde-700 px-3 py-1 rounded-full text-sm font-medium mb-6">
            <Leaf className="w-4 h-4" />
            Built for brands under 500 people
          </div>
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight mb-6">
            Sustainability reporting<br />
            <span className="text-verde-600">without the enterprise price tag</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Track your carbon footprint across all three scopes. Generate compliance-ready reports.
            Turn sustainability from a burden into your brand's strongest story.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/signup" className="btn-primary text-lg px-8 py-3 flex items-center gap-2">
              Start for Free <ArrowRight className="w-5 h-5" />
            </Link>
            <a href="#features" className="btn-secondary text-lg px-8 py-3">See How It Works</a>
          </div>
          <p className="text-sm text-gray-500 mt-4">No credit card required. Free tier available forever.</p>
        </div>
      </section>

      {/* Social proof */}
      <section className="py-12 border-y border-gray-100 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <p className="text-sm text-gray-500 mb-6">Trusted by sustainability-forward brands</p>
          <div className="flex flex-wrap items-center justify-center gap-8 text-gray-400">
            {['DTC Brands', 'Food & Bev', 'Fashion', 'Tech Startups', 'Hospitality'].map((cat) => (
              <span key={cat} className="text-lg font-semibold">{cat}</span>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Everything you need to measure, report, and reduce</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Enterprise-grade sustainability tools designed for the pace and budget of growing brands.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {FEATURES.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card p-6">
                <div className="w-10 h-10 bg-verde-50 text-verde-600 rounded-lg flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{title}</h3>
                <p className="text-sm text-gray-600">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Frameworks */}
      <section id="frameworks" className="py-20 px-4 bg-verde-50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Aligned with the frameworks that matter</h2>
          <p className="text-gray-600 mb-12">
            Whether your customers, investors, or regulators are asking, we've got you covered.
          </p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[
              { name: 'GHG Protocol', desc: 'Scope 1, 2 & 3' },
              { name: 'GRI Standards', desc: 'Disclosure-ready' },
              { name: 'CSRD / ESRS', desc: 'EU compliance' },
              { name: 'CDP', desc: 'Climate questionnaire' },
              { name: 'SBTi', desc: 'Target setting' },
              { name: 'TCFD', desc: 'Risk disclosure' },
              { name: 'ISO 14064', desc: 'GHG accounting' },
              { name: 'SDGs', desc: 'Goal mapping' },
            ].map(({ name, desc }) => (
              <div key={name} className="bg-white rounded-xl p-4 shadow-sm">
                <p className="font-semibold text-sm">{name}</p>
                <p className="text-xs text-gray-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold mb-4">Simple, transparent pricing</h2>
            <p className="text-gray-600">Start free. Scale as your sustainability practice matures.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PLANS.map((plan) => (
              <div
                key={plan.name}
                className={`card p-6 flex flex-col ${
                  plan.highlight ? 'ring-2 ring-verde-600 relative' : ''
                }`}
              >
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-verde-600 text-white text-xs px-3 py-1 rounded-full font-medium">
                    Most Popular
                  </div>
                )}
                <h3 className="text-lg font-semibold mb-1">{plan.name}</h3>
                <div className="mb-2">
                  <span className="text-3xl font-bold">{plan.price}</span>
                  <span className="text-gray-500 text-sm">{plan.period}</span>
                </div>
                <p className="text-sm text-gray-600 mb-4">{plan.desc}</p>
                <ul className="space-y-2 mb-6 flex-1">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <Check className="w-4 h-4 text-verde-500 mt-0.5 flex-shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/signup"
                  className={plan.highlight ? 'btn-primary text-center' : 'btn-secondary text-center'}
                >
                  {plan.cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 px-4 bg-verde-600 text-white">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to make sustainability your competitive edge?</h2>
          <p className="text-verde-100 mb-8">
            Join hundreds of brands turning compliance into a growth story. Start tracking in under 5 minutes.
          </p>
          <Link to="/signup" className="inline-flex items-center gap-2 bg-white text-verde-700 px-8 py-3 rounded-lg font-semibold hover:bg-verde-50 transition-colors">
            Get Started Free <ArrowRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-gray-200">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-verde-600" />
            <span className="font-bold text-verde-800">Verde</span>
          </div>
          <div className="flex gap-6 text-sm text-gray-500">
            <a href="#" className="hover:text-gray-900">Privacy</a>
            <a href="#" className="hover:text-gray-900">Terms</a>
            <a href="#" className="hover:text-gray-900">Contact</a>
          </div>
          <p className="text-sm text-gray-400">&copy; 2026 Verde. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

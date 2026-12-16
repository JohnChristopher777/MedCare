import { useEffect, useMemo, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { BookOpen, Calendar, Clock3, Search, ShieldCheck, Tag, User, X } from 'lucide-react';
import { db } from '../../lib/firebase';
import { Card } from '../../components/ui/Card';
import { BackButton } from '../../components/ui/BackButton';
import { SEO } from '../../components/SEO';

interface HealthArticle {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  author: string;
  category: string;
  date: string;
  readTime: string;
  image?: string;
}

const DEFAULT_ARTICLES: HealthArticle[] = [
  {
    id: 'understanding-blood-pressure',
    title: 'Blood pressure numbers, explained simply',
    excerpt: 'Learn what the upper and lower numbers describe, how to prepare for a reading, and when to speak with your care team.',
    content: 'A blood pressure reading has two numbers. The upper number shows the pressure when your heart pumps. The lower number shows the pressure while your heart rests between beats.\nOne reading does not tell the whole story. Stress, movement, caffeine, and an incorrectly sized cuff can affect the result. Sit quietly for five minutes, keep both feet supported, and place your arm at heart level.\nKeep a dated record if your clinician asks you to monitor at home. Seek urgent medical help for severe symptoms such as chest pain, difficulty breathing, fainting, or sudden weakness. Your clinician can explain what range is appropriate for you.',
    author: 'Med+ Clinical Education Team',
    category: 'Heart health',
    date: '2026-09-01',
    readTime: '4 min read',
  },
  {
    id: 'prepare-for-appointment',
    title: 'A practical checklist for your next appointment',
    excerpt: 'Bring the right information, remember your questions, and leave with a care plan you understand.',
    content: 'Before your visit, write down your main concern and when it started. Bring a current list of medicines, vitamins, supplements, allergies, and previous reports that may be relevant.\nChoose your three most important questions. During the visit, ask the clinician to explain unfamiliar words and repeat the next steps in plain language. It is reasonable to take notes or bring a trusted person when permitted.\nBefore leaving, confirm what happens next: tests, medicine changes, warning signs, follow-up timing, and who to contact if you have questions.',
    author: 'Patient Experience Team',
    category: 'Appointments',
    date: '2026-08-25',
    readTime: '3 min read',
  },
  {
    id: 'lab-results-basics',
    title: 'How to read a laboratory report without panic',
    excerpt: 'Reference ranges are useful, but an out-of-range result is not automatically a diagnosis.',
    content: 'A laboratory report usually shows your result beside a reference range. Ranges can vary by laboratory, age, sex, pregnancy status, and testing method. A value just outside the range may not mean illness, and a value inside it does not always rule illness out.\nYour clinician interprets the result alongside symptoms, examination findings, medicines, and previous tests. Look for the collection date, units, reference range, and any note about fasting.\nUse the plain-language report tool in your patient workspace to prepare questions, but rely on a qualified clinician for diagnosis and treatment decisions.',
    author: 'Laboratory Medicine Team',
    category: 'Test results',
    date: '2026-08-18',
    readTime: '5 min read',
  },
  {
    id: 'medicine-list',
    title: 'Why one accurate medicine list can improve safety',
    excerpt: 'A simple, current list helps every clinician spot duplicates, allergies, and possible interactions.',
    content: 'Keep the name, strength, dose, timing, and reason for every prescription medicine. Include non-prescription products, vitamins, supplements, injections, inhalers, creams, and medicines you take only when needed.\nUpdate the list whenever something starts, stops, or changes. Do not stop a prescribed medicine based only on an article or automated explanation. Ask your pharmacist or prescribing clinician first.\nBring the list to appointments and emergency visits. If possible, store a copy with a trusted contact and in your secure patient record.',
    author: 'Pharmacy Care Team',
    category: 'Medicines',
    date: '2026-08-10',
    readTime: '4 min read',
  },
  {
    id: 'urgent-care-signs',
    title: 'Urgent symptoms: when not to wait for an online reply',
    excerpt: 'Some symptoms need immediate local emergency care rather than a routine appointment or AI explanation.',
    content: 'Call local emergency services for severe chest pain, serious breathing difficulty, sudden facial droop or one-sided weakness, uncontrolled bleeding, a severe allergic reaction, loss of consciousness, or immediate risk of self-harm.\nThis list is not complete. Trust your judgment when someone appears seriously unwell or is getting worse quickly. Do not use chat, email, or an appointment request for emergencies.\nFor symptoms that are not immediately life-threatening but still worry you, contact a qualified clinician or local urgent-care service for personalised guidance.',
    author: 'Emergency Care Team',
    category: 'Urgent care',
    date: '2026-08-02',
    readTime: '3 min read',
  },
  {
    id: 'sleep-recovery',
    title: 'Small sleep habits that support recovery',
    excerpt: 'A consistent routine and a calmer sleep environment can support wellbeing alongside medical care.',
    content: 'Try to keep a regular sleep and wake time, including weekends. Dim bright light before bed, keep the room comfortable, and move stimulating activities away from the sleep space when possible.\nCaffeine, alcohol, pain, breathing problems, shift work, and some medicines can affect sleep. Persistent insomnia, loud snoring with pauses in breathing, or severe daytime sleepiness deserves a conversation with a clinician.\nSleep advice should complement—not replace—care for an underlying health condition.',
    author: 'Preventive Health Team',
    category: 'Wellbeing',
    date: '2026-07-24',
    readTime: '4 min read',
  },
];

const asArticle = (id: string, data: Record<string, unknown>): HealthArticle | null => {
  if (typeof data.title !== 'string' || typeof data.excerpt !== 'string') return null;
  return {
    id,
    title: data.title,
    excerpt: data.excerpt,
    content: typeof data.content === 'string' ? data.content : data.excerpt,
    author: typeof data.author === 'string' ? data.author : 'Med+ Care Team',
    category: typeof data.category === 'string' ? data.category : 'Health',
    date: typeof data.date === 'string' ? data.date : new Date().toISOString().slice(0, 10),
    readTime: typeof data.readTime === 'string' ? data.readTime : '5 min read',
    image: typeof data.image === 'string' ? data.image : undefined,
  };
};

export const Blog = () => {
  const [publishedArticles, setPublishedArticles] = useState<HealthArticle[]>([]);
  const [selectedPost, setSelectedPost] = useState<HealthArticle | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => onSnapshot(collection(db, 'blogs'), (snapshot) => {
    const posts = snapshot.docs
      .map((article) => asArticle(article.id, article.data()))
      .filter((article): article is HealthArticle => article !== null)
      .sort((left, right) => right.date.localeCompare(left.date));
    setPublishedArticles(posts);
    setLoading(false);
  }, (error) => {
    console.error('Error subscribing to health articles:', error);
    setLoading(false);
  }), []);

  useEffect(() => {
    if (!selectedPost) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setSelectedPost(null);
    };
    document.addEventListener('keydown', closeOnEscape);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', closeOnEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [selectedPost]);

  const articles = useMemo(() => {
    const publishedIds = new Set(publishedArticles.map((article) => article.id));
    return [...publishedArticles, ...DEFAULT_ARTICLES.filter((article) => !publishedIds.has(article.id))];
  }, [publishedArticles]);

  const categories = ['All', ...Array.from(new Set(articles.map((article) => article.category)))];
  const normalizedSearch = searchTerm.trim().toLowerCase();
  const visibleArticles = articles.filter((article) => {
    const categoryMatches = selectedCategory === 'All' || article.category === selectedCategory;
    const searchMatches = !normalizedSearch || [article.title, article.excerpt, article.author, article.category]
      .some((value) => value.toLowerCase().includes(normalizedSearch));
    return categoryMatches && searchMatches;
  });

  const ArticleCover = ({ article, featured = false }: { article: HealthArticle; featured?: boolean }) => article.image ? (
    <img src={article.image} alt="" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
  ) : (
    <div className="medical-grid grid h-full min-h-48 place-items-center bg-gradient-to-br from-red-50 via-white to-rose-100 text-primary">
      <div className={`${featured ? 'h-20 w-20' : 'h-16 w-16'} grid place-items-center rounded-3xl border border-white/80 bg-white/65 shadow-xl backdrop-blur-xl`}>
        <BookOpen className={featured ? 'h-9 w-9' : 'h-7 w-7'} aria-hidden="true" />
      </div>
    </div>
  );

  return (
    <div className="relative min-h-screen overflow-hidden py-10 sm:py-14">
      <SEO title="Health library" description="Clear, clinician-reviewed health education from Med+ Care." />
      <div className="ambient-orb -left-32 top-24 h-80 w-80" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BackButton fallback="/" label="Home" />

        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-white/70 px-3 py-1.5 text-xs font-bold uppercase tracking-[0.13em] text-primary backdrop-blur-xl"><ShieldCheck className="h-4 w-4" /> Clear health information</span>
          <h1 className="mt-5 text-4xl font-bold sm:text-5xl">The Med+ health library</h1>
          <p className="mt-4 text-lg text-text-secondary">Practical, plain-language guides that help you prepare better questions for your care team.</p>
        </div>

        <div className="glass-panel mx-auto mt-9 max-w-4xl rounded-2xl p-3 sm:flex sm:items-center sm:gap-3">
          <label className="relative block flex-1">
            <Search className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-text-secondary" aria-hidden="true" />
            <span className="sr-only">Search health articles</span>
            <input value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search by topic, title, or author" className="min-h-12 w-full rounded-xl border border-border bg-white/85 pl-11 pr-4 text-sm outline-none transition focus:border-primary/40 focus:ring-2 focus:ring-primary/20" />
          </label>
          <select value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)} aria-label="Filter by category" className="mt-2 min-h-12 w-full rounded-xl border border-border bg-white/85 px-4 text-sm font-semibold outline-none focus:border-primary/40 focus:ring-2 focus:ring-primary/20 sm:mt-0 sm:w-52">
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
        </div>

        {loading && <p className="mt-10 text-center text-sm text-text-secondary" role="status">Checking for newly published articles…</p>}

        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleArticles.map((article, index) => (
            <button key={article.id} type="button" onClick={() => setSelectedPost(article)} className={`${index === 0 ? 'md:col-span-2 lg:col-span-2' : ''} group h-full text-left`}>
              <Card hoverable glass className={`${index === 0 ? 'md:grid md:grid-cols-[.95fr_1.05fr]' : 'flex flex-col'} h-full overflow-hidden p-0`}>
                <div className={`${index === 0 ? 'min-h-64' : 'h-48'} relative overflow-hidden`}><ArticleCover article={article} featured={index === 0} /></div>
                <div className="flex flex-1 flex-col p-6 sm:p-7">
                  <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-primary"><Tag className="h-3.5 w-3.5" /> {article.category}</p>
                  <h2 className={`${index === 0 ? 'text-2xl sm:text-3xl' : 'text-xl'} mt-3 font-bold transition-colors group-hover:text-primary`}>{article.title}</h2>
                  <p className="mt-3 flex-1 text-sm leading-6 text-text-secondary">{article.excerpt}</p>
                  <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-4 text-xs text-text-secondary">
                    <span className="inline-flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> {article.author}</span>
                    <span className="inline-flex items-center gap-1.5"><Clock3 className="h-3.5 w-3.5" /> {article.readTime}</span>
                  </div>
                </div>
              </Card>
            </button>
          ))}
        </div>

        {visibleArticles.length === 0 && (
          <Card glass className="mx-auto mt-10 max-w-xl text-center"><Search className="mx-auto h-8 w-8 text-primary" /><h2 className="mt-4 text-xl font-bold">No matching articles</h2><p className="mt-2 text-sm text-text-secondary">Try another phrase or select “All” categories.</p></Card>
        )}

        <p className="mx-auto mt-10 max-w-3xl rounded-2xl border border-warning/20 bg-warning/5 px-5 py-4 text-center text-sm text-text-secondary">This library provides general education, not a diagnosis or personalised treatment. Contact a qualified clinician for medical advice and local emergency services for urgent symptoms.</p>
      </div>

      {selectedPost && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-[#2f0b14]/65 p-4 backdrop-blur-md" role="dialog" aria-modal="true" aria-labelledby="article-title" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedPost(null); }}>
          <article className="glass-panel relative my-6 max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white/95 shadow-2xl">
            <button type="button" onClick={() => setSelectedPost(null)} className="sticky right-4 top-4 z-10 float-right m-4 grid h-11 w-11 place-items-center rounded-full bg-[#4a0b1b]/85 text-white shadow-lg backdrop-blur-xl hover:bg-primary" aria-label="Close article"><X className="h-5 w-5" /></button>
            <div className="p-7 pt-16 sm:p-10 sm:pt-16">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.12em] text-primary"><Tag className="h-4 w-4" /> {selectedPost.category}</p>
              <h2 id="article-title" className="mt-4 text-3xl font-bold sm:text-4xl">{selectedPost.title}</h2>
              <div className="mt-5 flex flex-wrap items-center gap-4 border-b border-border pb-6 text-sm text-text-secondary">
                <span className="inline-flex items-center gap-1.5"><User className="h-4 w-4" /> {selectedPost.author}</span>
                <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" /> {selectedPost.date}</span>
                <span className="inline-flex items-center gap-1.5"><Clock3 className="h-4 w-4" /> {selectedPost.readTime}</span>
              </div>
              <div className="mt-7 space-y-5 text-base leading-8 text-text-secondary">
                {selectedPost.content.split('\n').filter(Boolean).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
              </div>
            </div>
          </article>
        </div>
      )}
    </div>
  );
};

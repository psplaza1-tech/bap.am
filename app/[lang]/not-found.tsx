import Link from 'next/link'
import { ArrowLeft, Home } from 'lucide-react'

async function Not404Content({
  lang,
}: {
  lang: string
}) {
  const t = {
    en: {
      heading: "404",
      title: "Page Not Found",
      description: "The page you're looking for doesn't exist or has been moved.",
      back_home: "Back to Home",
      back_link: "Go Back"
    },
    hy: {
      heading: "404",
      title: "Էջը չի գտնվել",
      description: "Այն էջը, որը դուք փնտրում եք, գոյություն չունի կամ տեղափոխվել է:",
      back_home: "Վերադառնալ Հիմնական",
      back_link: "Հետ անցնել"
    }
  }

  const isArmenian = lang === 'hy'
  const content = isArmenian ? t.hy : t.en

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center px-4 relative overflow-hidden">
      {/* Background Decorations */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#253894]/20 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-[#63A900]/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:40px_40px] opacity-[0.03]" />
      </div>

      <div className="relative z-10 text-center max-w-2xl mx-auto">
        {/* 404 Number */}
        <div className="mb-8">
          <div className="text-9xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#253894] via-[#3a4ba8] to-[#63A900] drop-shadow-2xl animate-bounce">
            404
          </div>
        </div>

        {/* Title */}
        <h1 className="text-4xl md:text-5xl font-black text-white mb-4 leading-tight">
          {content.title}
        </h1>

        {/* Description */}
        <p className="text-lg text-white/60 mb-12 leading-relaxed">
          {content.description}
        </p>

        {/* Illustration */}
        <div className="mb-12">
          <div className="relative w-64 h-64 mx-auto">
            <div className="absolute inset-0 flex items-center justify-center animate-bounce" style={{ animationDelay: '0s' }}>
              <div className="w-32 h-32 rounded-full border-4 border-[#253894]/30 flex items-center justify-center">
                <div className="w-20 h-20 rounded-full border-4 border-[#63A900]/50 flex items-center justify-center">
                  <div className="text-6xl">🚀</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Link
            href={`/${lang}`}
            className="group inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-[#253894] to-[#1a2b7a] text-white font-bold rounded-2xl hover:shadow-xl hover:shadow-blue-900/30 transition-all transform hover:-translate-y-1 active:scale-95"
          >
            <Home size={20} />
            <span>{content.back_home}</span>
          </Link>

          <Link
            href={`/${lang}`}
            className="inline-flex items-center gap-2 px-8 py-4 border-2 border-white/30 text-white font-bold rounded-2xl hover:bg-white/10 hover:border-white/50 transition-all backdrop-blur-sm"
          >
            <ArrowLeft size={20} />
            <span>{content.back_link}</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default async function NotFound({
  params,
}: {
  params: Promise<{ lang: string }> | { lang: string }
}) {
  try {
    let lang = 'en'
    
    if (params && typeof params === 'object') {
      if ('lang' in params && typeof params.lang === 'string') {
        // Direct object with lang
        lang = params.lang
      } else if (params instanceof Promise) {
        // Promise params
        const resolved = await params
        lang = resolved?.lang || 'en'
      }
    }
    
    return <Not404Content lang={lang} />
  } catch (error) {
    console.error('NotFound component error:', error)
    return <Not404Content lang="en" />
  }
}

import { useGetPageBySlug } from "@workspace/api-client-react";
import { useParams } from "wouter";
import { Loader2, MessageCircle, MapPin, Share2 } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function PublicPage() {
  const { slug } = useParams<{ slug: string }>();
  
  // Disable retry for 404s
  const { data: page, isLoading, error } = useGetPageBySlug(slug, { 
    query: { retry: false } 
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-slate-400" />
      </div>
    );
  }

  if (error || !page) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 text-center">
        <div className="w-20 h-20 bg-slate-200 rounded-3xl flex items-center justify-center mb-6">
          <MessageCircle className="w-10 h-10 text-slate-400" />
        </div>
        <h1 className="text-2xl font-display font-bold text-slate-900 mb-2">Page Not Found</h1>
        <p className="text-slate-500 max-w-sm">The WhatsApp landing page you are looking for doesn't exist or has been removed.</p>
      </div>
    );
  }

  const brandColor = page.brandColor || "#25D366";
  const waLink = `https://wa.me/${page.whatsappNumber}?text=${encodeURIComponent(page.defaultMessage || 'Hello!')}`;

  return (
    <div className="min-h-screen bg-slate-50 font-sans pb-32">
      {/* Dynamic Header */}
      <div 
        className="h-48 md:h-64 w-full relative" 
        style={{ backgroundColor: brandColor, opacity: 0.15 }}
      />
      
      <main className="max-w-3xl mx-auto px-4 sm:px-6 -mt-20 relative z-10">
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="bg-white rounded-3xl shadow-xl shadow-black/5 p-6 md:p-10 border border-slate-100"
        >
          {/* Profile Section */}
          <div className="flex flex-col md:flex-row gap-6 items-center md:items-start text-center md:text-left">
            <div className="w-28 h-28 md:w-32 md:h-32 rounded-3xl shadow-md border-4 border-white bg-white overflow-hidden flex-shrink-0 -mt-16 md:-mt-20 z-20 flex items-center justify-center" style={{ backgroundColor: brandColor }}>
              {page.logoUrl ? (
                <img src={page.logoUrl} alt={page.businessName} className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl font-bold text-white uppercase">{page.businessName.charAt(0)}</span>
              )}
            </div>
            
            <div className="flex-1">
              <h1 className="text-3xl md:text-4xl font-display font-bold text-slate-900">{page.businessName}</h1>
              {page.description && (
                <p className="mt-3 text-slate-600 text-lg leading-relaxed">{page.description}</p>
              )}
            </div>
          </div>

          {/* Products Section */}
          {page.products && page.products.length > 0 && (
            <div className="mt-12 pt-10 border-t border-slate-100">
              <h2 className="text-xl font-bold text-slate-900 mb-6">Our Offerings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                {page.products.map((product, i) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    key={product.id} 
                    className="flex flex-col sm:flex-row gap-4 p-4 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition-colors"
                  >
                    {product.imageUrl && (
                      <div className="w-full sm:w-24 h-48 sm:h-24 rounded-xl overflow-hidden bg-slate-200 flex-shrink-0">
                        <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <div className="flex-1 flex flex-col justify-center">
                      <h3 className="font-bold text-slate-900">{product.name}</h3>
                      {product.description && (
                        <p className="text-sm text-slate-500 mt-1 line-clamp-2">{product.description}</p>
                      )}
                      {product.price && (
                        <span className="mt-2 inline-block font-semibold" style={{ color: brandColor }}>{product.price}</span>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white via-white to-transparent md:bg-none pointer-events-none z-50">
        <div className="max-w-3xl mx-auto flex justify-center pointer-events-auto">
          <motion.a 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3, type: "spring" }}
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-8 py-4 rounded-full text-white font-bold text-lg shadow-xl shadow-black/10 hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 w-full md:w-auto justify-center"
            style={{ backgroundColor: brandColor, boxShadow: `0 10px 25px -5px ${brandColor}80` }}
          >
            <MessageCircle className="w-6 h-6" />
            Chat on WhatsApp
          </motion.a>
        </div>
      </div>
    </div>
  );
}

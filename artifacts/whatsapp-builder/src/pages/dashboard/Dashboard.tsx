import { useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Search, MoreVertical, ExternalLink, Edit, Trash2, Smartphone, BarChart3, Code, QrCode } from "lucide-react";
import { useGetPages, useDeletePage, getGetPagesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Navbar } from "@/components/layout/Navbar";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { QRCodeSVG } from "qrcode.react";

export default function Dashboard() {
  const [search, setSearch] = useState("");
  const { data: pages, isLoading } = useGetPages({ search: search || undefined });
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [sharePage, setSharePage] = useState<{slug: string, number: string, msg: string} | null>(null);

  const { mutate: deletePage, isPending: isDeleting } = useDeletePage({
    mutation: {
      onSuccess: () => {
        toast({ title: "Page deleted successfully" });
        queryClient.invalidateQueries({ queryKey: getGetPagesQueryKey() });
      }
    }
  });

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this page? This cannot be undone.")) {
      deletePage({ id });
    }
  };

  const getPageUrl = (slug: string) => `${window.location.origin}/p/${slug}`;

  const getWidgetHtml = (number: string, msg: string) => {
    return `<a href="https://wa.me/${number}?text=${encodeURIComponent(msg || 'Hello!')}" target="_blank" style="display:inline-flex;align-items:center;gap:8px;background:#25D366;color:white;padding:12px 24px;border-radius:99px;font-family:sans-serif;font-weight:bold;text-decoration:none;box-shadow:0 4px 14px rgba(37,211,102,0.4);">
  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
  Chat on WhatsApp
</a>`;
  };

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50/50 pb-20">
        <Navbar />
        
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12">
          {/* Header & Stats */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <h1 className="text-3xl font-display font-bold text-foreground">Your Pages</h1>
              <p className="text-muted-foreground mt-1">Manage and monitor your WhatsApp landing pages.</p>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <input 
                  type="text"
                  placeholder="Search pages..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 pr-4 py-2.5 rounded-xl border border-border bg-white shadow-sm focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none w-full md:w-64 transition-all"
                />
              </div>
              <Link href="/dashboard/create">
                <Button className="rounded-xl px-5 shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/30 transition-all hover:-translate-y-0.5">
                  <Plus className="w-5 h-5 mr-2" /> Create Page
                </Button>
              </Link>
            </div>
          </div>

          {/* Grid */}
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3].map(i => (
                <div key={i} className="h-64 bg-card rounded-2xl border border-border/50 animate-pulse" />
              ))}
            </div>
          ) : pages?.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="glass-panel rounded-3xl p-12 text-center max-w-2xl mx-auto mt-16"
            >
              <img 
                src={`${import.meta.env.BASE_URL}images/empty-pages.png`} 
                alt="No pages" 
                className="w-48 h-48 mx-auto mb-6 opacity-90 drop-shadow-sm"
              />
              <h3 className="text-2xl font-display font-bold mb-2">No pages found</h3>
              <p className="text-muted-foreground mb-8 text-lg">Create your first WhatsApp landing page to start capturing leads instantly.</p>
              <Link href="/dashboard/create">
                <Button size="lg" className="rounded-xl px-8 shadow-lg shadow-primary/25">
                  <Plus className="w-5 h-5 mr-2" /> Build Your First Page
                </Button>
              </Link>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {pages?.map((page) => (
                  <motion.div
                    key={page.id}
                    layout
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-card rounded-2xl border border-border overflow-hidden hover:shadow-xl transition-all duration-300 group flex flex-col"
                  >
                    <div className="h-24 bg-gradient-to-br from-slate-100 to-slate-50 relative border-b border-border/50">
                      <div className="absolute top-4 right-4 flex gap-2">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="secondary" size="icon" className="w-8 h-8 rounded-lg bg-white/80 backdrop-blur shadow-sm hover:bg-white">
                              <MoreVertical className="w-4 h-4 text-slate-700" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48 rounded-xl">
                            <DropdownMenuItem asChild>
                              <Link href={`/dashboard/pages/${page.id}/edit`} className="cursor-pointer">
                                <Edit className="w-4 h-4 mr-2" /> Edit Page
                              </Link>
                            </DropdownMenuItem>
                            <DropdownMenuItem 
                              className="cursor-pointer"
                              onClick={() => setSharePage({ slug: page.slug, number: page.whatsappNumber, msg: page.defaultMessage || '' })}
                            >
                              <Code className="w-4 h-4 mr-2" /> Share / Embed
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              className="text-destructive focus:text-destructive focus:bg-destructive/10 cursor-pointer"
                              onClick={() => handleDelete(page.id)}
                            >
                              <Trash2 className="w-4 h-4 mr-2" /> Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      <div className="absolute -bottom-6 left-6 w-12 h-12 rounded-xl bg-white shadow-md border border-border flex items-center justify-center overflow-hidden">
                        {page.logoUrl ? (
                          <img src={page.logoUrl} alt={page.businessName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full" style={{ backgroundColor: page.brandColor }}></div>
                        )}
                      </div>
                    </div>
                    
                    <div className="p-6 pt-10 flex-1 flex flex-col">
                      <h3 className="font-display font-bold text-lg text-foreground line-clamp-1">{page.businessName}</h3>
                      <p className="text-sm text-muted-foreground mt-1 font-medium flex items-center gap-1.5">
                        <Smartphone className="w-3.5 h-3.5" />
                        {page.whatsappNumber}
                      </p>
                      
                      <div className="mt-auto pt-6 flex items-center gap-3">
                        <a 
                          href={getPageUrl(page.slug)} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-secondary text-secondary-foreground font-medium rounded-lg hover:bg-secondary/80 transition-colors"
                        >
                          Visit Page <ExternalLink className="w-4 h-4" />
                        </a>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </main>
      </div>

      {/* Share / Embed Dialog */}
      <Dialog open={!!sharePage} onOpenChange={(open) => !open && setSharePage(null)}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display">Share & Embed</DialogTitle>
          </DialogHeader>
          
          {sharePage && (
            <div className="space-y-6 pt-4">
              <div className="space-y-3">
                <label className="text-sm font-semibold text-foreground">Direct Link</label>
                <div className="flex items-center gap-2">
                  <input 
                    readOnly
                    value={getPageUrl(sharePage.slug)}
                    className="flex-1 bg-muted px-3 py-2 rounded-lg text-sm text-muted-foreground border border-border outline-none font-mono"
                  />
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      navigator.clipboard.writeText(getPageUrl(sharePage.slug));
                      toast({ title: "Copied to clipboard" });
                    }}
                  >
                    Copy
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <label className="text-sm font-semibold text-foreground">HTML WhatsApp Button</label>
                <p className="text-xs text-muted-foreground">Embed this code on any website to show a WhatsApp chat button.</p>
                <textarea 
                  readOnly
                  rows={4}
                  value={getWidgetHtml(sharePage.number, sharePage.msg)}
                  className="w-full bg-slate-900 text-slate-300 p-3 rounded-lg text-xs font-mono border-none outline-none resize-none"
                />
                <Button 
                  className="w-full"
                  onClick={() => {
                    navigator.clipboard.writeText(getWidgetHtml(sharePage.number, sharePage.msg));
                    toast({ title: "Code copied" });
                  }}
                >
                  <Code className="w-4 h-4 mr-2" /> Copy HTML Code
                </Button>
              </div>

              <div className="pt-4 border-t border-border flex flex-col items-center justify-center space-y-3">
                <label className="text-sm font-semibold text-foreground w-full text-left">QR Code</label>
                <div className="p-4 bg-white rounded-xl shadow-sm border border-border">
                  <QRCodeSVG value={getPageUrl(sharePage.slug)} size={160} level="H" />
                </div>
                <p className="text-xs text-muted-foreground text-center">Scan to visit page</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </ProtectedRoute>
  );
}

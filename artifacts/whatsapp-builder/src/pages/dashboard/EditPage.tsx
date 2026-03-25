import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { Navbar } from "@/components/layout/Navbar";
import { PageForm, type PageFormValues } from "@/components/PageForm";
import { useGetPage, useUpdatePage, useGetProducts, useCreateProduct, useUpdateProduct, useDeleteProduct, getGetPageQueryKey, getGetProductsQueryKey } from "@workspace/api-client-react";
import { useLocation, Link, useParams } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Loader2, Plus, Edit2, Trash2, Image as ImageIcon } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useQueryClient } from "@tanstack/react-query";

const productSchema = z.object({
  name: z.string().min(2, "Product name required"),
  description: z.string().optional(),
  price: z.string().optional(),
  imageUrl: z.string().optional()
});
type ProductForm = z.infer<typeof productSchema>;

export default function EditPage() {
  const params = useParams();
  const pageId = Number(params.id);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: page, isLoading: isPageLoading } = useGetPage(pageId);
  const { data: products, isLoading: isProductsLoading } = useGetProducts(pageId);
  
  const { mutate: updatePage, isPending: isUpdating } = useUpdatePage({
    mutation: {
      onSuccess: () => {
        toast({ title: "Settings saved" });
        queryClient.invalidateQueries({ queryKey: getGetPageQueryKey(pageId) });
      }
    }
  });

  const { mutate: createProduct, isPending: isCreatingProd } = useCreateProduct({
    mutation: { onSuccess: () => {
      toast({ title: "Product added" });
      setProductModal(null);
      queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey(pageId) });
    }}
  });

  const { mutate: updateProduct, isPending: isUpdatingProd } = useUpdateProduct({
    mutation: { onSuccess: () => {
      toast({ title: "Product updated" });
      setProductModal(null);
      queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey(pageId) });
    }}
  });

  const { mutate: deleteProduct } = useDeleteProduct({
    mutation: { onSuccess: () => {
      toast({ title: "Product deleted" });
      queryClient.invalidateQueries({ queryKey: getGetProductsQueryKey(pageId) });
    }}
  });

  // Modal State: null = closed, 0 = create, >0 = edit product id
  const [productModal, setProductModal] = useState<number | null>(null);
  
  const productForm = useForm<ProductForm>({
    resolver: zodResolver(productSchema),
    defaultValues: { name: "", description: "", price: "", imageUrl: "" }
  });

  const openProductModal = (id?: number) => {
    if (id) {
      const p = products?.find(x => x.id === id);
      if (p) {
        productForm.reset({ name: p.name, description: p.description || "", price: p.price || "", imageUrl: p.imageUrl || "" });
      }
      setProductModal(id);
    } else {
      productForm.reset({ name: "", description: "", price: "", imageUrl: "" });
      setProductModal(0);
    }
  };

  const onProductSubmit = (data: ProductForm) => {
    if (productModal === 0) {
      createProduct({ pageId, data });
    } else if (productModal && productModal > 0) {
      updateProduct({ pageId, productId: productModal, data });
    }
  };

  if (isPageLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!page) return <div>Page not found</div>;

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50/50 pb-20">
        <Navbar />
        
        <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <Link href="/dashboard" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-4 transition-colors">
                <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
              </Link>
              <h1 className="text-3xl font-display font-bold text-foreground">Editing: {page.businessName}</h1>
            </div>
            <a href={`/p/${page.slug}`} target="_blank" rel="noopener noreferrer">
              <Button variant="outline" className="rounded-xl shadow-sm">View Live Page</Button>
            </a>
          </div>

          <Tabs defaultValue="settings" className="w-full">
            <TabsList className="grid w-full grid-cols-2 max-w-[400px] mb-8 bg-white shadow-sm border border-border p-1 rounded-xl">
              <TabsTrigger value="settings" className="rounded-lg py-2">General Settings</TabsTrigger>
              <TabsTrigger value="products" className="rounded-lg py-2">Products / Menu</TabsTrigger>
            </TabsList>
            
            <TabsContent value="settings" className="mt-0">
              <div className="bg-card border border-border shadow-sm rounded-3xl p-6 sm:p-8">
                <PageForm 
                  initialValues={page}
                  onSubmit={(data) => updatePage({ id: pageId, data })} 
                  isPending={isUpdating} 
                  submitLabel="Save Changes" 
                />
              </div>
            </TabsContent>
            
            <TabsContent value="products" className="mt-0 space-y-6">
              <div className="flex items-center justify-between bg-card border border-border rounded-2xl p-6 shadow-sm">
                <div>
                  <h3 className="text-lg font-bold">Catalog Items</h3>
                  <p className="text-sm text-muted-foreground">Add products or services to display on your page.</p>
                </div>
                <Button onClick={() => openProductModal()} className="rounded-xl shadow-md">
                  <Plus className="w-4 h-4 mr-2" /> Add Item
                </Button>
              </div>

              {isProductsLoading ? (
                <div className="flex justify-center p-12"><Loader2 className="w-6 h-6 animate-spin" /></div>
              ) : products?.length === 0 ? (
                <div className="bg-white border border-dashed border-border rounded-3xl p-16 text-center">
                  <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                    <ImageIcon className="w-8 h-8 text-slate-400" />
                  </div>
                  <h4 className="text-xl font-bold mb-2">No products yet</h4>
                  <p className="text-muted-foreground mb-6">Start building your catalog to show customers what you offer.</p>
                  <Button onClick={() => openProductModal()} variant="outline" className="rounded-xl">Add First Item</Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {products?.map(p => (
                    <div key={p.id} className="bg-card border border-border rounded-2xl p-5 flex gap-4 hover:shadow-md transition-shadow group">
                      <div className="w-20 h-20 rounded-xl bg-slate-100 border border-border overflow-hidden flex-shrink-0 flex items-center justify-center">
                        {p.imageUrl ? (
                          <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="w-6 h-6 text-slate-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <h4 className="font-bold text-foreground truncate">{p.name}</h4>
                          <p className="text-sm text-muted-foreground truncate">{p.description || "No description"}</p>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          <span className="font-semibold text-primary">{p.price || "Contact for price"}</span>
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-foreground" onClick={() => openProductModal(p.id)}>
                              <Edit2 className="w-3.5 h-3.5" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500 hover:text-destructive hover:bg-destructive/10" onClick={() => {
                              if(confirm("Delete this product?")) deleteProduct({ pageId, productId: p.id });
                            }}>
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </main>
      </div>

      {/* Product Modal */}
      <Dialog open={productModal !== null} onOpenChange={(open) => !open && setProductModal(null)}>
        <DialogContent className="sm:max-w-md rounded-3xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display">{productModal === 0 ? "Add Item" : "Edit Item"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={productForm.handleSubmit(onProductSubmit)} className="space-y-4 pt-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <input {...productForm.register("name")} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:border-primary outline-none" placeholder="Haircut & Styling" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Price (Optional)</label>
              <input {...productForm.register("price")} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:border-primary outline-none" placeholder="R350" />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Description (Optional)</label>
              <textarea {...productForm.register("description")} rows={2} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:border-primary outline-none resize-none" placeholder="Full service including wash..." />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Image URL (Optional)</label>
              <input {...productForm.register("imageUrl")} className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:border-primary outline-none" placeholder="https://..." />
            </div>
            
            <div className="pt-4 flex justify-end">
              <Button type="submit" className="rounded-xl px-6" disabled={isCreatingProd || isUpdatingProd}>
                {(isCreatingProd || isUpdatingProd) && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Save Item
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

    </ProtectedRoute>
  );
}

import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { Navbar } from "@/components/layout/Navbar";
import { PageForm, type PageFormValues } from "@/components/PageForm";
import { useCreatePage } from "@workspace/api-client-react";
import { useLocation, Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft } from "lucide-react";

export default function CreatePage() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const { mutate: createPage, isPending } = useCreatePage({
    mutation: {
      onSuccess: (data) => {
        toast({ title: "Page created successfully!" });
        // Redirect to edit page to add products
        setLocation(`/dashboard/pages/${data.id}/edit`);
      },
      onError: (error) => {
        toast({ 
          title: "Failed to create page", 
          description: error.response?.data?.message || "Please check your inputs",
          variant: "destructive"
        });
      }
    }
  });

  return (
    <ProtectedRoute>
      <div className="min-h-screen bg-slate-50/50 pb-20">
        <Navbar />
        
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 md:pt-12">
          <Link href="/dashboard" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
          </Link>
          
          <div className="mb-8">
            <h1 className="text-3xl font-display font-bold text-foreground">Create New Page</h1>
            <p className="text-muted-foreground mt-1">Set up your brand and WhatsApp connection details.</p>
          </div>

          <div className="bg-card border border-border shadow-sm rounded-3xl p-6 sm:p-8">
            <PageForm 
              onSubmit={(data) => createPage({ data })} 
              isPending={isPending} 
              submitLabel="Create Page & Add Products" 
            />
          </div>
        </main>
      </div>
    </ProtectedRoute>
  );
}

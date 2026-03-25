import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Loader2, Upload, Plus, Trash2, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useUploadLogo } from "@workspace/api-client-react";
import { useState, useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import type { Page, CreatePageRequest } from "@workspace/api-client-react";

// Shared schema for create and edit
export const pageSchema = z.object({
  businessName: z.string().min(2, "Business name required"),
  slug: z.string().min(2, "URL slug required").regex(/^[a-z0-9-]+$/, "Only lowercase letters, numbers, and hyphens"),
  whatsappNumber: z.string().regex(/^\+?[1-9]\d{1,14}$/, "Must be a valid international phone number (e.g. +2783...)"),
  brandColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid hex color"),
  description: z.string().optional(),
  defaultMessage: z.string().optional(),
  logoUrl: z.string().optional()
});

export type PageFormValues = z.infer<typeof pageSchema>;

interface PageFormProps {
  initialValues?: Partial<PageFormValues>;
  onSubmit: (data: PageFormValues) => void;
  isPending: boolean;
  submitLabel: string;
}

export function PageForm({ initialValues, onSubmit, isPending, submitLabel }: PageFormProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const form = useForm<PageFormValues>({
    resolver: zodResolver(pageSchema),
    defaultValues: {
      businessName: initialValues?.businessName || "",
      slug: initialValues?.slug || "",
      whatsappNumber: initialValues?.whatsappNumber || "",
      brandColor: initialValues?.brandColor || "#25D366",
      description: initialValues?.description || "",
      defaultMessage: initialValues?.defaultMessage || "Hello! I saw your page and want to chat.",
      logoUrl: initialValues?.logoUrl || ""
    }
  });

  const { mutate: uploadLogo, isPending: isUploading } = useUploadLogo({
    mutation: {
      onSuccess: (data) => {
        form.setValue("logoUrl", data.url);
        toast({ title: "Logo uploaded" });
      },
      onError: () => toast({ title: "Upload failed", variant: "destructive" })
    }
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: "File too large", description: "Max size is 5MB", variant: "destructive" });
        return;
      }
      uploadLogo({ data: { file } });
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
      <div className="grid md:grid-cols-2 gap-8">
        {/* Left Column: General */}
        <div className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-display font-semibold border-b pb-2">Business Details</h3>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">Business Name <span className="text-destructive">*</span></label>
              <input 
                {...form.register("businessName")}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="e.g. Bella Salon"
              />
              {form.formState.errors.businessName && <p className="text-sm text-destructive">{form.formState.errors.businessName.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">URL Slug <span className="text-destructive">*</span></label>
              <div className="flex items-center">
                <span className="px-4 py-2.5 bg-muted border border-r-0 border-border rounded-l-xl text-muted-foreground text-sm">
                  wa-builder.com/p/
                </span>
                <input 
                  {...form.register("slug")}
                  className="flex-1 px-4 py-2.5 rounded-r-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  placeholder="bella-salon"
                />
              </div>
              {form.formState.errors.slug && <p className="text-sm text-destructive">{form.formState.errors.slug.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <textarea 
                {...form.register("description")}
                rows={3}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
                placeholder="Short bio about your business..."
              />
            </div>
          </div>
        </div>

        {/* Right Column: WhatsApp & Branding */}
        <div className="space-y-6">
          <div className="space-y-4">
            <h3 className="text-lg font-display font-semibold border-b pb-2">WhatsApp & Branding</h3>
            
            <div className="space-y-2">
              <label className="text-sm font-medium">WhatsApp Number <span className="text-destructive">*</span></label>
              <input 
                {...form.register("whatsappNumber")}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="+1234567890"
              />
              <p className="text-xs text-muted-foreground">Include country code, no spaces (e.g. +27831234567)</p>
              {form.formState.errors.whatsappNumber && <p className="text-sm text-destructive">{form.formState.errors.whatsappNumber.message}</p>}
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Default Chat Message</label>
              <input 
                {...form.register("defaultMessage")}
                className="w-full px-4 py-2.5 rounded-xl border border-border bg-background focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                placeholder="Hello! I'm interested in your services."
              />
            </div>

            <div className="flex gap-6 pt-2">
              <div className="space-y-2">
                <label className="text-sm font-medium block">Brand Color</label>
                <div className="flex items-center gap-3">
                  <input 
                    {...form.register("brandColor")}
                    type="color"
                    className="w-12 h-12 rounded cursor-pointer border-0 p-0"
                  />
                  <input 
                    {...form.register("brandColor")}
                    type="text"
                    className="w-28 px-3 py-2 rounded-lg border border-border bg-background text-sm font-mono uppercase"
                  />
                </div>
              </div>

              <div className="space-y-2 flex-1">
                <label className="text-sm font-medium block">Logo</label>
                <div className="flex items-center gap-4">
                  {form.watch("logoUrl") ? (
                    <div className="relative w-12 h-12 rounded-xl border border-border overflow-hidden">
                      <img src={form.watch("logoUrl")} className="w-full h-full object-cover" alt="Logo" />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-xl border border-dashed border-muted-foreground/40 flex items-center justify-center bg-muted/30">
                      <ImageIcon className="w-5 h-5 text-muted-foreground" />
                    </div>
                  )}
                  <div className="flex-1">
                    <input 
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      ref={fileInputRef} 
                      onChange={handleFileChange}
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm" 
                      onClick={() => fileInputRef.current?.click()}
                      disabled={isUploading}
                    >
                      {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
                      Upload Image
                    </Button>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      <div className="pt-6 border-t flex justify-end">
        <Button 
          type="submit" 
          size="lg" 
          disabled={isPending || isUploading}
          className="rounded-xl px-8 shadow-lg shadow-primary/25 hover:shadow-xl hover:-translate-y-0.5"
        >
          {isPending && <Loader2 className="w-5 h-5 mr-2 animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
